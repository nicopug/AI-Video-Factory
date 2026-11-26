import { romanValue, type Part } from "./numbers.ts";

/**
 * İtalyanca anlatımda sayıların okunuşu (numbers.ts'nin İtalyanca karşılığı). Senaryo sayıları İtalyan yazım kuralıyla
 * rakamla yazar ("1492", "1,5 milioni", "3.000", "75%", "Enrico VIII", "XIX secolo", "44 a.C."); altyazı rakamı
 * gösterir, TTS'e giden metinde kod onları kesin kurallarla okur. Rakamda harf olmadığı için ağız şekilleri (vizemler
 * okunuşun harflerinden çıkar) rakamda kapalı kalıyordu; ses motoru da Roma rakamını harf harf ("Enrico vu i i i"),
 * "1.5"i "uno punto cinque", "1939-1945"i "meno" diye okuyabiliyordu. Ad içindeki farklı okunan numara telaffuz
 * ajanından gelir: sözlük önce gelir.
 */

const UNITS = [
  "zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove",
  "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove",
];
const TENS = ["", "", "venti", "trenta", "quaranta", "cinquanta", "sessanta", "settanta", "ottanta", "novanta"];
/** Milyon ve üstü: tekil, çoğul (uzun ölçek: miliardo 10⁹, bilione 10¹², biliardo 10¹⁵). */
const SCALES: [string, string][] = [["milione", "milioni"], ["miliardo", "miliardi"], ["bilione", "bilioni"], ["biliardo", "biliardi"]];
const ORDINALS = ["", "primo", "secondo", "terzo", "quarto", "quinto", "sesto", "settimo", "ottavo", "nono", "decimo"];
const CURRENCY: Record<string, [string, string, "m" | "f"]> = {
  $: ["dollaro", "dollari", "m"],
  "€": ["euro", "euro", "m"],
  "£": ["sterlina", "sterline", "f"],
  "¥": ["yen", "yen", "m"],
  "₺": ["lira turca", "lire turche", "f"],
};
const MAGNITUDE = /^(milion[ei]|miliard[oi]|bilion[ei]|biliard[oi])$/u;
const MONTHS = new Set(["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"]);
/** "N°"dan sonra gelince sıra sayısı olan sözcükler ("1° posto"); öbür durumda ° derecedir ("40° all'ombra"). */
const ORDINAL_NOUNS = new Set(["posto", "piano", "secolo", "anno", "classificato", "classificata", "premio", "livello", "capitolo", "turno", "giorno", "volume", "atto", "grado", "round", "millennio", "edizione", "congresso"]);
/** Roma rakamından önce gelince numara düz sayı okunur ("Apollo XI" → "Apollo undici"): görev, film, cilt adları. */
const CARDINAL_BEFORE = new Set(["apollo", "gemini", "soyuz", "saturn", "voyager", "pioneer", "rocky", "episodio", "fase", "tomo", "volume", "vol"]);
/** Ardından gelen tek harf bir addır, Roma rakamı değil ("Malcolm X", "Generazione X", "vitamina C"). */
const LETTER_NAME_BEFORE = new Set(["malcolm", "generazione", "fattore", "progetto", "modello", "vitamina", "serie", "classe", "tipo", "gruppo", "lettera", "punto", "zona", "piano", "raggi", "ora"]);
/** -a ile biten erkek adları: hükümdar sıra sayısı eril kalır ("Nicola II" → secondo). */
const MASCULINE_A = new Set(["luca", "andrea", "nicola", "mattia", "elia", "enea", "battista", "tobia", "gioia", "papa", "geremia", "isaia", "zaccaria", "giona", "osea", "abdia", "michea", "sofonia", "costa"]);

/** Son sözcük -tre ile bitiyorsa vurgulu yazılır ("ventitré", "centotré"; yalnız "tre" vurgusuz). */
const accent = (word: string) => (word.length > 3 && word.endsWith("tre") ? `${word.slice(0, -3)}tré` : word);

function under100(n: number): string {
  if (n < 20) return UNITS[n]!;
  const tens = TENS[Math.floor(n / 10)]!;
  const o = n % 10;
  if (o === 0) return tens;
  // Uno ve otto önünde onluğun son ünlüsü düşer: ventuno, trentotto.
  return (o === 1 || o === 8 ? tens.slice(0, -1) : tens) + UNITS[o]!;
}

