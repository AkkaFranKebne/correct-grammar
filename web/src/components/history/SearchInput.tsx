"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

/*
  History's search box. A client island for two reasons: it keeps one input
  mounted (after Enter, a client-side navigation to ?q=…, it keeps focus, and
  after Clear filters or Back it shows the URL's search, not the old words), and
  it runs its own Clear search button and Escape.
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
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(query);
  const [shownFilters, setShownFilters] = useState(filters);
  if (filters !== shownFilters) {
    setShownFilters(filters);
    setValue(query);
  }

  // Our Clear search button and Escape: an explicit "drop the search". Typing never
  // navigates (Backspace to empty just edits), so letters typed next are never lost.
  const clear = () => {
    setValue("");
    inputRef.current?.focus(); // the button disappears with the text
    if (query) router.push(clearedHref); // only when the URL has a search to drop
  };

  return (
    <div className="relative flex min-w-0 flex-1">
      <input
        ref={inputRef}
        id={id}
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && (value || query)) {
            event.preventDefault(); // we clear it ourselves, and navigate too
            clear();
          }
        }}
        maxLength={100}
        placeholder="Search your checks"
        // The browser's own X is hidden: it can't be told apart from Backspace.
        className="h-11 min-w-0 flex-1 rounded-[10px] border border-input bg-field pr-11 pl-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:[-webkit-appearance:none]"
      />
      {/* Also when the box was emptied by hand but the URL still has a search. */}
      {(value || query) && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear search"
          className="absolute inset-y-0 right-0 inline-flex size-11 items-center justify-center rounded-[10px] text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}
