"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/*
  History's search box. A client island only to keep one input mounted:
  after Enter (a client-side navigation to ?q=…) it keeps focus, and after
  Clear filters or Back it shows the URL's search, not the old words.
  `query` is the search in the URL. `filters` names all of the URL's filters
  (search and language): whenever it changes, the box shows `query` again, so
  words typed but never sent go too ("adjust state when a prop changes", no
  effect needed). Clear filters therefore always empties the box.
  `clearedHref` is the same page without the search (the language stays).
*/
export function SearchInput({
  id,
  query,
  filters,
  clearedHref,
}: {
  id: string;
  query: string;
  filters: string;
  clearedHref: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(query);
  const [shownFilters, setShownFilters] = useState(filters);
  if (filters !== shownFilters) {
    setShownFilters(filters);
    setValue(query);
  }

  return (
    <input
      id={id}
      type="search"
      name="q"
      value={value}
      onChange={(event) => {
        const next = event.target.value;
        setValue(next);
        if (next === "" && query) {
          router.push(clearedHref);
        }
      }}
      maxLength={100}
      placeholder="Search your checks"
      className="h-11 min-w-0 flex-1 rounded-[10px] border border-input bg-field px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    />
  );
}