function under1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const head = h === 0 ? "" : h === 1 ? "cento" : `${UNITS[h]}cento`;
  if (r === 0) return head;
  const rest = under100(r);
  // "cento" + otto/ottanta: o düşer (centotto, duecentottanta); "centouno" kalır.
  return head && rest.startsWith("ott") ? head.slice(0, -1) + rest : head + rest;
}

/** Sayının sonundaki "uno" bir adın önünde "un" olur ("ventunmila", "un milione", "ventun milioni"). */
const beforeNoun = (words: string) => (words.endsWith("uno") ? words.slice(0, -1) : words);

/**
 * Rakam dizisinin okunuşu: milyona kadar tek sözcük ("1492" → "millequattrocentonovantadue", "2024" → "duemilaventiquattro"),
 * milyon ve üstü ayrı sözcük ("un milione duecentomila"). Çok uzun dizi rakam rakam okunur.
 */
export function sayIntegerIt(digits: string): string {
  const d = digits.replace(/^0+(?=\d)/, "");
  if (d.length > 18) return [...d].map((c) => UNITS[Number(c)]).join(" ");
  if (/^0+$/.test(d)) return "zero";
  const groups: number[] = [];
  for (let end = d.length; end > 0; end -= 3) groups.unshift(Number(d.slice(Math.max(0, end - 3), end)));
  const words: string[] = [];
  let low = "";
  groups.forEach((g, i) => {
    const power = groups.length - 1 - i;
    if (power >= 2) {
      if (g === 0) return;
      const [one, many] = SCALES[power - 2]!;
      words.push(g === 1 ? `un ${one}` : `${beforeNoun(under1000(g))} ${many}`);
    } else if (power === 1) {
      if (g) low += g === 1 ? "mille" : `${beforeNoun(under1000(g))}mila`;
    } else low += under1000(g);
  });
  // Vurgu yalnız bileşik son sözcükte: "un milione tre" değil "duemilatré".
  if (low) words.push(accent(low));
  return words.join(" ");
}

/**
 * Sıra sayısı: 1–10 kendi sözcüğü (primo, secondo…), sonrası sayı + "-esimo" ("undicesimo", "ventitreesimo",
 * "ventiseiesimo", "duemillesimo"). Dişil -a ile biter ("Elisabetta seconda").
 */
export function ordinalIt(n: number, feminine = false): string {
  let word: string;
  if (n <= 10) word = ORDINALS[n]!;
  else {
    const plain = sayIntegerIt(String(n)).replace(/tré$/, "tre");
    if (plain.endsWith("tre") || plain.endsWith("sei")) word = `${plain}esimo`;
    else if (plain.endsWith("mila")) word = `${plain.slice(0, -4)}millesimo`;
    else word = `${plain.slice(0, -1)}esimo`;
  }
  return feminine ? `${word.slice(0, -1)}a` : word;
}

/** Ondalık: "1,5" → "uno virgola cinque", "3,14" → "tre virgola quattordici", "0,05" → "zero virgola zero cinque". */
function sayDecimal(int: string, frac: string): string {
  const zeros = /^0*/.exec(frac)![0];
  const rest = frac.slice(zeros.length);
  return [sayIntegerIt(int), "virgola", ...[...zeros].map(() => "zero"), ...(rest ? [sayIntegerIt(rest)] : [])].join(" ");
}

/**
 * Tek bir miktar: tamsayı, İtalyan binlik noktası ve ondalık virgülü, İngilizce ondalık noktası ya da sürüm numarası
 * (bir addan sonra ya da birden çok noktalı: "Python 3.12" → "tre punto dodici"), eksi. Sıfırla başlayan dizi rakam
 * rakam okunur ("007").
 */
function sayAmount(core: string, prev = "", scaled = false): string | undefined {
  if (/^-\d/.test(core)) {
    const rest = sayAmount(core.slice(1), prev, scaled);
    return rest && `meno ${rest}`;
  }
  let m: RegExpExecArray | null;
  if ((m = /^(\d{1,3}(?:\.\d{3})+)(?:,(\d+))?$/.exec(core))) {
    const int = m[1]!.replaceAll(".", "");
    return m[2] ? sayDecimal(int, m[2]) : sayIntegerIt(int);
  }
  if ((m = /^(\d+),(\d+)$/.exec(core))) return sayDecimal(m[1]!, m[2]!);
  if (/^\d+(?:\.\d+)+$/.test(core)) {
    const parts = core.split(".");
    // Ardından "milioni" gibi büyüklük geliyorsa ondalıktır ("1.5 milioni"), addan sonra gelmiş olsa da.
    const version = parts.length > 2 || (!scaled && /^(\p{Lu}|versione|release)/u.test(prev));
    return version ? parts.map(sayIntegerIt).join(" punto ") : sayDecimal(parts[0]!, parts[1]!);
  }
  if (/^0\d+$/.test(core)) return [...core].map((c) => UNITS[Number(c)]).join(" ");
  if (/^\d+$/.test(core)) return sayIntegerIt(core);
  return undefined;
}

