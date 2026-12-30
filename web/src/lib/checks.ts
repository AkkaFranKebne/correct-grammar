import "server-only";
import prisma from "@/lib/prisma";

/*
  Reading a user's checks. Pages, Server Actions and route handlers call these;
  none of them queries the Check table themselves (AGENTS.md, Next.js rules).

  Every function takes the session's user id and puts it in the query itself
  (AGENTS.md, Security), so one user can never read another's checks, even
  with a guessed id. Callers pass user.id from requireUser(), never an id
  from the URL or a form.
*/

/** How many checks one History page shows. */
export const PAGE_SIZE = 20;
/** Past this, a page number from the URL means page 1 (keeps skip a safe number). */
const MAX_PAGE = 10_000;

export type CheckFilters = {
  /** A language code from the URL (?lang=sv), or undefined for all languages. */
  language?: string;
  /** 1-based page number from the URL (?page=2). */
  page?: number;
};

/**
 * One row in the History list (design inventory, History): the corrected text
 * (shown up to 5 lines, and what "Copy corrected text" copies), the Shared
 * badge, the date. No change counts, no original text, no costs.
 */
export type CheckSummary = {
  id: string;
  language: string;
  correctedText: string;
  shared: boolean;
  createdAt: Date;
};

/** History: this user's checks, newest first, one page at a time. */
export async function getUserChecks(
  userId: string,
  filters: CheckFilters = {}
): Promise<{ checks: CheckSummary[]; hasMore: boolean }> {
  // The page number comes from the URL, so anything that isn't a whole number
  // from 1 to MAX_PAGE (?page=0, -2, 2.5, abc → NaN, 1e300) means page 1.
  const requested = filters.page ?? 1;
  const page = Number.isSafeInteger(requested) && requested >= 1 && requested <= MAX_PAGE ? requested : 1;
  const rows = await prisma.check.findMany({
    where: { userId, ...(filters.language ? { language: filters.language } : {}) },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE + 1, // one extra row tells us whether there's a next page
    select: { id: true, language: true, correctedText: true, shared: true, createdAt: true },
  });
  return { checks: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}

/** The language filter links: each language this user has checked, most used first. */
export async function getUserLanguages(
  userId: string
): Promise<{ language: string; checks: number }[]> {
  const rows = await prisma.check.groupBy({
    by: ["language"],
    where: { userId },
    _count: { _all: true },
    orderBy: { _count: { language: "desc" } },
  });
  return rows.map((row) => ({ language: row.language, checks: row._count._all }));
}

/** One check with its corrections, for /history/[id]. null when it isn't this user's. */
export async function getUserCheck(userId: string, id: string) {
  return prisma.check.findFirst({
    where: { userId, id },
    select: {
      id: true,
      language: true,
      inputText: true,
      correctedText: true,
      shared: true,
      createdAt: true,
      corrections: {
        select: { id: true, kind: true, original: true, fixed: true, reason: true },
        orderBy: { position: "asc" }, // the order the changes appear in the text
      },
    },
  });
}
