import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("demo preview, download, filters and reset", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.goto("/");
  const panel = page.locator(".practice");
  await expect(panel.locator("img")).toHaveJSProperty("naturalWidth", 370);
  await panel.getByText("Light background").click();
  await expect(panel.locator(".paper")).toHaveClass(/light/);
  const download = page.waitForEvent("download");
  await panel.getByText("Download demo SVG").click();
  const file = await download;
  expect(await readFile(await file.path(), "utf8")).toContain("DEMO");
  await expect(panel.locator(".badge-export code")).toContainText(
    file.suggestedFilename(),
  );
  await panel.getByText("Pending", { exact: true }).click();
  await expect(panel.locator(".practice-item")).toHaveCount(2);
  await panel.getByText(/Simulate 90/).click();
  await expect(panel.getByText(/100\/100 · Complete/)).toBeVisible();
  await panel.getByText("Reset demo").click();
  await expect(panel.getByText(/90\/100 · Advanced/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    375,
  );
});
test("public evidence is explicit, linked, read-only and cleared on change", async ({
  page,
}) => {
  await page.route("**/api/profile?*", (r) =>
    r.fulfill({
      json: {
        login: "tester",
        count: 2,
        followers: 0,
        following: 0,
        top: null,
        sampledAt: "2026-12-21T00:00:00Z",
        repos: ["Alpha", "Beta"].map((name) => ({
          name,
          stars: 0,
          language: null,
        })),
      },
    }),
  );
  const commit = "a".repeat(40);
  let calls = 0;
  await page.route("**/api/practices?*", (r) => {
    calls++;
    return calls === 1
      ? r.fulfill({
          json: {
            commit,
            paths: [
              "README.md",
              "LICENSE",
              null,
              null,
              null,
              null,
              null,
              null,
              null,
              null,
            ],
          },
        })
      : r.fulfill({ status: 502, json: { error: "Incomplete tree" } });
  });
  await page.goto("/");
  await page.getByLabel("GitHub username").fill("tester");
  await page.getByText("Search GitHub").click();
  const review = page.getByText("Review repository", { exact: true });
  await expect(review).toBeVisible();
  expect(calls).toBe(0);
  await review.click();
  await page
    .locator(".practice-item")
    .filter({ hasText: "Documentation" })
    .click();
  await expect(page.locator(".proof-row a").first()).toHaveAttribute(
    "href",
    "https://github.com/tester/Alpha/blob/" + commit + "/README.md",
  );
  await expect(page.locator(".badge-export code")).toContainText(
    "SNAPSHOT aaaaaaa",
  );
  await expect(page.locator(".practice input")).toHaveCount(0);
  await page.getByLabel("Repository to review").selectOption("Beta");
  await expect(page.locator(".practice")).toHaveCount(0);
  await review.click();
  await expect(page.locator(".health").getByRole("alert")).toHaveText(
    "Incomplete tree",
  );
});
test("invalid inputs never trigger a repository lookup", async ({
  request,
}) => {
  expect(
    (await request.get("/api/practices?owner=test&repo=..")).status(),
  ).toBe(400);
});
