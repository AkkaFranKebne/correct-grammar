import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

/*
  End-to-end tests: a real browser clicks through the running app.
  `npm run test:e2e` starts the dev server itself (webServer below), or reuses
  one that is already running on port 3000.

  Two kinds of tests:
  - signed out (signed-out.spec.ts): no session, no database needed;
  - signed in (*.signed-in.spec.ts): auth.setup.ts signs in once as the test
    user (E2E_EMAIL, E2E_PASSWORD, made by prisma/seed.ts) and saves the
    cookie; each test starts with it. Without those variables they're skipped.
*/

// The dev server loads .env itself; the test runner doesn't. Locally E2E_EMAIL
// and E2E_PASSWORD come from web/.env; in CI the workflow sets them.
if (existsSync(".env")) process.loadEnvFile(".env");

export const SESSION_FILE = "e2e/.auth/user.json"; // git-ignored: it holds a session cookie
// The signed-in browser's time zone. auth.setup.ts sets the same tz cookie, so
// TimeZoneSync has nothing to send, and day headings don't depend on the machine.
export const TIME_ZONE = "Europe/Stockholm";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // a stray test.only fails CI instead of skipping the rest
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure", // a step-by-step recording, only when a test fails
  },
  projects: [
    { name: "signed-out", testMatch: /signed-out\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
    { name: "sign-in", testMatch: /auth\.setup\.ts/ },
    {
      name: "signed-in",
      testMatch: /\.signed-in\.spec\.ts/,
      dependencies: ["sign-in"], // runs auth.setup.ts first
      use: { ...devices["Desktop Chrome"], storageState: SESSION_FILE, timezoneId: TIME_ZONE },
    },
  ],
  webServer: {
    command: "npm run dev",
    // next-auth's own route: it answers without Storyblok, which CI has no token for (until phase 7)
    url: "http://localhost:3000/api/auth/csrf",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000, // the first dev compile is slow
  },
});
