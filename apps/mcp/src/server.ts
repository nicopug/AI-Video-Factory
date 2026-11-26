import { hostname } from "node:os";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { BudgetTier, errorText, formatText, LineStyle, LocalizedError, msg, STYLE_AUTO, STYLE_CUSTOM, STYLE_PACK_IDS, type MessageLocale, type Text } from "@ys/core";
import {
  approve,
  cleanSeries,
  draftBelow,
  editNarration,
  estimateEpisode,
  liveLock,
  newEpisodeState,
  querySummaries,
  replanShots,
  runStatusOf,
  STAGES,
  summaryStatus,
  withBankChoice,
  type EpisodeInput,
  type EpisodeRepo,
  type EpisodeState,
  type EstimateContext,
} from "@ys/pipeline/light";
import type { AssetStore } from "@ys/storage";
import { z } from "zod";

/** Arka planda başlatılan üretim süreci: süreç kimliği ve çıktısının yazıldığı dosya. */
export interface RunStarted {
  pid?: number;
  log: string;
}

export interface McpDeps {
  store: AssetStore;
  repo: EpisodeRepo;
  /** Çıktıların dili (YS_LOCALE). */
  locale: MessageLocale;
  estimateContext: () => Promise<EstimateContext>;
  /** `pnpm ys episode run <id> ...args` sürecini arka planda başlatır. */
  startRun: (id: string, args: string[]) => RunStarted;
  /** Süreci sonlandırır (stop_run). */
  stop: (pid: number) => void;
  version: string;
}

/**
 * Bölüm kimliği: depo anahtarına ve günlük dosyası yoluna girer, yol dışına çıkamasın ("..", ayraç yok). Kimlikler
 * tarih + konu + rastgele ektir ("2026-10-31-kahve-abc123").
 */
const EpisodeId = z
  .string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,159}$/)
  .refine((id) => !id.includes(".."))
  .describe("Episode ID, as returned by create_episode or list_episodes");
const StageName = z.enum(STAGES);
const Gate = z.enum(["script", "concept", "preview"]);

/** Bölüm türü (Stüdyo'daki sekmeler). */
const kindOf = (input: EpisodeInput) => (input.motion ? "film" : input.footage ? "footage" : input.youtube ? "youtube" : "topic");

/**
 * Stüdyo kullanmadan üretim: bölümleri listeler, inceler, oluşturur, onaylar, düzenler ve üretimi arka planda başlatır.
 * Ağır modüller (Remotion, Agent SDK) bu süreçte yüklenmez: üretimi CLI süreci yapar (Stüdyo gibi), durum dosyasından
 * izlenir. Yazan araçlar bölüm kilidini alır: üretim sürerken değişiklik reddedilir (err.lock.busy).
 */
