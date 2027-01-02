import { describe, expect, it } from "vitest";
import { baseLanguage, languageName } from "@/lib/languages";

describe("languageName", () => {
  it("names the languages cg. promises, with the English spelling", () => {
    expect(languageName("en-GB")).toBe("English (UK)");
    expect(languageName("en-US")).toBe("English (US)");
    expect(languageName("en")).toBe("English");
    expect(languageName("sv")).toBe("Swedish");
    expect(languageName("pl")).toBe("Polish");
  });

  it("names any other language in English", () => {
    expect(languageName("de")).toBe("German");
    expect(languageName("pt-BR")).toBe("Brazilian Portuguese");
  });

  it("gives the code back when it isn't a language code", () => {
    expect(languageName("not a code")).toBe("not a code");
  });
});

describe("baseLanguage", () => {
  it("drops the region", () => {
    expect(baseLanguage("en-GB")).toBe("en");
    expect(baseLanguage("pt-BR")).toBe("pt");
  });

  it("keeps a code with no region, in lower case", () => {
    expect(baseLanguage("sv")).toBe("sv");
    expect(baseLanguage("SV")).toBe("sv");
  });
});
