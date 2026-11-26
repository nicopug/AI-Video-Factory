/**
 * Bölüm dilleri (anlatım, altyazı ve ekran yazıları): yeni bölüm formlarının dil listesi. Kod, LanguageCode biçimindedir
 * (core/schemas.ts); ad her dilin kendi yazımıyla gösterilir, arayüz dili ne olursa olsun tanınsın.
 */
export const EPISODE_LANGS = ["tr", "en", "it", "es", "pt-BR", "de", "fr", "ar", "hi", "ja", "id"] as const;

const NAMES: Record<(typeof EPISODE_LANGS)[number], string> = {
  tr: "Türkçe",
  en: "English",
  it: "Italiano",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  de: "Deutsch",
  fr: "Français",
  ar: "العربية",
  hi: "हिन्दी",
  ja: "日本語",
  id: "Bahasa Indonesia",
};

/** Seçenek etiketi: "Italiano (it)". */
export const languageLabel = (code: (typeof EPISODE_LANGS)[number]): string => `${NAMES[code]} (${code})`;

/**
 * Formun varsayılan bölüm dili: İtalyanca arayüzde İtalyanca (Türkçe ve İngilizce arayüzde önceki gibi Türkçe; kanalın
 * varsayılan anlatım dili).
 */
export const defaultEpisodeLang = (locale: string): string => (locale === "it" ? "it" : "tr");
