import { test, expect, type Page } from "@playwright/test";

/*
  History, signed in as the test user (auth.setup.ts). Its data comes from
  prisma/seed.ts: 25 checks (20 garden notes about roses, 5 samples in
  en-GB, en-US, sv and pl), the first sample shared and containing "report".
*/
test.skip(!process.env.E2E_EMAIL || !process.env.E2E_PASSWORD, "E2E_EMAIL and E2E_PASSWORD not set");

const rows = (page: Page) => page.getByRole("main").getByRole("listitem");
const searchBox = (page: Page) => page.getByRole("searchbox", { name: "Search your checks" });

test("the nav has History and, for a non-admin, no Admin", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "App" }).first();
  await expect(nav.getByRole("link", { name: "History" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);

  await nav.getByRole("link", { name: "History" }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(nav.getByRole("link", { name: "History" })).toHaveAttribute("aria-current", "page");
  // The URL and the tab change at once (loading.tsx shows meanwhile), so wait for
  // the list itself: ending earlier cuts off the page while it's still streaming.
  await expect(page.getByText("25 checks", { exact: true })).toBeVisible();
});

test("shows the count, 20 checks a page, and Show older and newer", async ({ page }) => {
  await page.goto("/history");
  await expect(page.getByRole("heading", { level: 1, name: "History" })).toBeVisible();
  await expect(page.getByText("25 checks", { exact: true })).toBeVisible();
  await expect(rows(page)).toHaveCount(20);
  await expect(page.getByRole("link", { name: "Show newer checks" })).toHaveCount(0);

  await page.getByRole("link", { name: "Show older checks" }).click();
  await expect(page).toHaveURL(/\/history\?page=2$/);
  await expect(rows(page)).toHaveCount(5);
  await expect(page.getByRole("link", { name: "Show older checks" })).toHaveCount(0);

  await page.getByRole("link", { name: "Show newer checks" }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(rows(page)).toHaveCount(20);
});

test("the shared check has its badge", async ({ page }) => {
  await page.goto("/history");
  await expect(page.getByText("Shared · anyone with the link can view")).toHaveCount(1);
});

test("a language filter shows only that language", async ({ page }) => {
  await page.goto("/history");
  const filters = page.getByRole("navigation", { name: "Filter by language" });
  await filters.getByRole("link", { name: "Swedish" }).click();

  await expect(page).toHaveURL(/\/history\?lang=sv$/);
  await expect(filters.getByRole("link", { name: "Swedish" })).toHaveAttribute("aria-current", "true");
  await expect(page.getByText("1 check found")).toBeVisible();
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("Swedish");
});

test("English means UK and US together", async ({ page }) => {
  await page.goto("/history?lang=en");
  await expect(page.getByText("23 checks found")).toBeVisible(); // 20 notes + 2 en-GB + 1 en-US
});

test("search finds words in the checks and keeps the language filter", async ({ page }) => {
  await page.goto("/history?lang=en");
  await searchBox(page).fill("report");
  await page.getByRole("button", { name: "Search", exact: true }).click();

  await expect(page).toHaveURL(/\/history\?lang=en&q=report$/);
  await expect(page.getByText("1 check found")).toBeVisible();
  await expect(rows(page).first()).toContainText("send the report tomorrow");
});

test("no match offers Clear filters, which also empties the search box", async ({ page }) => {
  await page.goto("/history");
  await searchBox(page).fill("zebra");
  await searchBox(page).press("Enter");
  await expect(page.getByText("No checks match.")).toBeVisible();

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(page.getByText("25 checks", { exact: true })).toBeVisible();
  await expect(searchBox(page)).toHaveValue(""); // SearchInput follows the URL's filters
});

test("pressing Enter keeps focus in the search box", async ({ page }) => {
  await page.goto("/history");
  await searchBox(page).fill("roses");
  await searchBox(page).press("Enter");
  await expect(page.getByText("20 checks found")).toBeVisible();
  await expect(searchBox(page)).toBeFocused(); // the same input, not a new one
  await expect(searchBox(page)).toHaveValue("roses");
});

test("words typed but not sent go when the filters change", async ({ page }) => {
  await page.goto("/history?lang=pl");
  await searchBox(page).fill("unsent");
  await page.getByRole("navigation", { name: "Filter by language" }).getByRole("link", { name: "All" }).click();
  await expect(page.getByText("25 checks", { exact: true })).toBeVisible();
  await expect(searchBox(page)).toHaveValue("");
});

test("Clear search and Escape show the whole list again and keep the language", async ({ page }) => {
  await page.goto("/history?lang=en&q=report");
  await expect(page.getByText("1 check found")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/history\?lang=en$/);
  await expect(page.getByText("23 checks found")).toBeVisible();
  await expect(searchBox(page)).toHaveValue("");
  await expect(searchBox(page)).toBeFocused(); // the button is gone, focus stays in the box
  await expect(page.getByRole("button", { name: "Clear search" })).toHaveCount(0);

  await page.goto("/history?q=report");
  await searchBox(page).press("Escape");
  await expect(page).toHaveURL(/\/history$/);
  await expect(page.getByText("25 checks", { exact: true })).toBeVisible();
  await expect(searchBox(page)).toBeFocused();
});

test("deleting the search word by word only edits it, and keeps what's typed", async ({ page }) => {
  // Backspace to empty, then a new word at once: nothing navigates until it's sent.
  await page.goto("/history?q=report");
  await expect(page.getByText("1 check found")).toBeVisible();
  await searchBox(page).press("End"); // focusing puts the caret at the start
  for (let i = 0; i < "report".length; i++) await searchBox(page).press("Backspace");
  await searchBox(page).pressSequentially("roses");
  await expect(searchBox(page)).toHaveValue("roses");
  await expect(page).toHaveURL(/\/history\?q=report$/);
  await searchBox(page).press("Enter");
  await expect(page).toHaveURL(/\/history\?q=roses$/);
  await expect(searchBox(page)).toHaveValue("roses");
});

test("an emptied box still offers Clear search while the URL has a search", async ({ page }) => {
  await page.goto("/history?q=report");
  await searchBox(page).fill("");
  await expect(page).toHaveURL(/\/history\?q=report$/); // emptying alone doesn't navigate
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/history$/);
  await expect(page.getByRole("button", { name: "Clear search" })).toHaveCount(0);
});

test("typing in the search box doesn't navigate until it's sent", async ({ page }) => {
  await page.goto("/history?q=report");
  await searchBox(page).press("End");
  await searchBox(page).pressSequentially("s");
  await expect(searchBox(page)).toHaveValue("reports");
  await expect(page).toHaveURL(/\/history\?q=report$/);
});

test("% and _ are searched as plain characters, not wildcards", async ({ page }) => {
  // No check contains them; as LIKE wildcards they would match every check.
  for (const query of ["%", "_"]) {
    await page.goto(`/history?q=${encodeURIComponent(query)}`);
    await expect(page.getByText("No checks match.")).toBeVisible();
  }
});

test("a page past the end says so, without offering to clear filters", async ({ page }) => {
  await page.goto("/history?page=3");
  await expect(page.getByText("No more checks.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Clear filters" })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the newest" }).click();
  await expect(rows(page)).toHaveCount(20);
});

test("odd URL values fall back to no filter", async ({ page }) => {
  await page.goto("/history?page=abc&lang=%3Cscript%3E&q=" + "x".repeat(101));
  await expect(page.getByText("25 checks", { exact: true })).toBeVisible();
  await expect(rows(page)).toHaveCount(20);
});