const AMOUNT = String.raw`-?\d[\d.,]*`;
const asNumber = (raw: string) => Number(raw.replaceAll(".", "").replace(",", "."));

/** Para: "un dollaro", "dieci dollari", "una sterlina"; büyüklükten sonra "di" ile ("dieci milioni di dollari"). */
function money(amount: string, raw: string, symbol: string, scale?: string): string {
  const [one, many, gender] = CURRENCY[symbol]!;
  if (scale) return `${amount === "uno" ? "un" : amount} ${scale} di ${many}`;
  if (asNumber(raw) === 1) return `${gender === "f" ? "una" : "un"} ${one}`;
  return `${beforeNoun(amount)} ${many}`;
}

/** Kesir: "3/4" → "tre quarti", "1/2" → "un mezzo", "1/3" → "un terzo"; paydası 10'dan büyük ya da bileşik değilse "su". */
function fraction(num: number, den: number): string {
  if (num >= den || den > 10 || den < 2 || num < 1) return `${sayIntegerIt(String(num))} su ${sayIntegerIt(String(den))}`;
  const name = den === 2 ? "mezzo" : ORDINALS[den]!;
  return num === 1 ? `un ${name}` : `${sayIntegerIt(String(num))} ${name.slice(0, -1)}i`;
}

/** Hükümdar/papa sıra sayısının cinsi: -a ile biten (erkek adı listesinde olmayan) önceki ad dişildir ("Elisabetta II"). */
const feminineName = (prev: string) => /a$/u.test(prev) && !MASCULINE_A.has(prev.toLocaleLowerCase("it"));

/** Yazıdaki kısaltmalar ve sesli okunuşları; unvanlardan sonra hep bir ad gelir. */
const ABBREVIATIONS: Record<string, string> = {
  ecc: "eccetera", ca: "circa", sec: "secolo", secc: "secoli", pag: "pagina", pagg: "pagine", vol: "volume", voll: "volumi",
  cap: "capitolo", cfr: "confronta", dott: "dottor", dr: "dottor", prof: "professor", ing: "ingegner", avv: "avvocato",
  sig: "signor", sigg: "signori", Dott: "dottor", Dr: "dottor", Prof: "professor", Ing: "ingegner", Avv: "avvocato", Sig: "signor",
};
/** Noktası kelimenin içinde kalan kısaltmalar ("sig.ra"): sondaki nokta beklenmez. */
const INNER: Record<string, string> = { "sig.ra": "signora", "Sig.ra": "signora", "sig.na": "signorina", "Sig.na": "signorina", "dott.ssa": "dottoressa", "Dott.ssa": "dottoressa", "prof.ssa": "professoressa", "Prof.ssa": "professoressa" };
/** Ardından hep bir şey gelen kısaltmalar: unvanlar (bir ad), "es."/"cfr." (örnek), "n." (numara). */
const GOES_ON = new Set(["dott", "dr", "prof", "ing", "avv", "sig", "sigg", "Dott", "Dr", "Prof", "Ing", "Avv", "Sig", "es", "cfr", "n"]);

/**
 * Noktalı kısaltmanın açılımı ("ecc." → "eccetera", "es." → "per esempio", "ad es." → "ad esempio", "a.C." → "avanti
 * Cristo"). Nokta kısaltmanındır: ardından küçük harf ya da rakamla devam ediliyorsa ya da ardından hep bir şey gelen
 * kısaltmaysa (unvan, "es.", "n.") düşer (TTS cümle sonu sanıp duruyordu); cümle sonundaysa kalır.
 */
