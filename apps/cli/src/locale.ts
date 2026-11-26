import { formatText, isMessageLocale, type MessageLocale, type Text } from "@ys/core";

/**
 * CLI'nin dili: YS_LOCALE ortam değişkeni (tr, en, it); yoksa ya da tanınmıyorsa Türkçe (önceki çıktı birebir korunur).
 * Ortam her çağrıda okunur: Stüdyo'nun başlattığı iş de başlatan kabuğun dilinde yazar.
 */
export const cliLocale = (env: NodeJS.ProcessEnv = process.env): MessageLocale => (isMessageLocale(env.YS_LOCALE) ? env.YS_LOCALE : "tr");

/** Metin (düz ya da çevrilebilir mesaj) CLI'nin dilinde. */
export const say = (text: Text, env: NodeJS.ProcessEnv = process.env): string => formatText(cliLocale(env), text);
