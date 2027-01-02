import { describe, expect, it } from "vitest";
import { historyHref, readHistoryParams } from "@/lib/history-params";

describe("readHistoryParams", () => {
  it("reads a normal URL", () => {
    expect(readHistoryParams({ lang: "sv", q: "report", page: "2" })).toEqual({ language: "sv", query: "report", page: 2 });
  });

  it("gives page 1 and no filters for an empty URL", () => {
    expect(readHistoryParams({})).toEqual({ page: 1 });
  });

  it("ignores a language that isn't 2 or 3 letters", () => {
    for (const lang of ["<script>", "en-GB", "e", "engl", "EN", ""]) {
      expect(readHistoryParams({ lang }).language).toBeUndefined();
    }
  });

  it("ignores a repeated param: ?lang=sv&lang=pl", () => {
    expect(readHistoryParams({ lang: ["sv", "pl"] })).toEqual({ page: 1 });
  });

  it("trims the search, and treats a blank one as none", () => {
    expect(readHistoryParams({ q: "  report  " }).query).toBe("report");
    expect(readHistoryParams({ q: "   " }).query).toBeUndefined();
  });

  it("accepts a 100-character search and ignores a longer one", () => {
    expect(readHistoryParams({ q: "x".repeat(100) }).query).toHaveLength(100);
    expect(readHistoryParams({ q: "x".repeat(101) }).query).toBeUndefined();
  });

  it("makes anything but a whole page number from 1 to 10,000 page 1", () => {
    for (const page of ["0", "-2", "2.5", "abc", "1e300", "10001", " 2", ""]) {
      expect(readHistoryParams({ page }).page).toBe(1);
    }
    expect(readHistoryParams({ page: "10000" }).page).toBe(10_000);
  });

  it("keeps the good params when one is bad", () => {
    expect(readHistoryParams({ lang: "sv", page: "abc" })).toEqual({ language: "sv", page: 1 });
  });
});

describe("historyHref", () => {
  it("builds the URL from the filters", () => {
    expect(historyHref({ language: "sv", query: "a b", page: 2 })).toBe("/history?lang=sv&q=a+b&page=2");
  });

  it("leaves out page 1 and empty values", () => {
    expect(historyHref({ page: 1 })).toBe("/history");
    expect(historyHref({ language: undefined, query: "" })).toBe("/history");
  });

  it("encodes the search, so it can't add params of its own", () => {
    expect(historyHref({ query: "a&page=9" })).toBe("/history?q=a%26page%3D9");
  });

  it("round-trips through readHistoryParams", () => {
    const filters = { language: "pl", query: "w ogóle", page: 3 };
    const search = new URL(historyHref(filters), "http://localhost").searchParams;
    expect(readHistoryParams(Object.fromEntries(search))).toEqual(filters);
  });
});
