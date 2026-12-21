export const checks = [
  ["README", 15],
  ["License", 10],
  ["Security policy", 10],
  ["Contributing guide", 10],
  ["CI workflow", 15],
  ["Automated tests", 15],
  ["Dependabot", 10],
  ["Pull request template", 5],
  ["Issue templates", 5],
  ["Changelog", 5],
] as const;
export const tips: Record<number, string> = {
  2: "Document how to report vulnerabilities privately in SECURITY.md.",
  4: "Add a GitHub Actions workflow to run checks on pull requests.",
  5: "Add a regression test for the main user flow and run it in CI.",
  6: "Add .github/dependabot.yml to schedule dependency updates.",
  8: "Create a bug report form under .github/ISSUE_TEMPLATE/.",
};
export const profiles = {
  One0: {
    role: "Security Architect",
    level: "17   ·   4 820 XP",
    stars: 142,
    count: 18,
    prs: 86,
    streak: 24,
    languages: ["Python", "TypeScript", "Swift"],
    shares: [48, 32, 14, 6],
    repos: ["TaskFlow", "AgentForge", "SecForge"],
    missing: [[6], [2, 6], [5, 2, 6]],
  },
  "nova-dev": {
    role: "Frontend Artist",
    level: "12   ·   3 210 XP",
    stars: 315,
    count: 12,
    prs: 57,
    streak: 12,
    languages: ["TypeScript", "CSS", "JavaScript"],
    shares: [52, 26, 15, 7],
    repos: ["Prism", "Orbit", "Palette"],
    missing: [[8], [5], [4, 5]],
  },
};
export type Demo = typeof profiles.One0;
export function score(missing: number[]) {
  return 100 - missing.reduce((sum, id) => sum + checks[id][1], 0);
}
export function average(d: Demo) {
  return Math.round(
    d.missing.reduce((sum, m) => sum + score(m), 0) / d.repos.length,
  );
}
export function calendar(streak: number, weeks: number) {
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const offset = weeks * 7 - 1 - i;
    const seed = (offset * offset * 37 + offset * 11 + streak * 31) % 101;
    const value =
      offset < streak
        ? 1 + (seed % 9)
        : offset === streak
          ? 0
          : Math.floor((seed * seed) / 1021);
    return {
      date: new Date(Date.UTC(2026, 11, 20 - offset))
        .toISOString()
        .slice(0, 10),
      value,
    };
  });
}
