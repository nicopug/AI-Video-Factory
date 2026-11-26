/**
 * Dilden bağımsız büyük/küçük harf katlama (karşılaştırma için). Türkçe küçük harf kuralı "I"yı "ı" yapar: tek başına
 * kullanıldığında İtalyanca (ve İngilizce) adlarda "Italia" "ıtalia" oluyor, "italia" yazan kullanıcının seri adı ya da
 * araması eşleşmiyordu. Türkçe kural korunur ("İstanbul" → "istanbul"), ardından noktasız ı noktalı i'ye katlanır.
 */
export const foldCase = (text: string): string => text.toLocaleLowerCase("tr").replaceAll("ı", "i");

/**
 * Arama anahtarı: harf katlamasına ek olarak aksanlar düşer ("città" ↔ "citta", "Çay" ↔ "cay"), kullanıcı klavyesinde
 * olmayan işareti yazmadan bulabilsin.
 */
export const searchKey = (text: string): string => foldCase(text).normalize("NFD").replace(/\p{M}/gu, "");
