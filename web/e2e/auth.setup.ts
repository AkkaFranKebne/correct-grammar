import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { test as setup, expect } from "@playwright/test";
import { SESSION_FILE, TIME_ZONE } from "../playwright.config";

/*
  Signs in once as the test user, through next-auth's own API (no form, so it
  doesn't need the Storyblok-driven sign-in page), and saves the session
  cookie for the signed-in tests. The same two requests the sign-in form makes.
*/
setup("sign in as the test user", async ({ request }) => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;
  setup.skip(!email || !password, "E2E_EMAIL and E2E_PASSWORD not set");

  // 1. next-auth refuses a sign-in without its CSRF token (and the cookie it sets).
  const { csrfToken } = await (await request.get("/api/auth/csrf")).json();

  // 2. The credentials provider's sign-in endpoint: on success it sets the session cookie.
  await request.post("/api/auth/callback/credentials", {
    form: { csrfToken, email: email!, password: password! },
  });

  // Proof the cookie works before saving it: a wrong password gives an empty session.
  const session = await (await request.get("/api/auth/session")).json();
  expect(session?.user?.email, "sign-in failed: check E2E_EMAIL, E2E_PASSWORD and the seed").toBe(email!.toLowerCase());

  // The tz cookie TimeZoneSync would set: with it already there, no page load
  // triggers the Server Action and its re-render, which a test could cut off.
  const state = await request.storageState();
  await mkdir(dirname(SESSION_FILE), { recursive: true });
  state.cookies.push({
    name: "tz", value: TIME_ZONE, domain: "localhost", path: "/",
    expires: -1, httpOnly: true, secure: false, sameSite: "Lax",
  });
  await writeFile(SESSION_FILE, JSON.stringify(state));
});
