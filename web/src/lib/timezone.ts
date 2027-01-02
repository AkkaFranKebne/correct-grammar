import "server-only";
import { cookies } from "next/headers";

/*
  The user's time zone, for "Today", "Yesterday" and times in History (and
  phase 5's "00:00 your time"). The server can't see it, so the browser sends
  it once through a Server Action (TimeZoneSync), which stores it in the tz
  cookie. Until then, UTC.
*/

export const TIME_ZONE_COOKIE = "tz";
const FALLBACK = "UTC";

/** Whether `value` is a time zone this runtime knows, e.g. "Europe/Stockholm". */
export function isTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false; // RangeError: invalid time zone
  }
}

/** The tz cookie's value if it's a real time zone, or UTC. */
export async function getTimeZone(): Promise<string> {
  const cookieStore = await cookies(); // a Promise in Next.js 15+: wait for it first
  const value = cookieStore.get(TIME_ZONE_COOKIE)?.value;
  return isTimeZone(value) ? value : FALLBACK;
}
