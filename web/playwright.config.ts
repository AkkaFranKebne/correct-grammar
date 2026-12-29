import { defineConfig, devices } from "@playwright/test";

/*
  End-to-end tests: a real browser clicks through the running app.
  `npm run test:e2e` starts the dev server itself (webServer below), or reuses
  one that is already running on port 3000.
*/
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
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev",
    // next-auth's own route: it answers without Storyblok, which CI has no token for (until phase 7)
    url: "http://localhost:3000/api/auth/csrf",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000, // the first dev compile is slow
  },
});
