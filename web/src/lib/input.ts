import "server-only";

// Checks for values that arrive from outside (request bodies, form fields).
// req.json() returns any: these turn "anything" into a known shape, or null.
// Phase 6 replaces them with zod schemas in Server Actions.

// No spaces or control characters, no quotes or angle brackets (HTML), and no , or ; (a mailer reads them
// as a list of several recipients).
const EMAIL = /^[^\s\u0000-\u001F\u007F@<>"',;]+@[^\s\u0000-\u001F\u007F@<>"',;]+\.[^\s\u0000-\u001F\u007F@<>"',;]+$/;

// A trimmed, lower-cased email, or null. 254 is the longest valid address.
export function readEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL.test(email) ? email : null;
}

// A trimmed name of 1 to 100 characters with no line breaks or other control
// characters (they could fake extra lines in the admin's email), or null.
export function readName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  if (/[\u0000-\u001F\u007F]/.test(name)) return null;
  return name.length >= 1 && name.length <= 100 ? name : null;
}

// Makes text safe to put inside an HTML email: the mail app shows it as text,
// never as tags or links. React does this for pages; a template string doesn't.
export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// For Prisma's case-insensitive equals, which Postgres runs as ILIKE: there,
// % and _ are wildcards and \ escapes them. Escaped, ILIKE only ignores case.
export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (c) => "\\" + c);
}

// What a catch block may log: the error's type, never its message
// (a Prisma error's message can contain the values the user sent).
export function errorName(error: unknown): string {
  return error instanceof Error ? error.name : typeof error;
}
