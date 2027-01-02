import { describe, expect, it } from "vitest";
import { dayKey, groupByDay, longDay, time, weekday } from "@/lib/dates";

const at = (iso: string) => new Date(iso);
const check = (iso: string) => ({ createdAt: at(iso) });
/** [key, heading, number of items] for each group: short to compare. */
const summary = (items: { createdAt: Date }[], timeZone: string, now: string) =>
  groupByDay(items, timeZone, at(now)).map((group) => [group.key, group.heading, group.items.length]);

describe("dayKey", () => {
  it("gives the calendar day in the user's zone", () => {
    const lateEvening = at("2026-12-30T23:30:00Z");
    expect(dayKey(lateEvening, "UTC")).toBe("2026-12-30");
    expect(dayKey(lateEvening, "Europe/Stockholm")).toBe("2026-12-31"); // 00:30 there
    expect(dayKey(lateEvening, "America/New_York")).toBe("2026-12-30"); // 18:30 there
  });

  it("pads months and days, so keys sort as text", () => {
    expect(dayKey(at("2026-03-05T12:00:00Z"), "UTC")).toBe("2026-03-05");
    expect("2026-03-05" < "2026-12-30").toBe(true);
  });
});

describe("longDay, time and weekday", () => {
  const now = at("2026-12-30T12:00:00Z");

  it("leaves out the year for this year, and shows it for others", () => {
    expect(longDay(at("2026-12-21T10:00:00Z"), "UTC", now)).toBe("Monday 21 December");
    expect(longDay(at("2025-12-21T10:00:00Z"), "UTC", now)).toBe("Sunday 21 December 2025");
  });

  it("uses the user's zone for the time and the weekday", () => {
    const date = at("2026-12-21T23:30:00Z"); // Tuesday 00:30 in Stockholm
    expect(time(date, "UTC")).toBe("23:30");
    expect(time(date, "Europe/Stockholm")).toBe("00:30");
    expect(weekday(date, "UTC")).toBe("Mon");
    expect(weekday(date, "Europe/Stockholm")).toBe("Tue");
  });
});

describe("groupByDay", () => {
  it("groups by day, newest first, with Today and Yesterday", () => {
    const items = [
      check("2026-12-30T08:00:00Z"),
      check("2026-12-30T07:00:00Z"),
      check("2026-12-29T15:00:00Z"),
      check("2026-12-21T10:00:00Z"),
    ];
    expect(summary(items, "Europe/Stockholm", "2026-12-30T12:00:00Z")).toEqual([
      ["2026-12-30", "Today", 2],
      ["2026-12-29", "Yesterday", 1],
      ["2026-12-21", "Monday 21 December", 1],
    ]);
  });

  it("uses the user's today, not the server's: 00:30 in Stockholm is 23:30 in UTC", () => {
    const items = [check("2026-12-30T23:10:00Z"), check("2026-12-30T12:00:00Z")];
    expect(summary(items, "Europe/Stockholm", "2026-12-30T23:30:00Z")).toEqual([
      ["2026-12-31", "Today", 1],
      ["2026-12-30", "Yesterday", 1],
    ]);
  });

  it("finds yesterday across a new year", () => {
    const items = [check("2027-01-01T09:00:00Z"), check("2026-12-31T09:00:00Z"), check("2026-12-30T09:00:00Z")];
    expect(summary(items, "UTC", "2027-01-01T10:00:00Z")).toEqual([
      ["2027-01-01", "Today", 1],
      ["2026-12-31", "Yesterday", 1],
      ["2026-12-30", "Wednesday 30 December 2026", 1],
    ]);
  });

  // Clock changes: the cases where "now minus 24 hours" lands on the wrong day.
  it("finds yesterday late on the day the clocks go back (25 hours long)", () => {
    // 25 October 2026 in Stockholm: UTC+2, then UTC+1. Now is 23:30 that day;
    // minus 24 hours would be 00:30 the same day.
    const items = [check("2026-10-25T09:00:00Z"), check("2026-10-24T09:00:00Z")];
    expect(summary(items, "Europe/Stockholm", "2026-10-25T22:30:00Z")).toEqual([
      ["2026-10-25", "Today", 1],
      ["2026-10-24", "Yesterday", 1],
    ]);
  });

  it("finds yesterday just after midnight that follows the clocks going forward (23 hours)", () => {
    // 29 March 2026 in Stockholm: UTC+1, then UTC+2. Now is 00:30 on the 30th;
    // minus 24 hours would be 23:30 on the 28th, two days back.
    const items = [check("2026-03-29T10:00:00Z"), check("2026-03-28T10:00:00Z")];
    expect(summary(items, "Europe/Stockholm", "2026-03-29T22:30:00Z")).toEqual([
      ["2026-03-29", "Yesterday", 1],
      ["2026-03-28", "Saturday 28 March", 1],
    ]);
  });

  it("finds yesterday on 1 March in a year that isn't a leap year", () => {
    expect(summary([check("2027-02-28T12:00:00Z")], "UTC", "2027-03-01T08:00:00Z")).toEqual([
      ["2027-02-28", "Yesterday", 1],
    ]);
  });

  it("gives no groups for no checks", () => {
    expect(groupByDay([], "UTC", at("2026-12-30T12:00:00Z"))).toEqual([]);
  });

  it("keeps each check in its group, in order", () => {
    const first = check("2026-12-30T08:00:00Z");
    const second = check("2026-12-30T07:00:00Z");
    const [today] = groupByDay([first, second], "UTC", at("2026-12-30T12:00:00Z"));
    expect(today!.items).toEqual([first, second]);
  });
});
