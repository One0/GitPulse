import { expect, test } from "vitest";
import {
  calendar,
  windowUTC,
  periods,
  change,
  languages,
} from "../lib/analytics";
import { createLookup } from "../lib/github";
const monday = new Date("2026-12-21T00:00:00Z");
const { from, to } = windowUTC(monday);
function fixture(start: string) {
  return Array.from({ length: 52 }, (_, w) => ({
    contributionDays: Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.parse(start) + (w * 7 + i) * 86400000)
        .toISOString()
        .slice(0, 10),
      contributionCount: w,
    })),
  }));
}
test("UTC range includes only full weeks", () => {
  expect(from).toBe("2025-12-22T00:00:00.000Z");
  expect(to).toBe("2026-12-20T23:59:59.000Z");
  expect(windowUTC(new Date("2026-12-27T23:59:59Z"))).toEqual({ from, to });
});
test("reorders dates and rejects missing, duplicate and invalid counts", () => {
  const weeks = fixture(from);
  expect(calendar(weeks.reverse(), from)?.[0].count).toBe(0);
  expect(calendar(weeks.slice(1), from)).toBeNull();
  expect(calendar([...weeks, weeks[0]], from)).toBeNull();
  expect(calendar(null, from)).toBeNull();
  expect(calendar([{}], from)).toBeNull();
  for (const n of [-1, 1.5, 2 ** 31]) {
    weeks[0].contributionDays[0].contributionCount = n;
    expect(calendar(weeks, from)).toBeNull();
  }
});
test.each([13, 26] as const)("compares adjacent %i week periods", (width) => {
  const days = calendar(fixture(from), from)!;
  const { current, prior } = periods(days, width);
  expect(current.days.length).toBe(width * 7);
  expect(prior.weeks.at(-1)).toBe((51 - width) * 7);
  expect(current.weeks[0]).toBe((52 - width) * 7);
  expect(current.best).toBe(width - 1);
  expect(current.peak).toBe((width - 1) * 7);
  expect(current.active).toBe(width * 7);
  expect(current.streak).toBe(width * 7);
});
test("zero baselines, streak breaks and earliest tied records", () => {
  const days = calendar(fixture(from), from)!.map((d) => ({ ...d, count: 0 }));
  for (const i of [0, 1, 7, 8]) days[273 + i].count = 3;
  const { current, prior } = periods(days, 13);
  expect(current).toMatchObject({ total: 12, streak: 2, peak: 0, best: 0 });
  expect(prior.total).toBe(0);
  expect(change(12, 0, true)).toBe("No baseline");
  expect(change(0, 0, true)).toBe("0%");
  expect(change(3, 2, true)).toBe("+50%");
  expect(change(2, 3)).toBe("-1 day");
});
test("denominator excludes null and blank, ties independent of sorting", () => {
  const repos = ["Swift", null, "Go", "Go", "C", " "].map((language, i) => ({
    language,
    name: String(i),
    stars: i,
  }));
  expect(languages(repos)).toMatchObject({
    total: 4,
    groups: [
      { name: "Go", share: 50, offset: 0 },
      { name: "C", share: 25 },
      { name: "Swift", offset: 75 },
    ],
  });
  expect(languages(repos.reverse()).groups.map((g) => g.name)).toEqual([
    "Go",
    "C",
    "Swift",
  ]);
  expect(languages([]).total).toBe(0);
});
test("GraphQL uses explicit opt-in, keeps valid fields and strips extras", async () => {
  const flags: boolean[] = [];
  const request: typeof fetch = async (url, options) => {
    if (String(url).includes("/repos?")) return Response.json([]);
    if (!String(url).endsWith("graphql"))
      return Response.json({
        type: "User",
        login: "Test",
        followers: 0,
        following: 0,
        public_repos: 0,
      });
    const { variables } = JSON.parse(String(options?.body));
    flags.push(variables.activity);
    expect(variables.login).toBe("Test");
    const weeks = fixture(variables.from);
    return Response.json({
      data: {
        user: {
          repositories: { nodes: [] },
          contributionsCollection: {
            contributionCalendar: { weeks, extra: "sensitive" },
          },
        },
      },
    });
  };
  const off = await createLookup(request, "fake")("test");
  expect(off.calendar).toBeNull();
  const on = await createLookup(request, "fake", true)("test");
  expect(flags).toEqual([false, true]);
  expect(on.calendar).toHaveLength(364);
  expect(on.top).toEqual([]);
  expect(JSON.stringify(on)).not.toContain("sensitive");
});
