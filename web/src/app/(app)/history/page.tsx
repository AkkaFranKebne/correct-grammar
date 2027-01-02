import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Link2 } from "lucide-react";
import { cn } from "cn";
import { requireUser } from "@/lib/auth";
import { countUserChecks, getUserChecks, getUserLanguages } from "@/lib/checks";
import { readHistoryParams, historyHref } from "@/lib/history-params";
import { getTimeZone } from "@/lib/timezone";
import { groupByDay, time, weekday } from "@/lib/dates";
import { languageName } from "@/lib/languages";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/history/SearchInput";

export const metadata: Metadata = { title: "History" };

/*
  History (design inventory: History). A Server Component: it reads the URL,
  the session and the time zone, and queries the database directly, with no
  API route and no client-side fetch. Filters, search and pages are links and
  a GET form, so every view has its own URL and needs no JavaScript.
*/
export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const filters = readHistoryParams(await searchParams);
  const timeZone = await getTimeZone();

  // The three queries don't depend on each other, so they run at the same time:
  // the page waits for the slowest one, not for all three added up.
  const { page } = filters; // 1 to 10,000: readHistoryParams makes anything else 1
  const [{ checks, hasMore }, total, languages] = await Promise.all([
    getUserChecks(user.id, filters),
    countUserChecks(user.id, filters),
    getUserLanguages(user.id),
  ]);

  const now = new Date();
  const groups = groupByDay(checks, timeZone, now);
  const filtered = Boolean(filters.language || filters.query);

  return (
    <div className="mx-auto max-w-[900px] px-4 pt-4 pb-10 md:px-6">
      <h1 className="font-serif text-[34px] font-medium">History</h1>
      {/* role="status": after a search or a filter, screen readers read the new count */}
      <p className="mt-1.5 mb-[18px] text-[15px] text-muted-foreground" role="status">
        {total === 1 ? "1 check" : `${total} checks`}
        {filtered && " found"}
      </p>

      {languages.length > 0 && (
        <div className="mb-[22px] flex flex-wrap items-center gap-3">
          {/* A GET form: submitting it opens /history?q=…, so a search is a URL like any other.
              next/form makes that a client-side navigation, like a Link: the layout stays. */}
          <Form action="/history" role="search" className="flex min-w-0 flex-[1_1_240px] gap-2">
            {filters.language && <input type="hidden" name="lang" value={filters.language} />}
            <label htmlFor="history-search" className="sr-only">
              Search your checks
            </label>
            <SearchInput
              id="history-search"
              query={filters.query ?? ""}
              filters={historyHref({ language: filters.language, query: filters.query })}
              clearedHref={historyHref({ language: filters.language })}
            />
            <Button type="submit" variant="outline" className="h-11">
              Search
            </Button>
          </Form>

          <nav aria-label="Filter by language" className="flex flex-wrap gap-1.5">
            {[{ language: undefined, label: "All" }, ...languages.map(({ language }) => ({ language, label: languageName(language) }))].map(
              ({ language, label }) => {
                const current = filters.language === language;
                return (
                  <Link
                    key={language ?? "all"}
                    href={historyHref({ language, query: filters.query })}
                    aria-current={current ? "true" : undefined}
                    className={cn(
                      "inline-flex h-11 items-center rounded-[10px] border px-4 text-[15px] outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      current
                        ? "border-primary bg-primary font-medium text-primary-foreground"
                        : "border-input bg-card text-foreground hover:bg-accent"
                    )}
                  >
                    {label}
                  </Link>
                );
              }
            )}
          </nav>
        </div>
      )}

      {page > 1 && (
        <div className="mb-6 flex justify-center">
          <Button asChild variant="outline">
            <Link href={historyHref({ ...filters, page: page - 1 })}>Show newer checks</Link>
          </Button>
        </div>
      )}

      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`day-${group.key}`}>
          <h2
            id={`day-${group.key}`}
            className="mb-2.5 text-xs font-semibold tracking-[.5px] text-muted-foreground uppercase"
          >
            {group.heading}
          </h2>
          <ul className="mb-[22px] flex flex-col gap-2.5">
            {group.items.map((check) => (
              <li key={check.id} className="rounded-[20px] border border-border bg-card px-5 pt-[18px] pb-4">
                {check.shared && (
                  <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1 text-[13px] font-semibold text-primary">
                    <Link2 aria-hidden="true" className="size-3.5" />
                    Shared · anyone with the link can view
                  </span>
                )}
                {/* The user's own words: lang from the check, so a screen reader uses the right voice.
                    It becomes the link to the check when One check exists (PR 3c). */}
                <p lang={check.language} className="line-clamp-5 font-serif text-[17px] leading-[1.6] text-foreground">
                  {check.correctedText}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {group.heading === "Today" || group.heading === "Yesterday"
                    ? group.heading
                    : weekday(check.createdAt, timeZone)}{" "}
                  {time(check.createdAt, timeZone)} · {languageName(check.language)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {hasMore && (
        <div className="flex justify-center">
          <Button asChild variant="outline">
            <Link href={historyHref({ ...filters, page: page + 1 })}>Show older checks</Link>
          </Button>
        </div>
      )}

      {checks.length === 0 &&
        (filtered ? (
          <div className="rounded-[20px] border border-border bg-card p-6">
            <p className="text-[17px]">No checks match.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/history">Clear filters</Link>
            </Button>
          </div>
        ) : page > 1 ? (
          // A page number past the end (?page=3 with 25 checks): nothing was filtered.
          <div className="rounded-[20px] border border-border bg-card p-6">
            <p className="text-[17px]">No more checks.</p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/history">Back to the newest</Link>
            </Button>
          </div>
        ) : (
          <div className="rounded-[20px] border border-border bg-card p-6">
            <p className="text-[17px]">No checks yet. Every text you check is saved here, only for you.</p>
            <Button asChild className="mt-4">
              <Link href="/">Check your first text</Link>
            </Button>
          </div>
        ))}
    </div>
  );
}
