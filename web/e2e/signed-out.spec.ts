import { test, expect } from "@playwright/test";

// A visitor with no session: every private page sends them to sign-in, and
// sign-in itself works. Needs no database: a signed-out visit never queries it.

test("the home page sends a signed-out visitor to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/auth\/signin/);
});

test("History sends a signed-out visitor to sign-in", async ({ page }) => {
  await page.goto("/history");
  await expect(page).toHaveURL(/\/auth\/signin/);
});

test("the admin page sends a signed-out visitor to sign-in", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/auth\/signin/);
});

test("the sign-in page has labelled fields", async ({ page }) => {
  // The sign-in page reads its text from Storyblok, and CI has no token for it.
  // Runs locally; in CI from phase 7, when Storyblok goes.
  test.skip(!!process.env.CI, "needs Storyblok until phase 7");
  await page.goto("/auth/signin");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  // For someone who requested access and is waiting: the same line for everyone.
  await expect(page.getByText("Requested access? An admin reviews each request.")).toBeVisible();
});

// Route handlers answer code, not people: 401 instead of a redirect.
test("the route handlers answer 401 to a signed-out caller", async ({ request }) => {
  const check = await request.post("/api/check-grammar", { data: { prompt: "Hello" } });
  expect(check.status()).toBe(401);
  const invite = await request.post("/api/users", { data: { email: "someone@example.com" } });
  expect(invite.status()).toBe(401);
  const remove = await request.delete("/api/users/some-id");
  expect(remove.status()).toBe(401);
});

// The exception: the approval link is opened from an email by a person.
test("the approval link sends a signed-out visitor to sign-in", async ({ request }) => {
  const res = await request.get("/api/approve-access?userId=some-id", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers()["location"]).toMatch(/\/auth\/signin$/);
});
