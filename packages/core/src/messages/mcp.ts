/** MCP sunucusu (apps/mcp) hataları (bkz. ./index.ts); YS_LOCALE dilinde gösterilir. */
export const MCP_MESSAGES = {
  "mcp.busy": {
    tr: "Bu bölümde üretim sürüyor (süreç {pid}); bitmesini bekleyin ya da stop_run ile durdurun",
    en: "Production is running for this episode (process {pid}); wait for it to finish or stop it with stop_run",
    it: "La produzione di questo episodio è in corso (processo {pid}); attendi che finisca o fermala con stop_run",
  },
  "mcp.notRunning": {
    tr: "Bu bölümde süren bir üretim yok",
    en: "No production is running for this episode",
    it: "Nessuna produzione in corso per questo episodio",
  },
  "mcp.foreignHost": {
    tr: "Üretim başka bir makinede sürüyor ({host}); oradan durdurun",
    en: "Production is running on another machine ({host}); stop it there",
    it: "La produzione è in corso su un'altra macchina ({host}); fermala da lì",
  },
  "mcp.spawnFailed": {
    tr: "Üretim süreci başlatılamadı: {error}",
    en: "Could not start the production process: {error}",
    it: "Impossibile avviare il processo di produzione: {error}",
  },
} as const;
