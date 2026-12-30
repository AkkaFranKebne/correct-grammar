import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { NavLinks, type NavItem } from "@/components/shell/NavLinks";
import { AccountMenu } from "@/components/shell/AccountMenu";
import { TimeZoneSync } from "@/components/shell/TimeZoneSync";
import { getTimeZone } from "@/lib/timezone";

/*
  The signed-in app shell (design inventory: AppHeader · TabBar, Account menu).
  (app) is a route group: the brackets keep it out of the URL, so / and /admin
  stay where they were, but every page in here shares this layout.

  Every page in here is for signed-in users, so the layout calls requireUser()
  too: it needs the user to draw the account button, and signed-out visitors
  are redirected. It isn't the lock, though: a layout doesn't re-run on every
  navigation between its pages, so each page still calls requireUser() itself
  (AGENTS.md).
*/
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const timeZone = await getTimeZone();

  // Only pages that exist. Insights and Settings join as they're built.
  const items: NavItem[] = [
    { href: "/", label: "Check", icon: "check" },
    { href: "/history", label: "History", icon: "history" },
    ...(user.role === "ADMIN" ? [{ href: "/admin", label: "Admin", icon: "admin" } as const] : []),
  ];

  // Only what the account button shows goes to the browser (AGENTS.md): no id, role or status.
  const account = { name: user.name?.trim() || user.email, email: user.email };

  return (
    <>
      {/* The first stop for keyboard users: past the logo, the nav and the account button */}
      <a
        href="#main"
        className="sr-only z-20 rounded-[10px] outline-hidden bg-card px-4 py-3 text-[15px] font-medium text-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Skip to content
      </a>
      <header className="border-b border-border">
        <div className="mx-auto flex min-h-15 max-w-[1200px] items-center gap-3 px-4 md:min-h-20 md:px-6">
          <Link
            href="/"
            className="inline-flex min-h-11 min-w-11 items-center rounded-[10px] font-serif text-[26px] font-semibold text-foreground md:mr-3 md:text-[30px] outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            cg<span className="text-primary">.</span>
            <span className="sr-only">, Correct Grammar: check your text</span>
          </Link>
          <NavLinks items={items} variant="pills" />
          <div className="ml-auto">
            <AccountMenu {...account} />
          </div>
        </div>
      </header>
      {/* pb-24 on phones: room for the fixed tab bar, so it never covers the page's end */}
      <main id="main" className="pb-24 md:pb-0">
        {children}
      </main>
      <NavLinks items={items} variant="tabs" />
      <TimeZoneSync current={timeZone} />
    </>
  );
}
