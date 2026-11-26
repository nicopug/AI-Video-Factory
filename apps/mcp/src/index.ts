import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { main } from "./main.ts";

/**
 * MCP sunucusu (stdio): Claude Code, Claude Desktop ya da başka bir MCP istemcisi bu dosyayı başlatır. stdout protokol
 * kanalıdır; tanı satırları stderr'e yazılır.
 */
await main(new StdioServerTransport()).catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
