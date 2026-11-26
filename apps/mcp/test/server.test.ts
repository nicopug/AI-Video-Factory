import { mkdtempSync } from "node:fs";
import { hostname, tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, describe, expect, it } from "vitest";
import { msg, type MessageLocale } from "@ys/core";
import { EpisodeRepo, newEpisodeState, type EpisodeInput, type EpisodeState } from "@ys/pipeline/light";
import { FsAssetStore, putJson } from "@ys/storage";
import { createServer, type McpDeps } from "../src/server.ts";

/**
 * MCP sunucusu: gerçek bir MCP istemcisi bellekteki taşıyıcıyla bağlanır, araçlar geçici bir depoda çalışır. Üretim
 * süreci başlatılmaz (startRun/stop sahte); ücretli çağrı yoktur.
 */
const clients: Client[] = [];
afterEach(async () => {
  await Promise.all(clients.splice(0).map((c) => c.close()));
});

async function setup(over: Partial<McpDeps> & { locale?: MessageLocale } = {}) {
  const store = new FsAssetStore(mkdtempSync(join(tmpdir(), "ys-mcp-")));
  const repo = new EpisodeRepo(store);
  const runs: [string, string[]][] = [];
  const stopped: number[] = [];
  const server = createServer({
    store,
    repo,
    locale: "it",
    estimateContext: async () => ({ providers: [], latency: {} }),
    startRun: (id, args) => (runs.push([id, args]), { pid: 4242, log: `/tmp/${id}.log` }),
    stop: (pid) => void stopped.push(pid),
    version: "9.9.9",
    ...over,
  });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await server.connect(a);
  const client = new Client({ name: "test", version: "1" });
  await client.connect(b);
  clients.push(client);
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    const r = (await client.callTool({ name, arguments: args })) as { isError?: boolean; content: { type: string; text: string }[] };
    const text = r.content[0]!.text;
    return { error: r.isError === true, text, data: r.isError ? undefined : (JSON.parse(text) as Record<string, any>) };
  };
  const seed = async (input: Partial<EpisodeInput> = {}, extra: Partial<EpisodeState> = {}) => {
    const state = { ...newEpisodeState({ topic: "Il caffè", lang: "it", targetSec: 60, tier: "economy", aiClipRatio: 0, budgetUsd: 5, width: 1920, height: 1080, fps: 30, motionMode: "vector", ...input }), ...extra };
    await repo.save(state);
    return state;
  };
  const lock = (id: string, host = hostname(), pid = process.pid) => putJson(store, `episodes/${id}/run.lock.json`, { pid, host, startedAt: "t" });
  return { client, call, seed, repo, runs, stopped, lock };
}

