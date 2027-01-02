"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, ListChecks, Users } from "lucide-react";
import { cn } from "cn";

/*
  The app's navigation, twice: pills in the header (desktop) and a fixed tab
  bar at the bottom (phones). A client component only because it needs the
  current URL for aria-current; the links themselves are plain <Link>s.
*/

// Icons are named, not passed as components: props from a Server Component
// must be plain data, and a component (a function) can't be sent.
const icons = { check: ListChecks, history: History, admin: Users } as const;

export type NavItem = { href: string; label: string; icon: keyof typeof icons };

/** Whether the link for `href` is the page being shown at `pathname`. */
function isCurrent(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";              // Check: only the page itself
  return pathname === href || pathname.startsWith(href + "/");  // History: itself and below
}

export function NavLinks({ items, variant }: { items: NavItem[]; variant: "pills" | "tabs" }) {
  const pathname = usePathname();

  if (variant === "pills") {
    return (
      <nav
        aria-label="App"
        className="hidden gap-1 rounded-[14px] border border-border bg-card p-1 md:flex"
      >
        {items.map((item) => {
          const current = isCurrent(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "inline-flex h-11 items-center rounded-[10px] px-[18px] text-[15px] outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                current ? "bg-primary font-medium text-primary-foreground" : "text-nav-fg hover:bg-accent"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="App"
      className="fixed inset-x-0 bottom-0 z-10 flex gap-1 border-t border-border bg-card px-1 pt-1 pb-[18px] md:hidden"
    >
      {items.map((item) => {
        const current = isCurrent(pathname, item.href);
        const Icon = icons[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-1 flex-col items-center justify-center gap-[3px] rounded-[10px] text-xs outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
              current ? "bg-accent font-semibold text-primary" : "text-nav-fg"
            )}
          >
            <Icon aria-hidden="true" className="size-[22px]" strokeWidth={1.9} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
