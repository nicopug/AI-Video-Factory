import { EventEmitter } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it, vi } from "vitest";

/** Postgres'e bağlanılmaz: LEDGER=db dalı sahte defterle sınanır. */
const db = vi.hoisted(() => ({ urls: [] as string[] }));
vi.mock("@ys/db", () => ({
  createDb: (url: string) => (db.urls.push(url), { url }),
  DbCostLedger: class {
    async list() {
      return [];
    }
  },
}));

const { runStarter } = await import("../src/jobs.ts");
const { main, rootOf } = await import("../src/main.ts");

const clients: Client[] = [];
afterEach(async () => {
  await Promise.all(clients.splice(0).map((c) => c.close()));
  vi.restoreAllMocks();
  delete process.env.YS_MCP_TEST_ENV;
});

/** Geçici depo kökü: package.json (sürüm) ve isteğe bağlı .env. */
function root(env?: string) {
  const dir = mkdtempSync(join(tmpdir(), "ys-mcp-root-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ version: "1.2.3" }));
  if (env) writeFileSync(join(dir, ".env"), env);
  return dir;
}

async function connect(env: Record<string, string>) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  await main(a, env as NodeJS.ProcessEnv);
  const client = new Client({ name: "test", version: "1" });
  await client.connect(b);
  clients.push(client);
  const call = async (name: string, args: Record<string, unknown>) => {
    const r = (await client.callTool({ name, arguments: args })) as { isError?: boolean; content: { text: string }[] };
    return { error: r.isError === true, text: r.content[0]!.text };
  };
  return { client, call };
}

describe("MCP sunucusunu kurma", () => {
  it("kök YS_ROOT ya da deponun kökü; .env yüklenir; sürüm package.json'dan; dil YS_LOCALE", async () => {
    expect(rootOf({ YS_ROOT: "/x/y" })).toMatch(/[\\/]x[\\/]y$/);
    expect(readFileSync(join(rootOf({}), "apps", "mcp", "package.json"), "utf8")).toContain("@ys/mcp");
    const dir = root("YS_MCP_TEST_ENV=si\n");
    const { client, call } = await connect({ YS_ROOT: dir, YS_LOCALE: "it" });
    expect(process.env.YS_MCP_TEST_ENV).toBe("si");
    expect(client.getServerVersion()).toMatchObject({ name: "ai-video-factory", version: "1.2.3" });
    const made = JSON.parse((await call("create_episode", { topic: "Caffè" })).text) as { id: string; lang: string };
    expect(made.lang).toBe("it");
    // Depo kökün .data/assets klasöründe: oluşturulan bölüm orada.
    expect(readFileSync(join(dir, ".data", "assets", "episodes", made.id, "state.json"), "utf8")).toContain("Caffè");
    // Tahmin JSONL defterinin ölçümlerini kullanır (boş defter).
    expect((await call("estimate_episode", { id: made.id })).error).toBe(false);
    // stop_run bu makinedeki süreci sonlandırır.
    const killed: number[] = [];
    vi.spyOn(process, "kill").mockImplementation(((pid: number, signal?: number | string) => (signal === 0 ? true : (killed.push(pid), true))) as typeof process.kill);
    mkdirSync(join(dir, ".data", "assets", "episodes", made.id), { recursive: true });
    writeFileSync(join(dir, ".data", "assets", "episodes", made.id, "run.lock.json"), JSON.stringify({ pid: 777, host: hostname(), startedAt: "t" }));
    expect((await call("stop_run", { id: made.id })).text).toContain("777");
    expect(killed).toEqual([777]);
  });

  it("YS_LOCALE yoksa Türkçe; LEDGER=db ise Postgres defteri", async () => {
    const dir = root();
    const { call } = await connect({ YS_ROOT: dir, YS_LOCALE: "xx", LEDGER: "db", DATABASE_URL: "postgres://test" });
    expect(db.urls).toEqual(["postgres://test"]);
    const made = JSON.parse((await call("create_episode", { topic: "Kahve" })).text) as { id: string; lang: string };
    expect(made.lang).toBe("tr");
    expect((await call("estimate_episode", { id: made.id })).error).toBe(false);
    expect((await call("show_episode", { id: "yok" })).text).toBe("Bölüm bulunamadı: yok");
  });
});

describe("üretim süreci", () => {
  const fakeChild = (pid: number | undefined) => Object.assign(new EventEmitter(), { pid, unref: vi.fn() });

  it("CLI'yi ayrık başlatır, çıktıyı bölüm klasöründeki günlüğe yazar", () => {
    const dir = root();
    const calls: { command: string; args: string[]; options: Record<string, unknown> }[] = [];
    const child = fakeChild(99);
    const start = runStarter(dir, ((command: string, args: string[], options: Record<string, unknown>) => (calls.push({ command, args, options }), child)) as never);
    const started = start("e1", ["--until", "script"]);
    expect(started).toEqual({ pid: 99, log: join(dir, ".data", "episodes", "e1", "mcp-run.log") });
    expect(calls[0]!.command).toBe(process.execPath);
    expect(calls[0]!.args.slice(1)).toEqual([join(dir, "apps", "cli", "src", "index.ts"), "episode", "run", "e1", "--until", "script"]);
    expect(calls[0]!.args[0]).toBe(join(dir, "node_modules", "tsx", "dist", "cli.mjs"));
    expect(calls[0]!.options).toMatchObject({ cwd: dir, detached: true, windowsHide: true });
    expect(child.unref).toHaveBeenCalled();
    // Başlatma sonrası hata olayı sunucuyu düşürmez.
    expect(() => child.emit("error", new Error("geç"))).not.toThrow();
    expect(readFileSync(started.log, "utf8")).toBe("");
  });

  it("süreç başlatılamazsa çevrilebilir hata", () => {
    const start = runStarter(root(), (() => fakeChild(undefined)) as never);
    expect(() => start("e2", [])).toThrow(/Üretim süreci başlatılamadı/);
  });
});

describe("giriş noktası", () => {
  it("stdio taşıyıcısıyla başlar; başlatma hatası stderr'e yazılır ve çıkış kodu 1 olur", async () => {
    const run = vi.fn(async () => undefined);
    vi.doMock("../src/main.ts", () => ({ main: run }));
    await import("../src/index.ts");
    expect(run).toHaveBeenCalledTimes(1);
    expect((run.mock.calls[0] as unknown[])[0]?.constructor.name).toBe("StdioServerTransport");
    vi.resetModules();
    const errors: unknown[] = [];
    vi.spyOn(console, "error").mockImplementation((e: unknown) => void errors.push(e));
    vi.doMock("../src/main.ts", () => ({ main: async () => { throw new Error("açılmadı"); } }));
    await import("../src/index.ts");
    expect(errors).toEqual(["açılmadı"]);
    expect(process.exitCode).toBe(1);
    vi.resetModules();
    vi.doMock("../src/main.ts", () => ({ main: async () => { throw "düz"; } }));
    await import("../src/index.ts");
    expect(errors).toEqual(["açılmadı", "düz"]);
    process.exitCode = undefined;
    vi.doUnmock("../src/main.ts");
  });
});
