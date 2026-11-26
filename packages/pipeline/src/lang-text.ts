/** Bölüm dilinin temel kodu ("it-IT" → "it", "TR" → "tr"). */
export const baseLang = (lang: string): string => lang.trim().toLowerCase().split("-")[0]!;

/**
 * Bölüm dilinde yazılan sabit metin (yayın paketi açıklamasındaki kaynak başlıkları gibi): Türkçe ve İtalyanca bölüm
 * kendi dilini, öbür diller İngilizceyi alır.
 */
export function inEpisodeLang(lang: string, texts: { tr: string; en: string; it: string }): string {
  const base = baseLang(lang);
  return base === "tr" ? texts.tr : base === "it" ? texts.it : texts.en;
}
