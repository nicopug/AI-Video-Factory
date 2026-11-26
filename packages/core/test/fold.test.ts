import { describe, expect, it } from "vitest";
import { foldCase, namesMatch, searchKey } from "../src/index.ts";

describe("dilden bağımsız harf katlama", () => {
  it("Türkçe kural korunur, noktasız ı katlanır: İtalyanca ve İngilizce 'I' eşleşir", () => {
    expect(foldCase("İstanbul")).toBe("istanbul");
    expect(foldCase("Italia")).toBe("italia");
    expect(foldCase("ITALIA")).toBe(foldCase("italia"));
    expect(foldCase("Città")).toBe("città");
  });

  it("arama anahtarı aksanları da düşürür", () => {
    expect(searchKey("Città di Çanakkale")).toBe("citta di canakkale");
    expect(searchKey("Storia d'Italia").includes(searchKey("italia"))).toBe(true);
    expect(searchKey("PERCHÉ")).toBe("perche");
  });

  it("ad eşleşmesi İtalyanca büyük I ile de çalışır", () => {
    expect(namesMatch("Italo Calvino", "italo calvino")).toBe(true);
    expect(namesMatch("Ida", "IDA")).toBe(true);
    expect(namesMatch("Babbage", "Charles Babbage")).toBe(true);
    expect(namesMatch("Al", "Al Capone")).toBe(false);
  });
});
