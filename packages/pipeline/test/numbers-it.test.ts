import { describe, expect, it } from "vitest";
import { ordinalIt, sayAbbreviationIt, sayIntegerIt, sayNumberIt } from "../src/numbers-it.ts";
import { LEXICON, restoreWords, sayPlan } from "../src/pronounce.ts";

/** İtalyanca okunuş: sözlüksüz, yalnız sayı ve kısaltma kuralları. */
const say = (text: string, terms: Record<string, string> = {}) => sayPlan(text, terms, "it").spoken;
const part = (core: string, lead = "", tail = "") => ({ lead, core, tail });

describe("İtalyanca sayılar", () => {
  it("tamsayı: tek sözcük, ünlü düşmesi, vurgu, büyük ölçekler", () => {
    const cases: [string, string][] = [
      ["0", "zero"], ["000", "zero"], ["3", "tre"], ["8", "otto"], ["17", "diciassette"], ["20", "venti"], ["21", "ventuno"],
      ["23", "ventitré"], ["28", "ventotto"], ["99", "novantanove"], ["100", "cento"], ["101", "centouno"], ["103", "centotré"],
      ["108", "centotto"], ["180", "centottanta"], ["200", "duecento"], ["888", "ottocentottantotto"], ["1000", "mille"],
      ["1001", "milleuno"], ["1003", "milletré"], ["1492", "millequattrocentonovantadue"], ["2000", "duemila"],
      ["2024", "duemilaventiquattro"], ["21000", "ventunmila"], ["33000", "trentatremila"], ["101000", "centounmila"],
      ["1000000", "un milione"], ["1000003", "un milione tre"], ["1200000", "un milione duecentomila"],
      ["21000000", "ventun milioni"], ["3000000000", "tre miliardi"], ["1000000000000", "un bilione"],
      ["2000000000000000", "due biliardi"], ["0042", "quarantadue"],
    ];
    for (const [d, w] of cases) expect(sayIntegerIt(d), d).toBe(w);
    expect(sayIntegerIt("1234567890123456789")).toBe("uno due tre quattro cinque sei sette otto nove zero uno due tre quattro cinque sei sette otto nove");
  });

  it("sıra sayısı: 1–10, -esimo, -tre/-sei korunur, -mila → millesimo, dişil", () => {
    const cases: [number, string][] = [
      [1, "primo"], [3, "terzo"], [10, "decimo"], [11, "undicesimo"], [14, "quattordicesimo"], [18, "diciottesimo"],
      [20, "ventesimo"], [21, "ventunesimo"], [23, "ventitreesimo"], [26, "ventiseiesimo"], [100, "centesimo"],
      [1000, "millesimo"], [2000, "duemillesimo"],
    ];
    for (const [n, w] of cases) expect(ordinalIt(n), String(n)).toBe(w);
    expect(ordinalIt(2, true)).toBe("seconda");
    expect(ordinalIt(23, true)).toBe("ventitreesima");
  });

  it("hükümdar, papa, yüzyıl ve görev adları; harf adları ve tanımlık 'I' sayı değildir", () => {
    expect(say("Enrico VIII ebbe sei mogli.")).toBe("Enrico ottavo ebbe sei mogli.");
    expect(say("Elisabetta II regnò; Nicola II abdicò.")).toBe("Elisabetta seconda regnò; Nicola secondo abdicò.");
    expect(say("Papa Giovanni XXIII e Pio IX.")).toBe("Papa Giovanni ventitreesimo e Pio nono.");
    expect(say("Napoleone I fu esiliato.")).toBe("Napoleone primo fu esiliato.");
    expect(say("nel XIX secolo e nel III millennio")).toBe("nel diciannovesimo secolo e nel terzo millennio");
    expect(say("nel XV sec. a Firenze")).toBe("nel quindicesimo secolo a Firenze");
    expect(say("Apollo XI e Rocky II")).toBe("Apollo undici e Rocky due");
    expect(say("Malcolm X e la vitamina C")).toBe("Malcolm X e la vitamina C");
    expect(say("Secondo I Medici")).toBe("Secondo I Medici");
    // Önceki sözcük noktalıysa ya da küçük harfliyse ad değildir; tek Roma rakamı okunmaz.
    expect(say("Fine. V arriva")).toBe("Fine. V arriva");
    expect(say("il V posto")).toBe("il V posto");
  });

  it("sıra işaretleri, derece ve ayın biri", () => {
    expect(say("il 1º posto, la 2ª volta")).toBe("il primo posto, la seconda volta");
    expect(say("il 1° gennaio e il 3° piano")).toBe("il primo gennaio e il terzo piano");
    expect(say("40° all'ombra, 1° in più")).toBe("quaranta gradi all'ombra, uno grado in più");
    expect(say("fuori 20° C e dentro 68° F")).toBe("fuori venti gradi Celsius e dentro sessantotto gradi Fahrenheit");
    expect(say("20°C oggi, 70°F ieri")).toBe("venti gradi Celsius oggi, settanta gradi Fahrenheit ieri");
    expect(say("fa 5°")).toBe("fa cinque gradi");
    expect(say("il 1 maggio e il 2 maggio")).toBe("il primo maggio e il due maggio");
    expect(say("pagina 1, maggio")).toBe("pagina uno, maggio");
  });

  it("yüzde, kat, aralık, kesir, saat, tireli adlar", () => {
    expect(say("crebbe del 75% e del 1,5 %; il %20")).toBe("crebbe del settantacinque per cento e del uno virgola cinque per cento; il venti per cento");
    expect(say("10x più veloce, 1x uguale")).toBe("dieci volte più veloce, uno volta uguale");
    expect(say("la guerra (1939-1945) durò 3–5 anni")).toBe("la guerra (dal millenovecentotrentanove al millenovecentoquarantacinque) durò da tre a cinque anni");
    expect(say("3/4, 1/2, 1/3, 2/3, 3/10, 24/7, 0/5, 1/1, 3/20")).toBe(
      "tre quarti, un mezzo, un terzo, due terzi, tre decimi, ventiquattro su sette, zero su cinque, uno su uno, tre su venti",
    );
    expect(say("alle 14:30, alle 9.05, alle 18:00, ore 25:00")).toBe("alle quattordici e trenta, alle nove e cinque, alle diciotto, ore 25:00");
    expect(say("un chip a 64-bit e GPT-4")).toBe("un chip a sessantaquattro bit e GPT quattro");
  });

  it("para: önde/arkada, bitişik/ayrı, büyüklükle 'di', tekil ve dişil", () => {
    expect(say("costava $10, poi 5€ e £1")).toBe("costava dieci dollari, poi cinque euro e una sterlina");
    expect(say("€ 1 e 21 $")).toBe("un euro e ventun dollari");
    expect(say("$10 milioni e € 1 miliardo")).toBe("dieci milioni di dollari e un miliardo di euro");
    expect(say("₺3 e 2 ¥ ieri")).toBe("tre lire turche e due yen ieri");
    expect(say("¥1,5 miliardi.")).toBe("uno virgola cinque miliardi di yen.");
    // Virgülden sonra büyüklük ayrı cümlenin parçasıdır.
    expect(say("$10, milioni")).toBe("dieci dollari, milioni");
  });

  it("miktar: binlik, ondalık, sürüm, sıfırla başlayan, eksi, yaklaşık", () => {
    expect(say("3.000 persone e 2.500.000,75 euro")).toBe("tremila persone e due milioni cinquecentomila virgola settantacinque euro");
    expect(say("0,05 e 1,00 e 3,14")).toBe("zero virgola zero cinque e uno virgola zero zero e tre virgola quattordici");
    expect(say("Python 3.12 e versione 2.0 e 1.2.3")).toBe("Python tre punto dodici e versione due punto zero e uno punto due punto tre");
    expect(say("circa 1.5 milioni e 2.5 litri")).toBe("circa uno virgola cinque milioni e due virgola cinque litri");
    expect(say("agente 007 a -5 gradi")).toBe("agente zero zero sette a meno cinque gradi");
    expect(say("≈3 e ~500")).toBe("circa tre e circa cinquecento");
  });

  it("sayı olmayan biçimler olduğu gibi kalır", () => {
    for (const t of ["1,2,3%", "1,2,3 %", "$1,2,3", "1,2,3 €", "€ 1,2,3", "1,2,3x", "-1,2,3", "~abc", "parola"]) expect(say(t), t).toBe(t);
  });

  it("kısaltmalar: nokta cümle içinde düşer, sonunda kalır; unvan ve 'n.' her zaman devam eder", () => {
    expect(say("mele, pere ecc. e altro")).toBe("mele, pere eccetera e altro");
    expect(say("mele, pere ecc.")).toBe("mele, pere eccetera.");
    expect(say("nato ca. 1500 a Pisa")).toBe("nato circa millecinquecento a Pisa");
    expect(say("ad es. Roma, per es. Milano, es. Napoli")).toBe("ad esempio Roma, per esempio Milano, per esempio Napoli");
    expect(say("il dott. Rossi e il Prof. Bianchi")).toBe("il dottor Rossi e il professor Bianchi");
    expect(say("la Sig.ra Verdi e la dott.ssa Neri")).toBe("la signora Verdi e la dottoressa Neri");
    // Büyük harfle devam ediliyorsa nokta cümle sonu da olabilir: kalır.
    expect(say("nel 44 a.C. Cesare morì; nel 476 d.C. cadde Roma")).toBe("nel quarantaquattro avanti Cristo. Cesare morì; nel quattrocentosettantasei dopo Cristo cadde Roma");
    expect(say("nel 44 a.C. e oltre")).toBe("nel quarantaquattro avanti Cristo e oltre");
    expect(say("la legge n. 5 e il n. della casa")).toBe("la legge numero cinque e il n. della casa");
    expect(say("ecc senza punto, e a.C")).toBe("ecc senza punto, e a.C");
  });

  it("doğrudan çağrılar: kısaltma ve sayı olmayan sözcük", () => {
    expect(sayAbbreviationIt([part("ciao", "", ".")], 0)).toBeUndefined();
    expect(sayAbbreviationIt([part("n", "", ".")], 0)).toBeUndefined();
    expect(sayNumberIt([part("ciao")], 0)).toBeUndefined();
    expect(sayNumberIt([part("V")], 0)).toBeUndefined();
  });

  it("sözlük ve İtalyanca kesme işareti: tanımlık önek terimden ayrılır, sayılar da okunur", () => {
    const terms = LEXICON.it!;
    expect(say("L'iPhone e dell'IBM, un'API, nell'800 e l'80%.", terms)).toBe("L'aifon e dell'i bi emme, un'a pi i, nell'ottocento e l'ottanta per cento.");
    expect(say("C++ e JavaScript su GitHub", terms)).toBe("ci più più e giavascript su ghit hab");
    expect(say("«Microsoft» e McDonald's", terms)).toBe("«maicrosoft» e McDonald's");
    const plan = sayPlan("L'iPhone costa 5€", terms, "it");
    expect(plan.used).toEqual({ iPhone: "aifon" });
    const words = restoreWords([{ text: "L'aifon", startMs: 0, endMs: 500 }, { text: "costa", startMs: 500, endMs: 900 }, { text: "cinque", startMs: 900, endMs: 1300 }, { text: "euro", startMs: 1300, endMs: 1600 }], plan);
    expect(words.map((w) => [w.text, w.say])).toEqual([["L'iPhone", "L'aifon"], ["costa", undefined], ["5€", "cinque euro"]]);
  });

  it("öbür dillerde kesme işareti ek ayırır, İtalyanca kurallar çalışmaz", () => {
    expect(sayPlan("l'iPhone 5€", LEXICON.it!, "en").spoken).toBe("l'iPhone 5€");
  });
});
