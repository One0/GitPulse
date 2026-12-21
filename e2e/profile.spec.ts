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
