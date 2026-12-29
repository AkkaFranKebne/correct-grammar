import { test, expect } from "@playwright/test";

// A visitor with no session: every private page sends them to sign-in, and
// sign-in itself works. Needs no database: a signed-out visit never queries it.

test("the home page sends a signed-out visitor to sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/auth\/signin/);
});

test("the admin page sends a signed-out visitor to sign-in", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/auth\/signin/);
});

test("the sign-in page has labelled fields", async ({ page }) => {
  await page.goto("/auth/signin");
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});
