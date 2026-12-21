import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
for (const width of [375, 1440]) {
  test("exports the configured SVG at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/");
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
