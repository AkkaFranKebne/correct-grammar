import { describe, expect, it } from "vitest";
import { errorName, escapeHtml, readEmail, readName } from "@/lib/input";

describe("readEmail", () => {
  it("trims and lower-cases a valid address", () => {
    expect(readEmail("  Anna.Berg@Example.com ")).toBe("anna.berg@example.com");
  });

  it("refuses anything that isn't a string", () => {
    for (const value of [undefined, null, 42, ["a@b.se"], { email: "a@b.se" }]) {
      expect(readEmail(value)).toBeNull();
    }
  });

  it("refuses addresses without one @ and a dot after it", () => {
    for (const value of ["", "anna", "anna@", "@example.com", "anna@example", "a@b@c.se"]) {
      expect(readEmail(value)).toBeNull();
    }
  });

  it("refuses characters a mailer reads as a second recipient or as HTML", () => {
    for (const value of ["a@b.se,c@d.se", "a@b.se;c@d.se", "<a@b.se>", 'a"@b.se', "a b@c.se"]) {
      expect(readEmail(value)).toBeNull();
    }
  });

  it("refuses a line break inside, which could add email headers", () => {
    expect(readEmail("a@b.se\nBcc: c@d.se")).toBeNull();
  });

  it("accepts 254 characters and refuses 255", () => {
    const at254 = `${"a".repeat(64)}@${"b".repeat(185)}.com`;
    expect(at254).toHaveLength(254);
    expect(readEmail(at254)).toBe(at254);
    expect(readEmail(`a${at254}`)).toBeNull();
  });
});

describe("readName", () => {
  it("trims a name", () => {
    expect(readName("  Anna Berg ")).toBe("Anna Berg");
  });

  it("keeps letters from any language", () => {
    expect(readName("Zoë Łukasiewicz-Ågren")).toBe("Zoë Łukasiewicz-Ågren");
  });

  it("refuses empty, blank and non-string values", () => {
    for (const value of ["", "   ", undefined, null, 7]) {
      expect(readName(value)).toBeNull();
    }
  });

  it("refuses line breaks and other control characters", () => {
    for (const value of ["Anna\nBerg", "Anna\rBerg", "Anna\tBerg", "Anna\u0000"]) {
      expect(readName(value)).toBeNull();
    }
  });

  it("accepts 100 characters and refuses 101", () => {
    expect(readName("a".repeat(100))).toHaveLength(100);
    expect(readName("a".repeat(101))).toBeNull();
  });
});

describe("escapeHtml", () => {
  it("turns tags into text", () => {
    expect(escapeHtml('<a href="x">hi</a>')).toBe("&lt;a href=&quot;x&quot;&gt;hi&lt;/a&gt;");
  });

  it("escapes & first, so existing entities aren't decoded", () => {
    expect(escapeHtml("&lt;")).toBe("&amp;lt;");
  });

  it("escapes single quotes", () => {
    expect(escapeHtml("Anna's")).toBe("Anna&#039;s");
  });

  it("leaves plain text alone", () => {
    expect(escapeHtml("Hej Anna, tack!")).toBe("Hej Anna, tack!");
  });
});

describe("errorName", () => {
  it("gives the error's type, never its message", () => {
    const error = new TypeError("secret value anna@example.com");
    expect(errorName(error)).toBe("TypeError");
  });

  it("names what was thrown when it isn't an Error", () => {
    expect(errorName("oops")).toBe("string");
    expect(errorName(undefined)).toBe("undefined");
  });
});
