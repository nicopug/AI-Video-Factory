import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { isMessageLocale } from "@ys/core";
import { createDb, DbCostLedger } from "@ys/db";
import { createProvidersFromEnv, JsonlLedger, measuredLatency, type CostLedger } from "@ys/media-gateway";
import { EpisodeRepo } from "@ys/pipeline/light";
import { createStoreFromEnv } from "@ys/storage";
import { runStarter } from "./jobs.ts";
import { createServer } from "./server.ts";

/** Depo kökü: YS_ROOT, yoksa bu dosyanın üç üstü (MCP istemcisi sunucuyu herhangi bir klasörden başlatabilir). */
export const rootOf = (env: Record<string, string | undefined>) => resolve(env.YS_ROOT ?? fileURLToPath(new URL("../../../", import.meta.url)));

/**
 * Sunucuyu kurar ve taşıyıcıya bağlar. Stüdyo ve CLI ile aynı depo, defter ve `.env`: aynı bölümleri görür, aynı
 * maliyet defterine yazar. Dil YS_LOCALE (tr, en, it; yoksa Türkçe).
 */
export async function main(transport: Transport, env: NodeJS.ProcessEnv = process.env): Promise<McpServer> {
  const root = rootOf(env);
  const envFile = join(root, ".env");
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const store = createStoreFromEnv(env, join(root, ".data", "assets"));
  const ledger: CostLedger = env.LEDGER === "db" && env.DATABASE_URL ? new DbCostLedger(createDb(env.DATABASE_URL)) : new JsonlLedger(join(root, ".data", "ledger.jsonl"));
  const { providers } = createProvidersFromEnv(env);
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
  const server = createServer({
    store,
    repo: new EpisodeRepo(store),
    locale: isMessageLocale(env.YS_LOCALE) ? env.YS_LOCALE : "tr",
    estimateContext: async () => ({ providers, latency: measuredLatency(await ledger.list()) }),
    startRun: runStarter(root),
    stop: (pid) => process.kill(pid),
    version,
  });
  await server.connect(transport);
  return server;
}
