import { test, expect } from "@playwright/test";
test("invalid inputs stop at server boundary", async ({ request }) => {
  const result = await request.get("/api/profile?login=not--valid");
  expect(result.status()).toBe(400);
});
test("public search, card and demo remain distinct", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 840 });
  await page.route("**/api/profile?*", (route) =>
    route.fulfill({
      json: {
        login: "test-user",
        count: 50,
        followers: 22,
        following: 32,
        repos: [{ name: "project", language: "Python", stars: 123 }],
        top: null,
        sampledAt: "2026-12-20T12:00:00Z",
      },
    }),
  );
  await page.goto("/");
  await page.getByLabel("GitHub username").fill("test-user");
  await page.getByText("Search GitHub").click();
  await expect(page.locator("h1")).toHaveText("test-user");
  await expect(page.getByText("Activity unavailable")).toBeVisible();
  await expect(page.getByText("Repository health")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(375);
  await page.getByText("Customize card ↗").click();
  await expect(page.locator("#save")).toHaveAttribute("download", /test-user/);
  await expect(page.locator(".stage img")).toHaveJSProperty(
    "naturalWidth",
    900,
  );
  await page.getByRole("button", { name: "Demo", exact: true }).click();
  await expect(page.getByText("Repository health")).toBeVisible();
});
test("missing user keeps previous view", async ({ page }) => {
  await page.route("**/api/profile?*", (route) =>
    route.fulfill({ status: 404, json: { error: "User not found" } }),
  );
  await page.goto("/");
  await page.getByLabel("GitHub username").fill("missing");
  await page.getByText("Search GitHub").click();
  await expect(page.locator("form").getByRole("alert")).toHaveText(
    "User not found",
  );
  await expect(page.locator("h1")).toHaveText("One0");
});
test("rate limit explains retry time", async ({ page }) => {
  await page.route("**/api/profile?*", (route) =>
    route.fulfill({
      status: 429,
      headers: { "Retry-After": "60" },
      json: { error: "Limit reached." },
    }),
  );
  await page.goto("/");
  await page.getByLabel("GitHub username").fill("octocat");
  await page.getByText("Search GitHub").click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Retry in 60s",
  );
});

test("calendar comparison, keyboard, records and language filters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/api/profile?*", (route) =>
    route.fulfill({
      json: {
        login: "tester",
        count: 3,
        followers: 0,
        following: 0,
        top: [],
        sampledAt: "2026-12-21T12:00:00Z",
        repos: ["Swift", "Go", null].map((language, i) => ({
          name: "project" + i,
          stars: i,
          language,
        })),
        calendar: Array.from({ length: 364 }, (_, i) => ({
          date: new Date(Date.UTC(2025, 11, 22 + i)).toISOString().slice(0, 10),
          count: i === 300 ? 20 : 1,
        })),
      },
    }),
  );
  await page.goto("/");
  await page.getByLabel("GitHub username").fill("tester");
  await page.getByText("Search GitHub").click();
  const grid = page.locator("#grid button");
  await expect(grid).toHaveCount(182);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
  await page.getByText("13 weeks").click();
  await expect(grid).toHaveCount(91);
  await page.getByLabel("Previous period").uncheck();
  await expect(page.locator("#chart polyline")).toHaveCount(0);
  await page.getByText("↗ Peak day").click();
  await expect(grid.nth(27)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(grid.nth(20)).toBeFocused();
  await page.getByText("↗ Best week").click();
  await expect(grid.nth(21)).toBeFocused();
  await page.locator("#langs button").filter({ hasText: "Swift" }).click();
  await expect(page.locator("#links a")).toHaveAttribute(
    "href",
    "https://github.com/tester/project0",
  );
  await page.getByLabel("Sort sample").selectOption("stars");
  await expect(page.locator("#wheel")).toContainText("50.0%");
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.getByLabel("Previous period").check();
  await expect(page.locator("#chart polyline")).toHaveCount(1);
});
