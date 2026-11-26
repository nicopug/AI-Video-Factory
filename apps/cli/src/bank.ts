import { LineStyle, LocalizedError, msg } from "@ys/core";
import { say } from "./locale.ts";
import { listLibraryCharacters, setMascot, type EpisodePipeline } from "@ys/pipeline";
import type { AssetStore } from "@ys/storage";

export interface BankArgs {
  name?: string;
  desc?: string;
  pack?: string;
  line?: string;
  role?: string;
  reference?: string;
  series?: string;
  remove?: boolean;
}

export interface BankDeps {
  pipeline: Pick<EpisodePipeline, "createBankCharacter">;
  store: AssetStore;
  print: (line: string) => void;
}

/**
 * Karakter bankası: kütüphanedeki onaylı karakterler (bölümlerde çizilenler + bankada çizilenler).
 *   bank [list]                                   listeler
 *   bank add --name --desc --pack [--line] [--role] [--reference]   Claude çizer, kapı denetler (~$0.15–0.35)
 *   bank mascot <kimlik> --series "Seri" [--remove]                 serinin maskotu yapar/çıkarır
 */
export async function bankCommand(deps: BankDeps, sub: string | undefined, id: string | undefined, args: BankArgs): Promise<void> {
  switch (sub ?? "list") {
    case "list": {
      for (const c of await listLibraryCharacters(deps.store)) {
        const tags = [c.bank ? say(msg("cli.bank.tag")) : "", c.mascotOf.length ? say(msg("cli.bank.mascotTag", { series: c.mascotOf.join(", ") })) : ""].filter(Boolean).join(" · ");
        deps.print(
          `${c.id.slice(0, 8)}  ${c.name.padEnd(24)} ${(c.role ?? "").padEnd(16)} ${(c.pack ?? say(msg("cli.library.custom"))).padEnd(18)} ${c.lineStyle.padEnd(8)} ${say(msg("cli.library.episodes", { n: c.episodes.length }))}${tags ? `  ${tags}` : ""}`,
        );
      }
      return;
    }
    case "add": {
      if (!args.name?.trim() || !args.desc?.trim() || !args.pack) throw new LocalizedError(msg("cli.usage.bankAdd"));
      const c = await deps.pipeline.createBankCharacter({
        name: args.name.trim(),
        description: args.desc.trim(),
        role: args.role,
        pack: args.pack,
        lineStyle: args.line ? LineStyle.parse(args.line) : undefined,
        reference: args.reference?.trim() || undefined,
      });
      deps.print(say(msg("cli.bank.added", { id: c.id.slice(0, 8), name: c.name })));
      return;
    }
    case "mascot": {
      if (!id || !args.series?.trim()) throw new LocalizedError(msg("cli.usage.bankMascot"));
      const full = (await listLibraryCharacters(deps.store)).find((c) => c.id === id || c.id.startsWith(id))?.id ?? id;
      await setMascot(deps.store, full, args.series, !args.remove);
      deps.print(say(msg(args.remove ? "cli.bank.unmascot" : "cli.bank.mascot")));
      return;
    }
    default:
      throw new LocalizedError(msg("cli.bank.unknown", { sub: String(sub) }));
  }
}
