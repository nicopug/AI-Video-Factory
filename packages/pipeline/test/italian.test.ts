import { describe, expect, it } from "vitest";
import { msg, type Text } from "@ys/core";
import { archiveCredits } from "../src/archive-credits.ts";
import { historyCredit } from "../src/history.ts";
import { baseLang, inEpisodeLang } from "../src/lang-text.ts";
import { briefNumbers } from "../src/motion.ts";
import { sameSeries } from "../src/series.ts";
import { querySummaries, summarizeEpisode } from "../src/light.ts";
import { harness, makeState } from "./pipeline-harness.ts";

/** İtalyanca bölüm dili: bölüm dilinde sabit metinler, seri ve arama eşleşmesi, film brifi, günlük dili. */
describe("İtalyanca bölüm", () => {
  it("bölüm dilinde sabit metin: tr, it, öbürleri İngilizce; bölge kodu yok sayılır", () => {
    const texts = { tr: "T", en: "E", it: "I" };
    expect(baseLang(" IT-it ")).toBe("it");
    expect(inEpisodeLang("it-IT", texts)).toBe("I");
    expect(inEpisodeLang("tr-TR", texts)).toBe("T");
    expect(inEpisodeLang("pt-BR", texts)).toBe("E");
    expect(historyCredit("it")).toMatch(/^Dati cartografici storici: Cliopatria/);
  });

  it("görsel kaynakları İtalyanca başlıkla", () => {
    const source = { id: "x", provider: "wikimedia" as const, title: "Foto", sourceUrl: "https://example.org/f", license: "CC0", creator: "", date: "" };
    const state = makeState({ lang: "it" }, { render: { path: "v", at: "t", archiveSources: [{ shotId: "s", key: "k", source: source as never }] } });
    expect(archiveCredits(state)).toEqual(["Fonti delle immagini:", "Foto — https://example.org/f"]);
  });

  it("seri ve arama İtalyanca büyük I ile ve aksansız eşleşir", () => {
    expect(sameSeries("Storia d'Italia", "storia  d'italia")).toBe(true);
    expect(sameSeries("Storia d'Italia", "Storia di Roma")).toBe(false);
    const episodes = ["a", "b"].map((id) => summarizeEpisode({ ...makeState({ topic: id === "a" ? "La città d'Italia" : "Roma" }), id }));
    expect(querySummaries({ episodes, notices: [] }, { q: "citta d'italia" }).episodes.map((e) => e.id)).toEqual(["a"]);
  });

  it("film brifinde İtalyanca sayı sözcükleri bilinir", () => {
    expect(briefNumbers("Installato in un giorno, DUE anni, trenta unità, metà prezzo")).toEqual([1, 2, 30, 0.5]);
  });

  it("günlük satırları istenen dilde yazılır; etkinlik kaydı Türkçe kalır", async () => {
    const h = harness({ locale: "it" });
    (h.pipeline as unknown as { log(text: Text): void }).log(msg("log.render.progress", { pct: 50 }));
    expect(h.logs).toEqual(["  render 50%"]);
    const t = harness({ locale: "it" });
    (t.pipeline as unknown as { log(text: Text): void }).log(msg("log.review.noIssues"));
    expect(t.logs).toEqual(["nessuno"]);
    const plain = harness();
    (plain.pipeline as unknown as { log(text: Text): void }).log(msg("log.review.noIssues"));
    expect(plain.logs).toEqual(["yok"]);
  });
});
