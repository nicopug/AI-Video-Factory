import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { parseArgs } from "node:util";
import { BudgetTier, Capability, LocalizedError, msg, Quality, STYLE_PACKS, errorText, formatUsd, usd } from "@ys/core";
import { createDb, DbCostLedger } from "@ys/db";
import {
  createProvidersFromEnv,
  JsonlLedger,
  MediaGateway,
  type AspectRatio,
  type CostLedger,
  type GenerationRequest,
  type RefInput,
  type RunOptions,
} from "@ys/media-gateway";
import { backfillLibraryIdentities, curateLessons, EpisodePipeline, listLibraryCharacters, loadLessons, saveLessons } from "@ys/pipeline";
import { createStoreFromEnv } from "@ys/storage";
import { bankCommand } from "./bank.ts";
import { samplesCommand } from "./styles.ts";
import { episodeCommand, positive, renderDemo } from "./episode.ts";
import { surviveBrokenPipe } from "./pipes.ts";
import { doctorCommand } from "./doctor.ts";
import { HELP } from "./help.ts";
import { cliLocale, say } from "./locale.ts";

const LEDGER_FILE = ".data/ledger.jsonl";
const WORK_DIR = ".data/episodes";

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

async function loadRef(path: string, role: RefInput["role"]): Promise<RefInput> {
  const mimeType = MIME[extname(path).toLowerCase()];
  if (!mimeType) throw new LocalizedError(msg("cli.err.fileType", { path }));
  return { role, bytes: new Uint8Array(await readFile(path)), mimeType };
}

function createLedger(): CostLedger {
  if (process.env.LEDGER === "db" && process.env.DATABASE_URL) {
    return new DbCostLedger(createDb(process.env.DATABASE_URL));
  }
  return new JsonlLedger(LEDGER_FILE);
}

