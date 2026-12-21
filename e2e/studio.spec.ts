import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
for (const width of [375, 1440]) {
  test("exports the configured SVG at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/");
    await page.getByRole("button", { name: "Card Studio" }).click();
    await expect(page.locator(".stage img")).toHaveJSProperty(
      "naturalWidth",
      900,
    );
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    await page.getByText("Console", { exact: true }).click();
    await page.getByLabel("Card language").selectOption("pl");
    await page.getByLabel("Stars").uncheck();
    const result = page.waitForEvent("download");
    await page.getByText("Download SVG", { exact: false }).click();
    const download = await result;
    expect(download.suggestedFilename()).toBe("GitPulse-One0-console-pl.svg");
    const svg = await readFile(await download.path(), "utf8");
    expect(svg).toContain("Repozytoria");
    expect(svg).not.toContain("Gwiazdki");
    await expect(page.getByLabel("Markdown", { exact: true })).toHaveValue(
      "![GitPulse · One0](./GitPulse-One0-console-pl.svg)",
    );
  });
}
test("switches profile and resets options", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Card Studio" }).click();
  await page.getByLabel("Demo profile").selectOption("nova-dev");
  await page.getByLabel("Embed type").selectOption("api");
  await expect(page.getByLabel("Markdown", { exact: true })).toHaveValue(
    /example.com\/api\/card\/nova-dev/,
  );
  await page.getByText(/Reset/).click();
  await expect(page.getByLabel("Markdown", { exact: true })).toHaveValue(
    /nova-dev-aurora-en.svg/,
  );
});
for (const width of [375, 1440]) {
  test("dashboard shares profile and theme at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("One0");
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    await page.getByLabel("Demo profile").selectOption("nova-dev");
    await page.getByText("Customize card ↗").click();
    await page.getByRole("button", { name: "Console", exact: true }).click();
    await page.getByText("Dashboard", { exact: true }).click();
    await expect(page.locator("h1")).toHaveText("nova-dev");
    await page.getByRole("button", { name: "Card Studio" }).click();
    await expect(page.getByLabel("Markdown", { exact: true })).toHaveValue(
      /nova-dev-console/,
    );
  });
}
test("simulates without mutating the score", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /SecForge/ }).click();
  await page.getByText("Explore checklist ↗").click();
  await page.getByLabel(/Automated tests/).check();
  await expect(page.locator("output")).toContainText("80/100");
  await page.keyboard.press("Escape");
  await expect(page.locator(".ring b")).toHaveText("65");
  await expect(page.getByText("Explore checklist ↗")).toBeFocused();
});
test("keyboard navigates calendar", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Period").selectOption("12");
  await expect(page.locator(".heat button")).toHaveCount(84);
  await page.locator(".heat button").last().press("ArrowLeft");
  await expect(page.getByRole("button", { name: /2026-12-13/ })).toBeFocused();
});
