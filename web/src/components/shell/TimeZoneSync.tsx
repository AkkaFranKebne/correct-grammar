"use client";

import { useEffect } from "react";
import { saveTimeZone } from "@/app/(app)/actions";

/*
  Tells the server the browser's time zone, once: when the tz cookie is
  missing or out of date (after travelling). Renders nothing. useEffect,
  because the time zone is a browser API (AGENTS.md: not during render).
*/
export function TimeZoneSync({ current }: { current: string }) {
  useEffect(() => {
    const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (browser && browser !== current) {
      // A Server Action call: a POST to this page, handled by saveTimeZone on the server.
      void saveTimeZone(browser);
    }
  }, [current]);

  return null;
}