async function main(): Promise<void> {
  if (existsSync(".env")) process.loadEnvFile(".env");

  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      cap: { type: "string" },
      prompt: { type: "string" },
      negative: { type: "string" },
      text: { type: "string" },
      voice: { type: "string" },
      lang: { type: "string" },
      image: { type: "string" },
      last: { type: "string" },
      ref: { type: "string", multiple: true },
      duration: { type: "string" },
      aspect: { type: "string" },
      seed: { type: "string" },
      tier: { type: "string", default: "economy" },
      quality: { type: "string", default: "standard" },
      episode: { type: "string" },
      budget: { type: "string" },
      provider: { type: "string" },
      "no-cache": { type: "boolean", default: false },
      "no-local": { type: "boolean", default: false },
      topic: { type: "string" },
      minutes: { type: "string" },
      clips: { type: "string" },
      style: { type: "string" },
      until: { type: "string" },
      from: { type: "string" },
      only: { type: "string" },
      motion: { type: "string" },
      manual: { type: "boolean", default: false },
      "no-qa": { type: "boolean", default: false },
      "no-realism": { type: "boolean", default: false },
      "side-views": { type: "boolean", default: false },
      "no-captions": { type: "boolean", default: false },
      "no-reverse-views": { type: "boolean", default: false },
      "no-set-dressing": { type: "boolean", default: false },
      presenter: { type: "string" },
      with: { type: "string" },
      name: { type: "string" },
      desc: { type: "string" },
      pack: { type: "string" },
      role: { type: "string" },
      reference: { type: "string" },
      remove: { type: "boolean", default: false },
      curate: { type: "boolean", default: false },
      line: { type: "string" },
      "style-pack": { type: "string" },
      series: { type: "string" },
      backfill: { type: "boolean", default: false },
      vertical: { type: "boolean", default: false },
      short: { type: "boolean", default: false },
      footage: { type: "string", multiple: true },
      sec: { type: "string" },
      overlay: { type: "string", multiple: true },
      "no-narration": { type: "boolean", default: false },
      "no-transcribe": { type: "boolean", default: false },
      youtube: { type: "string" },
      count: { type: "string" },
      min: { type: "string" },
      max: { type: "string" },
      candidates: { type: "string" },
      review: { type: "boolean", default: false },
      "no-music": { type: "boolean", default: false },
      film: { type: "boolean", default: false },
      color: { type: "string", multiple: true },
      asset: { type: "string", multiple: true },
      narration: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
      // "--version" seçenek olarak tanımlı değilse parseArgs "Unknown option" ile düşüyordu.
      version: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      "check-local": { type: "boolean", default: false },
    },
  });

  const command = values.version ? "version" : positionals[0];
  if (!command || values.help) {
    console.log(HELP[cliLocale()]);
    return;
  }

  if (command === "doctor") {
    process.exitCode = await doctorCommand({ json: values.json, checkLocal: values["check-local"] });
    return;
  }

  const { providers, skipped } = createProvidersFromEnv(process.env);
  const ledger = createLedger();

  if (command === "version") {
    const { version } = JSON.parse(await readFile("package.json", "utf8")) as { version?: string };
    console.log(`AI Video Factory v${version ?? "0.0.0"}`);
    return;
  }

  if (command === "library") {
    const store = createStoreFromEnv(process.env);
    if (values.backfill) console.log(say(msg("cli.library.backfill", { n: await backfillLibraryIdentities(store) })));
    for (const c of await listLibraryCharacters(store)) {
      console.log(`${c.id.slice(0, 8)}  ${c.name.padEnd(28)} ${(c.pack ?? say(msg("cli.library.custom"))).padEnd(18)} ${c.lineStyle.padEnd(8)} ${say(msg("cli.library.episodes", { n: c.episodes.length }))}`);
    }
    return;
  }

  if (command === "styles" && positionals[1] === "samples") {
    const store = createStoreFromEnv(process.env);
    const log = (m: string) => console.error(m);
    const gateway = new MediaGateway({ providers, store, ledger, log: (m) => log(`  · ${m}`) });
    const pipeline = new EpisodePipeline({ gateway, store, ledger, workDir: WORK_DIR, log, locale: cliLocale(), agentDeps: { log } });
    return samplesCommand({ pipeline, print: (l) => console.log(l) }, positionals.slice(2));
  }

  if (command === "styles") {
    for (const p of STYLE_PACKS) console.log(`${p.id.padEnd(18)} ${p.name[cliLocale()]} · ${p.lineStyle} · ${p.suits}`);
    return;
  }

  if (command === "providers") {
    console.log(say(msg("cli.providers.enabled")));
    for (const p of providers) {
      const price = p.price.unit === "free" ? say(msg("cli.providers.free")) : `$${p.price.usd} ${p.price.unit}`;
      console.log(`  ${p.id.padEnd(28)} q=${p.qualityPrior.toFixed(2)}  ${price.padEnd(26)} ${p.capabilities.join(", ")}`);
    }
    console.log(say(msg("cli.providers.skipped")));
    for (const s of skipped) console.log(`  ${say(s)}`);
    return;
  }

  if (command === "cost") {
    if (!(ledger instanceof JsonlLedger)) {
      console.log(values.episode ? formatUsd(await ledger.spent(values.episode)) : say(msg("cli.err.ledgerEpisode")));
      return;
    }
    const entries = (await ledger.all()).filter((e) => !values.episode || e.episodeId === values.episode);
    const byProvider = new Map<string, { n: number; micros: number; hits: number }>();
    for (const e of entries) {
      const row = byProvider.get(e.providerId) ?? { n: 0, micros: 0, hits: 0 };
      row.n++;
      if (e.cacheHit) row.hits++;
      else row.micros += e.estimateMicros;
      byProvider.set(e.providerId, row);
    }
    let total = 0;
    for (const [id, r] of byProvider) {
      total += r.micros;
      console.log(`  ${id.padEnd(28)} ${say(msg("cli.cost.row", { calls: String(r.n).padStart(4), hits: String(r.hits).padStart(4), usd: formatUsd(r.micros) }))}`);
    }
    console.log(`  ${say(msg("cli.cost.total")).padEnd(28)} ${formatUsd(total)}`);
    return;
  }

  if (command === "lessons") {
    // Orkestratörün ders defteri: listele; --curate ile benzer kuralları birleştir (ucuz model, ~$0.01).
    const store = createStoreFromEnv(process.env);
    const book = await loadLessons(store);
    if (values.curate) {
      await curateLessons(book, {
        force: true,
        deps: { log: (m: string) => console.error(m) },
        onCall: async (target, res, before) => {
          await ledger.record({
          at: new Date().toISOString(),
          stage: "review",
          providerId: `claude:${res.model}`,
          capability: "llm",
          estimateMicros: usd(res.costUsd),
          cacheHit: false,
            requestHash: `lessons:${target}`,
            durationMs: res.durationMs,
          });
          console.error(say(msg("cli.lessons.curated", { target, before, after: res.data.rules.length })));
        },
      });
      await saveLessons(store, book);
    }
    for (const target of ["director", "designer", "script"] as const) {
      console.log(`\n${target}:`);
      for (const l of book.lessons.filter((x) => x.target === target).sort((a, b) => b.count - a.count)) {
        console.log(`  [${l.count}] ${l.rule}`);
      }
    }
    return;
  }

  if (command === "bank") {
    const store = createStoreFromEnv(process.env);
    const log = (m: string) => console.error(m);
    const gateway = new MediaGateway({ providers, store, ledger, log: (m) => log(`  · ${m}`) });
    const pipeline = new EpisodePipeline({ gateway, store, ledger, workDir: WORK_DIR, log, locale: cliLocale(), agentDeps: { log } });
    return bankCommand({ pipeline, store, print: (l) => console.log(l) }, positionals[1], positionals[2], values);
  }

  if (command === "episode" || command === "render-demo") {
    const store = createStoreFromEnv(process.env);
    const log = (m: string) => console.error(m);
    const gateway = new MediaGateway({ providers, store, ledger, log: (m) => log(`  · ${m}`) });
    const pipeline = new EpisodePipeline({ gateway, store, ledger, workDir: WORK_DIR, log, locale: cliLocale(), agentDeps: { log } });
    if (command === "render-demo") return renderDemo(pipeline, store);
    return episodeCommand(pipeline, positionals[1], positionals[2], {
      ...values,
      noQa: values["no-qa"],
      noRealism: values["no-realism"],
      sideViews: values["side-views"],
      noCaptions: values["no-captions"],
      noReverseViews: values["no-reverse-views"],
      noSetDressing: values["no-set-dressing"],
      noNarration: values["no-narration"],
      noTranscribe: values["no-transcribe"],
      noMusic: values["no-music"],
      stylePack: values["style-pack"],
      gate: positionals[3],
      pick: positionals[3],
      minutes: values.minutes,
      lang: values.lang,
    });
  }

  const tier = BudgetTier.parse(values.tier);
  const quality = Quality.parse(values.quality);
  const durationSec = values.duration ? Number(values.duration) : undefined;
  const base = {
    quality,
    prompt: values.prompt,
    negativePrompt: values.negative,
    aspectRatio: values.aspect as AspectRatio | undefined,
    seed: values.seed ? Number(values.seed) : undefined,
    durationSec,
  };

  let req: GenerationRequest;
  switch (command) {
    case "plan":
      req = { ...base, capability: Capability.parse(values.cap), text: values.text, voiceId: values.voice };
      break;
    case "image": {
      const refs = await Promise.all((values.ref ?? []).map((p) => loadRef(p, "character")));
      req = { ...base, capability: refs.length ? "i2i_multiref" : "t2i", refs };
      break;
    }
    case "video": {
      if (!values.image) throw new LocalizedError(msg("cli.err.image"));
      const refs = [await loadRef(values.image, "first_frame")];
      if (values.last) refs.push(await loadRef(values.last, "last_frame"));
      req = { ...base, capability: values.last ? "first_last_frame" : "i2v", refs };
      break;
    }
    case "tts":
      if (!values.text) throw new LocalizedError(msg("cli.err.text"));
      req = { ...base, capability: "tts", text: values.text, voiceId: values.voice, language: values.lang };
      break;
    case "sfx":
      req = { ...base, capability: "sfx" };
      break;
    case "music":
      req = { ...base, capability: "music" };
      break;
    default:
      throw new LocalizedError(msg("cli.err.unknownCommand", { command, help: HELP[cliLocale()] }));
  }

  const gateway = new MediaGateway({
    providers,
    store: createStoreFromEnv(process.env),
    ledger,
    log: (m) => console.error(`· ${m}`),
  });
  const run: RunOptions = {
    policy: {
      tier,
      useLocal: !values["no-local"],
      allow: values.provider ? [values.provider] : undefined,
    },
    episodeId: values.episode,
    stage: `cli:${command}`,
    budgetCapMicros: values.budget ? usd(positive("--budget", values.budget)) : undefined,
    noCache: values["no-cache"],
  };

  // Tavan bölüm defterine göre uygulanır: bölümsüz --budget sessizce yok sayılıyordu.
  if (values.budget && !values.episode && command !== "plan") throw new LocalizedError(msg("cli.err.budgetEpisode"));

  if (command === "plan") {
    const ranked = gateway.plan(req, run.policy);
    if (ranked.length === 0) console.log(say(msg("cli.plan.none")));
    ranked.forEach((r, i) =>
      console.log(say(msg("cli.plan.row", { n: i + 1, id: r.adapter.id.padEnd(28), usd: formatUsd(r.estimateMicros).padEnd(10), score: r.score.toFixed(2) }))),
    );
    return;
  }

  const result = await gateway.generate(req, run);
  console.log(
    JSON.stringify(
      {
        provider: result.providerId,
        cost: formatUsd(result.costMicros),
        cacheHit: result.cacheHit,
        files: result.files.map((f) => f.uri),
        words: result.words?.length,
      },
      null,
      2,
    ),
  );
}

/**
 * İş bitince süreç kesin kapanır: açık kalan tarayıcı (Remotion), DB bağlantısı ya da zamanlayıcı süreci canlı tutup
 * Stüdyo'ya işi "çalışıyor" gösteriyordu (30 Eki). Çıkmadan önce stdout/stderr boşaltılır.
 */
async function exit(code: number): Promise<never> {
  await Promise.all([process.stdout, process.stderr].map((s) => new Promise<void>((r) => s.write("", () => r()))));
  process.exit(code);
}

surviveBrokenPipe(process.stdout, process.stderr);

main()
  .then(() => exit(Number(process.exitCode ?? 0)))
  .catch(async (e: unknown) => {
    // Çevrilebilir hata CLI dilinde (YS_LOCALE), düz hata olduğu gibi.
    console.error(e instanceof Error ? say(errorText(e)) : e);
    await exit(1);
  });
