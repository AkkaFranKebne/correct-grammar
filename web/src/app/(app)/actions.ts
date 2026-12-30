"use server";

import { cookies } from "next/headers";
import { z } from "zod/v4";
import { requireUser } from "@/lib/auth";
import { isTimeZone, TIME_ZONE_COOKIE } from "@/lib/timezone";

/*
  Server Actions for the signed-in app. Each one is a public POST endpoint
  (AGENTS.md): it checks the session first and validates its arguments.
*/

const timeZoneSchema = z.string().refine(isTimeZone);

/** Stores the browser's time zone in an httpOnly cookie. Called by TimeZoneSync. */
export async function saveTimeZone(timeZone: unknown): Promise<void> {
  await requireUser();
  const parsed = timeZoneSchema.safeParse(timeZone);
  if (!parsed.success) return; // not a real time zone: keep what we have

  const cookieStore = await cookies(); // a Promise in Next.js 15+: wait for it first
  cookieStore.set(TIME_ZONE_COOKIE, parsed.data, {
    httpOnly: true, // only the server reads it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // a year; TimeZoneSync updates it after a move
  });
  // No revalidatePath needed: setting a cookie in a Server Action makes Next.js
  // re-render the current page and its layouts, so History redraws its days.
}
