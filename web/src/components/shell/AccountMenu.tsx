"use client";

import { signOut } from "next-auth/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/*
  The name button, top right (design inventory: Account menu). A client
  component for the menu's open state and for signOut(), which runs in the
  browser. It gets only the name and email it shows.
*/

/** Up to two initials from the name, or the email's first letter. */
function initials(name: string): string {
  const words = name.split(/[\s@.]+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

export function AccountMenu({ name, email }: { name: string; email: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        // Desktop: avatar and visible name (cut at about 16 characters' width; the full name is in
        // the menu), plus ", account": Radix already adds "menu pop-up button".
        // Phones: the avatar only, so "Account: name" is read instead.
        className="inline-flex size-11 items-center justify-center rounded-[10px] text-[15px] font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none md:h-12 md:w-auto md:gap-2.5 md:border md:border-border md:bg-card md:pr-4 md:pl-1.5"
      >
        <span
          aria-hidden="true"
          className="inline-flex size-9 flex-none items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary"
        >
          {initials(name)}
        </span>
        <span className="hidden max-w-[16ch] truncate md:inline">{name}</span>
        <span className="sr-only md:hidden">Account: {name}</span>
        <span className="sr-only hidden md:inline">, account</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <span className="block font-medium text-foreground">{name}</span>
          <span className="block break-all text-muted-foreground">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="min-h-11 text-[15px]"
          onSelect={() => signOut({ callbackUrl: "/auth/signin" })}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
