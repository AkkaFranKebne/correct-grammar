import { describe, expect, it } from "vitest";
import { isTimeZone } from "@/lib/timezone";

describe("isTimeZone", () => {
  it("accepts real IANA time zones", () => {
    for (const zone of ["UTC", "Europe/Stockholm", "America/New_York", "Asia/Kolkata"]) {
      expect(isTimeZone(zone)).toBe(true);
    }
  });

  it("refuses zones that don't exist", () => {
    for (const zone of ["Mars/Base", "Europe/Atlantis", "", "not a zone"]) {
      expect(isTimeZone(zone)).toBe(false);
    }
  });

  it("refuses anything that isn't a string", () => {
    for (const value of [undefined, null, 1, ["UTC"], { zone: "UTC" }]) {
      expect(isTimeZone(value)).toBe(false);
    }
  });

  it("refuses very long values before asking Intl", () => {
    expect(isTimeZone("Europe/" + "x".repeat(100))).toBe(false);
  });
});
