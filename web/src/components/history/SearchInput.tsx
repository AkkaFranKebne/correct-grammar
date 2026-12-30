"use client";

import { useState } from "react";

/*
  History's search box. A client island only to keep one input mounted:
  after Enter (a client-side navigation to ?q=…) it keeps focus, and after
  Clear filters or Back it shows the URL's search, not the old words.
  `query` is the search in the URL; the box follows it whenever it changes
  (React's "adjust state when a prop changes" pattern, no effect needed).
*/
export function SearchInput({ id, query }: { id: string; query: string }) {
  const [value, setValue] = useState(query);
  const [shownQuery, setShownQuery] = useState(query);
  if (query !== shownQuery) {
    setShownQuery(query);
    setValue(query);
  }

  return (
    <input
      id={id}
      type="search"
      name="q"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      maxLength={100}
      placeholder="Search your checks"
      className="h-11 min-w-0 flex-1 rounded-[10px] border border-input bg-field px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    />
  );
}
