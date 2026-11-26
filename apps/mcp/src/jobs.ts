import { spawn as nodeSpawn, type ChildProcess, type SpawnOptions } from "node:child_process";
import { closeSync, mkdirSync, openSync } from "node:fs";
import { join } from "node:path";
import { LocalizedError, msg } from "@ys/core";
import type { RunStarted } from "./server.ts";

type Spawn = (command: string, args: string[], options: SpawnOptions) => ChildProcess;

/**
 * Üretimi Stüdyo gibi ayrı bir CLI sürecinde başlatır (`episode run <id>`): MCP sunucusu hafif kalır, iş MCP istemcisi
 * kapansa da sürer (kendi süreç grubunda, ayrık). Çıktı bölümün çalışma klasöründeki `mcp-run.log`a eklenir; MCP'nin
 * stdout'u protokol kanalıdır, oraya yazılmaz. Süreç başlatılamazsa (node/tsx yolu, izin) hata döner.
 */
export function runStarter(root: string, spawn: Spawn = nodeSpawn): (id: string, args: string[]) => RunStarted {
  return (id, args) => {
    const dir = join(root, ".data", "episodes", id);
    mkdirSync(dir, { recursive: true });
    const log = join(dir, "mcp-run.log");
    const fd = openSync(log, "a");
    try {
      const tsx = join(root, "node_modules", "tsx", "dist", "cli.mjs");
      const child = spawn(process.execPath, [tsx, join(root, "apps", "cli", "src", "index.ts"), "episode", "run", id, ...args], {
        cwd: root,
        env: process.env,
        detached: true,
        windowsHide: true,
        stdio: ["ignore", fd, fd],
      });
      // Dinleyicisiz "error" olayı yakalanmamış istisnadır: başlatılamayan süreç sunucuyu düşürmesin.
      child.on("error", () => {});
      if (child.pid === undefined) throw new LocalizedError(msg("mcp.spawnFailed", { error: `${process.execPath} ${tsx}` }));
      child.unref();
      return { pid: child.pid, log };
    } finally {
      closeSync(fd);
    }
  };
}
