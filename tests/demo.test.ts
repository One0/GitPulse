import { test, expect } from "vitest";
import { score, profiles, calendar, checks } from "../lib/demo";
test("weights sum to 100", () =>
  expect(checks.reduce((sum, c) => sum + c[1], 0)).toBe(100));
test("repository scores", () =>
  expect(profiles.One0.missing.map(score)).toEqual([90, 80, 65]));
for (const profile of Object.values(profiles)) {
  test("activity and languages for " + profile.role, () => {
    const days = calendar(profile.streak, 26);
    expect(days.slice(-84)).toEqual(calendar(profile.streak, 12));
    expect(days.slice(-profile.streak).every((d) => d.value > 0)).toBe(true);
    expect(days.at(-profile.streak - 1)?.value).toBe(0);
    expect(profile.shares.reduce((a, b) => a + b, 0)).toBe(100);
  });
}
