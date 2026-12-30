import { z } from "zod4";
import type { CheckFilters } from "@/lib/checks";

/*
  History's URL (?lang=sv&q=report&page=2) is typed by the visitor, so every
  value is checked here (AGENTS.md: validate untrusted input with zod).
  Anything odd falls back to "no filter" instead of an error page:
  ?lang=sv&lang=pl (an array), ?lang=<script>, ?page=abc, a 5,000-character ?q.

  "zod4" is zod 4 installed under a second name (package.json: npm:zod@4.6.7),
  because AI SDK 4 needs zod 3 for itself. Phase 5's AI SDK upgrade renames
  it back to "zod" and changes the imports.
*/

// One value, or nothing: Next.js gives an array when a param is repeated.
const single = z.preprocess((value) => (Array.isArray(value) ? undefined : value), z.string().optional());

const schema = z.object({
  // A base language code: 2 or 3 letters (en, sv, pl, fil…).
  lang: single.pipe(z.string().regex(/^[a-z]{2,3}$/).optional()).catch(undefined),
  // Trimmed; empty means no search. 100 characters is far more than a search needs.
  q: single
    .transform((value) => value?.trim() || undefined)
    .pipe(z.string().max(100).optional())
    .catch(undefined),
  // Digits only ("2"), then a whole number from 1 to 10,000; "1e300", "2.5", "abc" → page 1.
  page: single
    .pipe(z.string().regex(/^\d{1,5}$/).transform(Number).pipe(z.number().int().min(1).max(10_000)).optional())
    .catch(undefined),
});

export type HistoryParams = { language?: string; query?: string; page: number };

/** The filters from History's searchParams. Never throws. */
export function readHistoryParams(searchParams: Record<string, string | string[] | undefined>): HistoryParams {
  const { lang, q, page } = schema.parse(searchParams);
  return { language: lang, query: q, page: page ?? 1 } satisfies CheckFilters & { page: number };
}

/** A History URL with these filters; page 1 and empty values are left out. */
export function historyHref({ language, query, page }: Partial<HistoryParams>): string {
  const params = new URLSearchParams();
  if (language) params.set("lang", language);
  if (query) params.set("q", query);
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/history?${search}` : "/history";
}
