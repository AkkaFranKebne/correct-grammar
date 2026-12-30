import "server-only";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { baseLanguage } from "@/lib/languages";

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
  /** A base language from the URL (?lang=en matches en-GB and en-US), or undefined for all. */
  language?: string;
  /** Words to look for in the corrected or the original text (?q=report). */
  query?: string;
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

/**
 * Which rows to read: this user's checks, narrowed by the filters. userId is
 * always there, and the filters are added with AND, so they can only remove
 * rows from the user's own checks, never add someone else's.
 * getUserChecks and countUserChecks share it, so the list and "38 checks" agree.
 */
function checksWhere(userId: string, filters: CheckFilters): Prisma.CheckWhereInput {
  const and: Prisma.CheckWhereInput[] = [];
  // The language filter (?lang=en): "en" is English of any region: en, en-GB, en-US.
  if (filters.language) {
    and.push({ OR: [{ language: filters.language }, { language: { startsWith: `${filters.language}-` } }] });
  }
  // Search (?q=report, from the search box): the words anywhere in the corrected
  // or the original text, any case. With no search, no condition: all checks.
  if (filters.query) {
    // contains sends the words as a parameter (ILIKE '%…%'), never as SQL. But
    // inside that parameter, LIKE still reads % and _ as wildcards ("any text",
    // "any one character"), and Prisma passes them through. A backslash before
    // each (and before a backslash itself) makes them plain characters.
    const words = filters.query.replace(/[\\%_]/g, (character) => `\\${character}`);
    const contains = { contains: words, mode: "insensitive" as const };
    and.push({ OR: [{ correctedText: contains }, { inputText: contains }] });
  }
  return { userId, AND: and };
}

/** History: this user's checks, newest first, one page at a time. */
export async function getUserChecks(
  userId: string,
  filters: CheckFilters = {}
): Promise<{ checks: CheckSummary[]; hasMore: boolean }> {
  // The page number comes from the URL. The History page validates it with zod
  // first, but this function protects itself too, for callers that don't:
  // anything that isn't a whole number from 1 to MAX_PAGE means page 1.
  const requested = filters.page ?? 1;
  const page = Number.isSafeInteger(requested) && requested >= 1 && requested <= MAX_PAGE ? requested : 1;
  const rows = await prisma.check.findMany({
    where: checksWhere(userId, filters),
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE + 1, // one extra row tells us whether there's a next page
    select: { id: true, language: true, correctedText: true, shared: true, createdAt: true },
  });
  return { checks: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}

/** How many of this user's checks match the filters ("38 checks"). The page number doesn't count. */
export async function countUserChecks(userId: string, filters: CheckFilters = {}): Promise<number> {
  return prisma.check.count({ where: checksWhere(userId, { ...filters, page: undefined }) });
}

/**
 * The language filter links: each base language this user has checked
 * (en-GB and en-US both count as "en"), most used first.
 */
export async function getUserLanguages(
  userId: string
): Promise<{ language: string; checks: number }[]> {
  const rows = await prisma.check.groupBy({
    by: ["language"],
    where: { userId },
    _count: { _all: true },
  });
  // Adds up the counts per language without its region: the rows en-GB 3,
  // en-US 2, sv 1 become en 5, sv 1. reduce starts with an empty Map and each
  // row adds its count to its language's total (0 if it's the first).
  const totals = rows.reduce((sums, row) => {
    const base = baseLanguage(row.language); // "en-GB" → "en"
    return sums.set(base, (sums.get(base) ?? 0) + row._count._all);
  }, new Map<string, number>());
  return [...totals]
    .map(([language, checks]) => ({ language, checks }))
    .sort((a, b) => b.checks - a.checks || a.language.localeCompare(b.language));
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