describe("MCP sunucusu", () => {
  it("araçları listeler; okuyanlar salt okunur işaretlidir", async () => {
    const { client } = await setup();
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      ["approve_episode", "create_episode", "edit_narration", "estimate_episode", "get_activity", "get_script", "list_episodes", "replan_shots", "run_episode", "show_episode", "stop_run"],
    );
    expect(tools.find((t) => t.name === "show_episode")!.annotations?.readOnlyHint).toBe(true);
    expect(tools.find((t) => t.name === "run_episode")!.description).toContain("spend money");
  });

  it("bölüm oluşturur: İtalyanca sunucuda varsayılan dil it, onaylar elle; ayarlar korunur", async () => {
    const { call, repo } = await setup();
    const made = await call("create_episode", { topic: "  Storia del caffè  " });
    expect(made.data).toMatchObject({ lang: "it" });
    const state = await repo.load(made.data!.id);
    expect(state.input).toMatchObject({ topic: "Storia del caffè", lang: "it", targetSec: 180, motionMode: "vector", aiClipRatio: 0, autoApprove: false, budgetUsd: 10, stylePack: "auto", width: 1920, captions: true });
    expect(state.input.series).toBeUndefined();
    const mixed = await call("create_episode", { topic: "Roma", lang: "en", minutes: 1, motion: "mixed", vertical: true, series: "  Storia   d'Italia ", styleHint: " acquerello ", voiceId: "", tier: "standard", stylePack: "noir", lineStyle: "ink", qa: false });
    expect((await repo.load(mixed.data!.id)).input).toMatchObject({ lang: "en", targetSec: 60, aiClipRatio: 0.2, width: 1080, height: 1920, series: "Storia d'Italia", styleHint: "acquerello", tier: "standard", stylePack: "noir", lineStyle: "ink", qa: false });
    expect((await repo.load(mixed.data!.id)).input).not.toHaveProperty("voiceId");
    const bad = await call("create_episode", { topic: "x", stylePack: "nope" });
    expect(bad.error).toBe(true);
  });

  it("Türkçe sunucuda varsayılan dil tr", async () => {
    const { call } = await setup({ locale: "tr" });
    expect((await call("create_episode", { topic: "Kahve" })).data).toMatchObject({ lang: "tr" });
  });

  it("listeler, arar, duruma göre süzer", async () => {
    const { call, seed } = await setup();
    const a = await seed({ topic: "La città d'Italia" });
    await seed({ topic: "Roma" }, { done: { style: "t", story: "t", script: "t" }, waitingFor: "script", script: { scenes: [{ id: "s1", beatId: "b1", narration: "x", visualIntent: "y", emotion: "neutral", location: "l" }] } as never });
    const all = await call("list_episodes");
    expect(all.data!.total).toBe(2);
    expect(all.data!.episodes[0]).toMatchObject({ kind: "topic", lang: "it", hasVideo: false });
    expect((await call("list_episodes", { query: "citta d'italia" })).data!.episodes.map((e: { id: string }) => e.id)).toEqual([a.id]);
    expect((await call("list_episodes", { status: "waiting", limit: 1 })).data!.episodes).toHaveLength(1);
  });

  it("bölümü gösterir: tür, aşamalar, son hata, çıktılar; bilinmeyen kimlik ve geçersiz kimlik hata", async () => {
    const { call, seed } = await setup();
    const film = await seed({ motion: { colors: [], images: [], narration: false } } as never, { lastError: { stage: "script", message: "düz", at: "t" } });
    const shown = await call("show_episode", { id: film.id });
    expect(shown.data).toMatchObject({ kind: "film", status: "error", lastError: { stage: "script", message: "düz" }, stagesDone: [], vertical: false });
    const footage = await seed({ footage: { sources: [], narration: true, transcribe: true, texts: [] } } as never, {
      lastError: { stage: "render", message: "x", text: msg("err.episode.notFound", { id: "q" }), at: "t" },
      done: { style: "t" },
      render: { path: "v.mp4", at: "t", thumbnail: "v.jpg" },
      short: { path: "s.mp4", title: "S", scenes: [], sec: 30, at: "t" },
    });
    expect((await call("show_episode", { id: footage.id })).data).toMatchObject({ kind: "footage", lastError: { message: "Episodio non trovato: q" }, stagesDone: ["style"], video: "v.mp4", thumbnail: "v.jpg", short: "s.mp4" });
    const yt = await seed({ youtube: { url: "u" } } as never, { waitingFor: "preview" });
    expect((await call("show_episode", { id: yt.id })).data).toMatchObject({ kind: "youtube", waitingFor: "preview" });
    expect((await call("show_episode", { id: yt.id })).data!.scenesBelowBar).toBeDefined();
    const missing = await call("show_episode", { id: "nessuno" });
    expect(missing).toMatchObject({ error: true, text: "Episodio non trovato: nessuno" });
    expect((await call("show_episode", { id: "../x" })).error).toBe(true);
    expect((await call("show_episode", { id: "a..b" })).error).toBe(true);
  });

  it("senaryoyu okur, anlatımı düzenler ve kapıyı onaylar; eksik seçimde onay reddedilir", async () => {
    const { call, seed, repo } = await setup();
    const empty = await seed();
    expect((await call("get_script", { id: empty.id })).data).toEqual({ scenes: [] });
    expect((await call("approve_episode", { id: empty.id, gate: "script" }))).toMatchObject({ error: true, text: "Prima bisogna generare la sceneggiatura" });
    const s = await seed({}, {
      story: { title: "T", logline: "L", premise: "P", hook: "H", beats: [] },
      script: { scenes: [{ id: "s1", beatId: "b1", narration: "Prima", visualIntent: "cup", emotion: "neutral", location: "bar" }] },
      waitingFor: "script",
    } as never);
    expect((await call("get_script", { id: s.id })).data).toEqual({ title: "T", logline: "L", hook: "H", scenes: [{ id: "s1", narration: "Prima", visualIntent: "cup" }] });
    expect((await call("edit_narration", { id: s.id, sceneId: "s1", narration: "Dopo" })).data).toEqual({ edited: "s1" });
    expect((await repo.load(s.id)).script!.scenes[0]!.narration).toBe("Dopo");
    expect((await call("approve_episode", { id: s.id, gate: "script" })).data).toMatchObject({ approved: "script" });
    const after = await repo.load(s.id);
    expect(after.approvals?.script).toBeDefined();
    expect(after.waitingFor).toBeUndefined();
    const concept = await seed({}, { cast: { characters: [{ id: "c1", name: "Ada" }], locations: [] } } as never);
    expect((await call("approve_episode", { id: concept.id, gate: "concept" })).text).toContain("Nessuna selezione per: c1");
  });

  it("etkinlik kaydını sunucunun dilinde ve sınırla verir", async () => {
    const { call, seed } = await setup();
    const s = await seed({}, { activity: [{ at: "1", level: "info", msg: "  eski satır" }, { at: "2", level: "warn", msg: "x", text: msg("log.review.noIssues") }] });
    expect((await call("get_activity", { id: s.id })).data).toEqual(["1 [info] eski satır", "2 [warn] nessuno"]);
    expect((await call("get_activity", { id: s.id, limit: 1 })).data).toEqual(["2 [warn] nessuno"]);
    expect((await call("get_activity", { id: (await seed()).id })).data).toEqual([]);
  });

  it("maliyeti tahmin eder; tahmin bağlamı düşerse düz hata gösterilir", async () => {
    const { call, seed } = await setup();
    const s = await seed({ motionMode: "still" });
    const est = await call("estimate_episode", { id: s.id });
    expect(est.data!.mode).toBe("still");
    expect(est.data!.rows.length).toBeGreaterThan(0);
    expect(est.data!.rows.find((r: { stage: string }) => r.stage === "script").label).toBe("Sceneggiatura");
    expect(est.data!.rows.some((r: { via?: string }) => typeof r.via === "string")).toBe(true);
    expect(est.data!.warnings.join(" ")).toContain("Nessun fornitore adatto");
    const broken = await setup({ estimateContext: async () => { throw new Error("defter yok"); } });
    expect(await broken.call("estimate_episode", { id: (await broken.seed()).id })).toMatchObject({ error: true, text: "defter yok" });
  });

  it("çekimleri notla yeniden planlatır; vektör olmayan bölümde ya da notsuz reddedilir", async () => {
    const { call, seed, repo } = await setup();
    const shot = { id: "s1-sh1", sceneId: "s1", kind: "still_motion", startMs: 0, endMs: 1000, camera: "static", description: "d", imagePrompt: "", motionPrompt: "" };
    const s = await seed({}, { shots: [shot] } as never);
    expect((await call("replan_shots", { id: s.id, shotIds: ["s1-sh1"], note: "Più vicino" })).data).toMatchObject({ replanned: ["s1-sh1"] });
    expect((await repo.load(s.id)).replans?.s1?.note).toBe("Più vicino");
    expect((await call("replan_shots", { id: s.id, shotIds: ["s1-sh1"] })).error).toBe(true);
    const still = await seed({ motionMode: "still" }, { shots: [shot] } as never);
    expect((await call("replan_shots", { id: still.id, shotIds: ["s1-sh1"], note: "x" })).text).toContain("vettoriali");
  });

  it("üretimi arka planda başlatır; sürerken ikinci başlatmayı ve değişikliği reddeder", async () => {
    const { call, seed, runs, lock } = await setup();
    const s = await seed();
    expect((await call("run_episode", { id: s.id })).data).toMatchObject({ started: true, pid: 4242, log: `/tmp/${s.id}.log` });
    await call("run_episode", { id: s.id, until: "script", only: "voice", from: "shots" });
    expect(runs).toEqual([[s.id, []], [s.id, ["--until", "script", "--only", "voice", "--from", "shots"]]]);
    expect((await call("run_episode", { id: "yok" })).error).toBe(true);
    expect((await call("run_episode", { id: s.id, until: "nope" })).error).toBe(true);
    await lock(s.id);
    expect((await call("run_episode", { id: s.id })).text).toBe(`La produzione di questo episodio è in corso (processo ${process.pid}); attendi che finisca o fermala con stop_run`);
    expect((await call("approve_episode", { id: s.id, gate: "preview" })).error).toBe(true);
    expect(runs).toHaveLength(2);
  });

  it("üretimi durdurur: yalnız bu makinedeki canlı süreç", async () => {
    const { call, seed, stopped, lock } = await setup();
    const s = await seed();
    expect((await call("stop_run", { id: s.id })).text).toBe("Nessuna produzione in corso per questo episodio");
    await lock(s.id, "altra-macchina");
    expect((await call("stop_run", { id: s.id })).text).toContain("altra-macchina");
    await lock(s.id);
    expect((await call("stop_run", { id: s.id })).data).toEqual({ stopped: process.pid });
    expect(stopped).toEqual([process.pid]);
  });
});
