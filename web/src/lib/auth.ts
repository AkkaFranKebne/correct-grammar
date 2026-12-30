import "server-only";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

/*
  The one session check for every entry point (AGENTS.md, Next.js rules).
  - Pages and Server Actions: requireUser() / requireAdmin(). They redirect.
  - Route handlers: getUser(), then answer 401 (signed out) or 403 (wrong role)
    themselves, since their caller is code.
  Sign-in only gives a session to approved users (authOptions), so a signed-in
  user is an approved one. requireUser() still checks accessStatus, as a
  backstop (see the note there).
  proxy.ts (phase 6) only redirects early; every entry point still checks here.
*/

export type SessionUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  accessStatus: string;
};

/** Who is signed in, from the session cookie, or null. No redirect. */
export async function getUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const { id, email, name, role, accessStatus } = session.user;
  return { id, email: email ?? "", name: name ?? null, role, accessStatus };
}

/** For pages and Server Actions that need an approved, signed-in user. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) {
    redirect("/auth/signin"); // signed out
  } else if (user.accessStatus !== "APPROVED") {
    // A backstop: sign-in only issues cookies to approved users, so this can't
    // happen today. It does NOT catch a revoked user: their cookie still says
    // APPROVED until it expires (phase 6 reads the status live, see the doc).
    redirect("/auth/signin");
  }
  // Trusts the cookie: role and accessStatus are as they were at sign-in, until it expires.
  return user;
}

/** requireUser, plus the admin role. Everyone else goes back to the home page. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
