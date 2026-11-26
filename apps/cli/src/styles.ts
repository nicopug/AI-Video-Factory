import { msg, STYLE_PACKS } from "@ys/core";
import { say } from "./locale.ts";
import type { EpisodePipeline } from "@ys/pipeline";

export interface SamplesDeps {
  pipeline: Pick<EpisodePipeline, "drawStyleSamples">;
  print: (line: string) => void;
}

/**
 * Stil örnekleri (yeni bölüm formunun önizlemesi): bölümlerde o stilde çizilmiş karakter/mekân alınır, eksikler
 * çizilir (Claude + kalite kapısı, paket başına ~$0.2–0.3). Paket verilmezse hepsi; tamamlanmış paket atlanır.
 */
export async function samplesCommand(deps: SamplesDeps, packs: string[]): Promise<void> {
  const samples = await deps.pipeline.drawStyleSamples(packs);
  for (const p of STYLE_PACKS) {
    const s = samples[p.id];
    const parts = s
      ? [s.character ? say(msg("cli.samples.character")) : "-", s.background ? say(msg("cli.samples.background")) : "-", say(msg(s.source === "drawn" ? "cli.samples.drawn" : "cli.samples.episodes"))]
      : [say(msg("cli.samples.none"))];
    deps.print(`${p.id.padEnd(18)} ${parts.join("  ")}`);
  }
}