export function createServer(deps: McpDeps): McpServer {
  const server = new McpServer({ name: "ai-video-factory", version: deps.version });
  const say = (text: Text | undefined) => formatText(deps.locale, text);
  const json = (value: unknown): CallToolResult => ({ content: [{ type: "text", text: JSON.stringify(value, null, 2) }] });
  /** Araç gövdesi: hata modeli bilgilendirecek bir sonuç olur (seçili dilde), sunucu düşmez. */
  const handle =
    <A>(fn: (args: A) => Promise<unknown>) =>
    async (args: A): Promise<CallToolResult> => {
      try {
        return json(await fn(args));
      } catch (e) {
        return { isError: true, content: [{ type: "text", text: say(errorText(e)) }] };
      }
    };
  const busy = async (id: string) => {
    const lock = await liveLock(deps.store, id);
    if (lock) throw new LocalizedError(msg("mcp.busy", { pid: lock.pid }));
  };

  server.registerTool(
    "list_episodes",
    {
      title: "List episodes",
      description: "List AI Video Factory episodes, newest first, with their production status (running, waiting for an approval, error, done, idle). Free: reads local state only.",
      inputSchema: {
        query: z.string().max(200).optional().describe("Search in title and topic (case and accent insensitive)"),
        status: z.enum(["running", "stalled", "waiting", "error", "done", "idle"]).optional(),
        limit: z.number().int().min(1).max(100).default(20),
      },
      annotations: { readOnlyHint: true },
    },
    handle(async ({ query, status, limit }) => {
      const list = querySummaries(await deps.repo.summaries(), { q: query, status, limit });
      return {
        total: list.total,
        episodes: list.episodes.map((e) => {
          const s = summaryStatus(e);
          return { id: e.id, title: e.title, topic: e.input.topic, lang: e.input.lang, kind: kindOf(e.input), status: s.status, stage: s.stage, waitingFor: e.waitingFor, hasVideo: Boolean(e.render), createdAt: e.createdAt };
        }),
      };
    }),
  );

  server.registerTool(
    "show_episode",
    {
      title: "Show an episode",
      description:
        "Status of one episode: settings, finished stages, the approval it waits for (script, concept, preview), scenes below the 8/10 frame-check bar, the last error and the output files. Use it to follow a run started with run_episode. Free.",
      inputSchema: { id: EpisodeId },
      annotations: { readOnlyHint: true },
    },
    handle(async ({ id }) => {
      const s = await deps.repo.load(id);
      const run = runStatusOf(s);
      return {
        id: s.id,
        kind: kindOf(s.input),
        topic: s.input.topic,
        title: s.story?.title,
        lang: s.input.lang,
        motionMode: s.input.motionMode,
        targetSec: s.input.targetSec,
        vertical: s.input.height > s.input.width,
        stylePack: s.style?.pack ?? s.input.stylePack,
        status: run.status,
        stage: run.stage,
        waitingFor: s.waitingFor,
        stagesDone: STAGES.filter((st) => s.done[st]),
        approvals: Object.keys(s.approvals ?? {}),
        scenes: s.script?.scenes.length,
        shots: s.shots?.length,
        scenesBelowBar: s.waitingFor === "preview" ? draftBelow(s) : undefined,
        lastError: s.lastError && { stage: s.lastError.stage, message: say(s.lastError.text ?? s.lastError.message), at: s.lastError.at },
        video: s.render?.path,
        thumbnail: s.render?.thumbnail,
        short: s.short?.path,
        budgetUsd: s.input.budgetUsd,
        agentCostUsd: s.agentCostUsd,
        heartbeatAt: s.heartbeatAt,
      };
    }),
  );

  server.registerTool(
    "get_script",
    {
      title: "Read the script",
      description: "The episode's story (title, logline, hook) and its scenes with the narration and the visual intent, to review before approve_episode script. Free.",
      inputSchema: { id: EpisodeId },
      annotations: { readOnlyHint: true },
    },
    handle(async ({ id }) => {
      const s = await deps.repo.load(id);
      return {
        title: s.story?.title,
        logline: s.story?.logline,
        hook: s.story?.hook,
        scenes: (s.script?.scenes ?? []).map((x) => ({ id: x.id, narration: x.narration, visualIntent: x.visualIntent })),
      };
    }),
  );

  server.registerTool(
    "get_activity",
    {
      title: "Read the activity log",
      description: "The last lines of the episode's production log (stages, drawings, checks, warnings, errors), in the server's language. Free.",
      inputSchema: { id: EpisodeId, limit: z.number().int().min(1).max(400).default(40) },
      annotations: { readOnlyHint: true },
    },
    handle(async ({ id, limit }) => {
      const s = await deps.repo.load(id);
      return (s.activity ?? []).slice(-limit).map((a) => `${a.at} [${a.level}] ${say(a.text ?? a.msg).trim()}`);
    }),
  );

  server.registerTool(
    "estimate_episode",
    {
      title: "Estimate cost and time",
      description: "Estimated cost (USD) and production time of the episode's stages, done and remaining, with the basis of each estimate and warnings (missing provider, budget cap). Free: no provider is called.",
      inputSchema: { id: EpisodeId },
      annotations: { readOnlyHint: true },
    },
    handle(async ({ id }) => {
      const e = estimateEpisode(await deps.repo.load(id), await deps.estimateContext());
      return {
        mode: e.mode,
        totalUsd: e.totalUsd,
        totalSeconds: e.totalSeconds,
        remainingUsd: e.remainingUsd,
        remainingSeconds: e.remainingSeconds,
        rows: e.rows.map((r) => ({ stage: r.stage, label: say(r.label), provider: r.providerId, via: r.via && say(r.via), costUsd: r.costUsd, seconds: r.seconds, done: r.done, basis: say(r.basis) })),
        warnings: e.warnings.map(say),
      };
    }),
  );

  server.registerTool(
    "create_episode",
    {
      title: "Create an episode",
      description:
        "Create a narrated video episode from a topic. Free: it only saves the settings; nothing is generated until run_episode. The episode stops at every approval (script, concept, preview), which you give with approve_episode. The budget caps paid image, voice and video APIs; Claude agent usage is outside the cap.",
      inputSchema: {
        topic: z.string().trim().min(1).max(500),
        lang: z.string().regex(/^[a-z]{2,3}(-[A-Z]{2})?$/).optional().describe("Narration language (tr, en, it, es, pt-BR, de, fr…). Default: it when the server speaks Italian, else tr"),
        minutes: z.number().min(0.5).max(30).default(3),
        motion: z.enum(["vector", "still", "mixed", "animated"]).default("vector").describe("vector: Claude draws SVG and code animates it, no image or video API (cheapest); still: generated images with camera moves; mixed: plus AI clips; animated: an AI clip per shot"),
        tier: BudgetTier.default("economy"),
        budgetUsd: z.number().positive().default(10),
        stylePack: z.enum([STYLE_AUTO, STYLE_CUSTOM, ...STYLE_PACK_IDS]).default(STYLE_AUTO).describe("auto picks a ready-made pack from the topic; custom lets the art director design freely"),
        styleHint: z.string().max(300).optional(),
        lineStyle: LineStyle.optional(),
        voiceId: z.string().max(100).optional().describe("ElevenLabs voice ID; empty uses Gemini TTS when ElevenLabs is not set"),
        series: z.string().max(80).optional(),
        vertical: z.boolean().default(false).describe("9:16 instead of 16:9"),
        captions: z.boolean().default(true).describe("Burn subtitles into the video (an .srt is always written)"),
        qa: z.boolean().default(true).describe("Frame checks (the render waits while a scene scores below 8/10)"),
        realism: z.boolean().default(true).describe("Draw real people, places and objects from online references"),
        music: z.boolean().default(true),
        sfx: z.boolean().default(true),
        short: z.boolean().default(true).describe("Also cut a vertical Short from a horizontal episode"),
      },
    },
    handle(async (a) => {
      const input = await withBankChoice(deps.store, {
        topic: a.topic,
        lang: a.lang ?? (deps.locale === "it" ? "it" : "tr"),
        targetSec: Math.round(a.minutes * 60),
        tier: a.tier,
        motionMode: a.motion,
        aiClipRatio: a.motion === "mixed" ? 0.2 : 0,
        budgetUsd: a.budgetUsd,
        voiceId: a.voiceId || undefined,
        styleHint: a.styleHint?.trim() || undefined,
        lineStyle: a.lineStyle,
        stylePack: a.stylePack,
        series: cleanSeries(a.series),
        autoApprove: false,
        qa: a.qa,
        realism: a.realism,
        captions: a.captions,
        music: a.music,
        sfx: a.sfx,
        short: a.short,
        width: a.vertical ? 1080 : 1920,
        height: a.vertical ? 1920 : 1080,
        fps: 30,
      });
      const state = newEpisodeState(input);
      await deps.repo.save(state);
      return { id: state.id, lang: input.lang, next: "run_episode writes the script and stops for approve_episode script" };
    }),
  );

  server.registerTool(
    "edit_narration",
    {
      title: "Edit a scene's narration",
      description: "Replace the narration of one scene before the script is approved (or after revoking it in the Studio). Free; the voice is regenerated for changed scenes on the next run.",
      inputSchema: { id: EpisodeId, sceneId: z.string().min(1).max(40), narration: z.string().trim().min(1).max(20_000) },
      annotations: { idempotentHint: true },
    },
    handle(async ({ id, sceneId, narration }) => {
      await deps.repo.update(id, (s: EpisodeState) => editNarration(s, sceneId, narration));
      return { edited: sceneId };
    }),
  );

  server.registerTool(
    "approve_episode",
    {
      title: "Approve a gate",
      description:
        "Approve the gate the episode waits for: script (after reading get_script), concept (characters and places), preview (the shots; approving it lets the next run render even when scenes are below the frame-check bar). Then call run_episode to continue.",
      inputSchema: { id: EpisodeId, gate: Gate },
      annotations: { idempotentHint: true },
    },
    handle(async ({ id, gate }) => {
      await deps.repo.update(id, (s: EpisodeState) => approve(s, gate));
      return { approved: gate, next: "run_episode" };
    }),
  );

  server.registerTool(
    "replan_shots",
    {
      title: "Re-create shots with a note",
      description:
        "Ask the director to re-plan the scenes of the given shots (vector episodes), with your note and the shots' review findings; then call run_episode. The re-plan costs Claude agent calls on that run.",
      inputSchema: { id: EpisodeId, shotIds: z.array(z.string().min(1).max(60)).min(1).max(200), note: z.string().max(2000).default("") },
    },
    handle(async ({ id, shotIds, note }) => {
      await deps.repo.update(id, (s: EpisodeState) => replanShots(s, shotIds, note));
      return { replanned: shotIds, next: "run_episode" };
    }),
  );

  server.registerTool(
    "run_episode",
    {
      title: "Run production",
      description:
        "Start production in the background (the same process as `pnpm ys episode run`) and return at once; follow it with show_episode or get_activity. It stops at the next approval gate. This can spend money: Claude agent calls and paid voice, image or video APIs within the episode budget. until/only/from limit the stages; from regenerates that stage and everything after it.",
      inputSchema: { id: EpisodeId, until: StageName.optional(), only: StageName.optional(), from: StageName.optional() },
      annotations: { openWorldHint: true, destructiveHint: false },
    },
    handle(async ({ id, until, only, from }) => {
      await deps.repo.load(id);
      await busy(id);
      const args = [...(until ? ["--until", until] : []), ...(only ? ["--only", only] : []), ...(from ? ["--from", from] : [])];
      const started = deps.startRun(id, args);
      return { started: true, pid: started.pid, log: started.log, next: "show_episode" };
    }),
  );

  server.registerTool(
    "stop_run",
    {
      title: "Stop production",
      description: "Stop the episode's running production on this machine. Finished steps are kept; run_episode resumes from there.",
      inputSchema: { id: EpisodeId },
      annotations: { destructiveHint: true },
    },
    handle(async ({ id }) => {
      const lock = await liveLock(deps.store, id);
      if (!lock) throw new LocalizedError(msg("mcp.notRunning"));
      if (lock.host !== hostname()) throw new LocalizedError(msg("mcp.foreignHost", { host: lock.host }));
      deps.stop(lock.pid);
      return { stopped: lock.pid };
    }),
  );

  return server;
}
