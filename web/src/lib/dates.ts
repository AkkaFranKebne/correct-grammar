/*
  Dates in the user's time zone, for History's day headings and row times.
  "Today" means today on the user's calendar, not the last 24 hours, so days
  are compared as calendar dates in their zone (from getTimeZone()).
*/

/** The calendar date of `date` in `timeZone`, as "2026-12-30". Sorts and compares as text. */
export function dayKey(date: Date, timeZone: string): string {
  // formatToParts gives the year, month and day by name, so the result doesn't
  // depend on any country's way of writing dates.
  const parts = new Intl.DateTimeFormat("en", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: "year" | "month" | "day") => parts.find((p) => p.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** "Monday 21 December" (or "Monday 21 December 2025" in another year), for older days. */
export function longDay(date: Date, timeZone: string, now: Date): string {
  const sameYear = dayKey(date, timeZone).slice(0, 4) === dayKey(now, timeZone).slice(0, 4);
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  })
    .format(date)
    .replace(",", "");
}

/** "09:42", 24-hour, in the user's zone. */
export function time(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(date);
}

/** "Mon", for rows under an older day's heading. */
export function weekday(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short" }).format(date);
}

export type DayGroup<T> = { key: string; heading: string; items: T[] };

/**
 * History's days: the items (newest first) grouped by calendar day in
 * `timeZone`, each with its heading: "Today", "Yesterday", or longDay().
 */
export function groupByDay<T extends { createdAt: Date }>(
  items: T[],
  timeZone: string,
  now: Date
): DayGroup<T>[] {
  const groupedItems = Object.groupBy(items, (item) => dayKey(item.createdAt, timeZone))

  return Object.entries(groupedItems).map(([key, dayItems]) => {
    const today = dayKey(now, timeZone);
    const [year, month, day] = today.split("-").map(Number);
    const yesterday = dayKey(new Date(Date.UTC(year, month - 1, day - 1)), "UTC");

    if (key === today) {
      return { key, heading: 'Today', items: dayItems! }
    } else if (key === yesterday) {
       return { key, heading: 'Yesterday', items: dayItems! }
    } else {
    return { key, heading: longDay(dayItems![0].createdAt, timeZone, now), items: dayItems! }
    }
});
}