export function sayAbbreviationIt(parts: readonly Part[], i: number): { take: number; spoken: string } | undefined {
  const { lead, core, tail } = parts[i]!;
  if (Object.hasOwn(INNER, core)) return { take: 1, spoken: `${lead}${INNER[core]}${tail}` };
  const era = /^(a|d)\.C$/i.exec(core);
  const prev = parts[i - 1]?.core.toLocaleLowerCase("it") ?? "";
  const said = era
    ? era[1]!.toLowerCase() === "a" ? "avanti Cristo" : "dopo Cristo"
    : core === "es" ? (prev === "ad" || prev === "per" ? "esempio" : "per esempio")
    : Object.hasOwn(ABBREVIATIONS, core) ? ABBREVIATIONS[core]
    : core === "n" && /^\d/.test(parts[i + 1]?.core ?? "") ? "numero"
    : undefined;
  if (!said || !tail.startsWith(".")) return undefined;
  const next = parts[i + 1];
  // Küçük harf ya da rakamla devam ediliyorsa cümle sürüyor ("ca. 1500", "ecc. e").
  const goesOn = next !== undefined && (GOES_ON.has(core) || /^[\p{Ll}\d]/u.test(next.lead + next.core));
  return { take: 1, spoken: `${lead}${said}${goesOn ? tail.slice(1) : tail}` };
}

/**
 * parts[i]'den başlayan sayı ifadesinin İtalyanca okunuşu ve kaç sözcük tuttuğu; sayı değilse yok. Biçimler: hükümdar
 * ve papa sıra sayısı (büyük harfli addan sonra Roma rakamı: "Enrico VIII" → "ottavo", "Elisabetta II" → "seconda";
 * görev/film adlarından sonra düz sayı: "Apollo XI" → "undici"), yüzyıl ("XIX secolo" → "diciannovesimo secolo"),
 * sıra işaretleri ("1º", "2ª", "1° posto", "1° gennaio"), derece ("40°", "20°C"), ayın biri ("1 maggio" → "primo"),
 * yüzde ("75%", "75 %"), para birimi (önde ya da arkada, bitişik ya da ayrı; ardından "milioni" gelirse "di"),
 * kat ("10x" → "volte"), aralık ("1939-1945" → "dal … al …"), kesir ("3/4" → "tre quarti"), saat ("14:30" →
 * "quattordici e trenta"), "64-bit", "GPT-2" ve tek miktar.
 */
export function sayNumberIt(parts: readonly Part[], i: number): { take: number; spoken: string } | undefined {
  const { lead, core, tail } = parts[i]!;
  const next = parts[i + 1];
  const prevPart = parts[i - 1];
  const prev = prevPart?.core ?? "";
  const one = (spoken: string, rest = tail) => ({ take: 1, spoken: `${lead}${spoken}${rest}` });
  const two = (spoken: string) => ({ take: 2, spoken: `${lead}${spoken}${next!.tail}` });
  const nextWord = next?.core.toLocaleLowerCase("it") ?? "";
  let m: RegExpExecArray | null;

  // Bitişik yaklaşık işareti: "≈3", "~500".
  if ((m = /^[≈~](\S+)$/u.exec(core))) {
    const inner = sayNumberIt([...parts.slice(0, i), { lead: "", core: m[1]!, tail }, ...parts.slice(i + 1)], i);
    return inner && { take: inner.take, spoken: `${lead}circa ${inner.spoken}` };
  }

  // Roma rakamı: yüzyıl/binyıl ("XIX secolo", "III millennio") ya da büyük harfli addan sonra hükümdar sıra sayısı.
  const roman = core.length === 1 && LETTER_NAME_BEFORE.has(prev.toLocaleLowerCase("it")) ? undefined : romanValue(core);
  if (roman !== undefined) {
    if (/^(secol[oi]|sec|secc|millenni[oi])$/u.test(nextWord)) return one(ordinalIt(roman));
    const named = prevPart !== undefined && prevPart.tail === "" && /^\p{Lu}\p{Ll}/u.test(prev);
    // "I" İtalyancada çoğul tanımlıktır ("I Medici"): ardından büyük harfli sözcük gelirse sayı sayılmaz.
    const article = core === "I" && next !== undefined && /^\p{Lu}/u.test(next.lead + next.core);
    if (named && !article) {
      if (CARDINAL_BEFORE.has(prev.toLocaleLowerCase("it"))) return one(sayIntegerIt(String(roman)));
      return one(ordinalIt(roman, feminineName(prev)));
    }
  }

  // Sıra işaretleri: º eril, ª dişil; ° derece de olabilir.
  if ((m = /^(\d+)([ºª])$/.exec(core))) return one(ordinalIt(Number(m[1]), m[2] === "ª"));
  if ((m = /^(\d+)°$/.exec(core))) {
    if (next && /^[CF]$/.test(next.core)) return two(`${sayIntegerIt(m[1]!)} gradi ${next.core === "C" ? "Celsius" : "Fahrenheit"}`);
    if (next && (MONTHS.has(nextWord) || ORDINAL_NOUNS.has(nextWord))) return one(ordinalIt(Number(m[1])));
    return one(`${sayIntegerIt(m[1]!)} ${m[1] === "1" ? "grado" : "gradi"}`);
  }
  if ((m = /^(\d+)°([CF])$/.exec(core))) return one(`${sayIntegerIt(m[1]!)} gradi ${m[2] === "C" ? "Celsius" : "Fahrenheit"}`);
  // Ayın biri sıra sayısıyla söylenir ("il 1 maggio" → "il primo maggio"); öbür günler düz sayı.
  if (core === "1" && !tail && MONTHS.has(nextWord)) return one("primo");

  if ((m = new RegExp(`^(${AMOUNT})%$`).exec(core) ?? new RegExp(`^%(${AMOUNT})$`).exec(core))) {
    const amount = sayAmount(m[1]!);
    if (amount) return one(`${amount} per cento`);
  }
  if (next?.core === "%" && !tail) {
    const amount = sayAmount(core);
    if (amount) return two(`${amount} per cento`);
  }

  // Para birimi: bitişik ("$10", "10€") ya da ayrı ("10 €", "€ 10"); ardından büyüklük gelirse "di" ile.
  const scaled = (amount: string, raw: string, symbol: string, take: number) => {
    const after = parts[i + take];
    const scale = after && !parts[i + take - 1]!.tail && MAGNITUDE.exec(after.core.toLocaleLowerCase("it"));
    if (scale) return { take: take + 1, spoken: `${lead}${money(amount, raw, symbol, scale[1])}${after.tail}` };
    return { take, spoken: `${lead}${money(amount, raw, symbol)}${parts[i + take - 1]!.tail}` };
  };
  if ((m = new RegExp(`^([$€£₺¥])(${AMOUNT})$`).exec(core) ?? new RegExp(`^(${AMOUNT})([$€£₺¥])$`).exec(core))) {
    const [symbol, raw] = /\d/.test(m[1]!) ? [m[2]!, m[1]!] : [m[1]!, m[2]!];
    const amount = sayAmount(raw);
    if (amount) return scaled(amount, raw, symbol, 1);
  }
  if (next && !tail && /^[$€£₺¥]$/.test(next.core) && new RegExp(`^${AMOUNT}$`).test(core)) {
    const amount = sayAmount(core);
    if (amount) return scaled(amount, core, next.core, 2);
  }
  if (/^[$€£₺¥]$/.test(core) && !tail && next && new RegExp(`^${AMOUNT}$`).test(next.core)) {
    const amount = sayAmount(next.core);
    if (amount) return scaled(amount, next.core, core, 2);
  }

  if ((m = new RegExp(`^(${AMOUNT})[x×]$`).exec(core))) {
    const amount = sayAmount(m[1]!);
    if (amount) return one(`${amount} ${amount === "uno" ? "volta" : "volte"}`);
  }
  if ((m = /^(\d+)[-–—](\d+)$/.exec(core))) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    const years = a >= 1000 && a <= 2200 && b >= 1000 && b <= 2200;
    return one(years ? `dal ${sayIntegerIt(m[1]!)} al ${sayIntegerIt(m[2]!)}` : `da ${sayIntegerIt(m[1]!)} a ${sayIntegerIt(m[2]!)}`);
  }
  if ((m = /^(\d+)\/(\d+)$/.exec(core))) return one(fraction(Number(m[1]), Number(m[2])));
  if ((m = /^(\d{1,2})[:.](\d{2})$/.exec(core)) && Number(m[1]) < 24 && Number(m[2]) < 60 && (core.includes(":") || /^(ore|alle|dalle|delle|le|verso|entro)$/.test(prev.toLocaleLowerCase("it")))) {
    return one(m[2] === "00" ? sayIntegerIt(m[1]!) : `${sayIntegerIt(m[1]!)} e ${sayIntegerIt(m[2]!)}`);
  }
  if ((m = /^(\d+)-(\p{L}+)$/u.exec(core))) return one(`${sayIntegerIt(m[1]!)} ${m[2]}`);
  if ((m = /^(\p{L}+)-(\d+)$/u.exec(core))) return one(`${m[1]} ${sayIntegerIt(m[2]!)}`);
  const amount = sayAmount(core, prev, Boolean(next && MAGNITUDE.test(nextWord)));
  return amount === undefined ? undefined : one(amount);
}
