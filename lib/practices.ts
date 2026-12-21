export const checks = [
  ["README file", 15],
  ["License file", 10],
  ["Security policy", 10],
  ["Contributing guide", 10],
  ["Workflow file", 15],
  ["Test files", 15],
  ["Dependabot config", 10],
  ["Pull request template", 5],
  ["Issue templates", 5],
  ["Changelog", 5],
] as const;
export function score(missing: number[]) {
  return 100 - missing.reduce((sum, id) => sum + checks[id][1], 0);
}
export const badges: readonly [string, number[], string, string][] = [
  [
    "Documentation",
    [0, 1],
    "#60ead8",
    "M21 27Q31 24 40 30Q49 24 59 27V53Q50 50 40 56Q30 50 21 53ZM40 30V56",
  ],
  ["Build and tests", [4, 5], "#bda3ff", "M20 39L33 52L60 25M42 53H58"],
  [
    "Collaboration",
    [3, 7, 8],
    "#83bdff",
    "M27 29a5 5 0 1 0 0 .1M53 29a5 5 0 1 0 0 .1M27 34V41H53V34M40 41V55M35 55H45",
  ],
  [
    "Maintenance",
    [2, 6],
    "#ffb982",
    "M40 18L57 25V39Q55 53 40 61Q25 53 23 39V25ZM32 39L38 45L49 32",
  ],
  [
    "Release notes",
    [9],
    "#f59eda",
    "M23 39A17 17 0 1 1 27 51M22 28V40H33M40 29V41L48 46",
  ],
  [
    "Full checklist",
    checks.map((_, i) => i),
    "#ffda78",
    "M40 18L46 32L62 34L50 45L54 61L40 52L26 61L30 45L18 34L34 32Z",
  ],
];
export const rules: [RegExp, string, string][] = [
  [
    /^(?:\.github\/|docs\/)?readme(?:\.(?:md|rst|txt|adoc))?$/i,
    "README.md",
    "Document setup and a working example.",
  ],
  [
    /^(?:license|licence|copying)(?:\.(?:md|txt|rst))?$/i,
    "LICENSE",
    "Explain the terms for reuse.",
  ],
  [
    /^(?:\.github\/|docs\/)?security\.md$/i,
    "SECURITY.md",
    "Describe private reporting channels.",
  ],
  [
    /^(?:\.github\/|docs\/)?contributing\.md$/i,
    "CONTRIBUTING.md",
    "Explain local setup and pull requests.",
  ],
  [
    /^\.github\/workflows\/[^/]+\.ya?ml$/,
    ".github/workflows/ci.yml",
    "Check workflow triggers and the latest run.",
  ],
  [
    /(?:^|\/)(?:[^/]+\.(?:test|spec)\.[cm]?[jt]sx?|test_[^/]+\.py|[^/]+_test\.(?:py|go))$/,
    "tests/profile.test.ts",
    "Review assertions for key user flows.",
  ],
  [
    /^\.github\/dependabot\.ya?ml$/,
    ".github/dependabot.yml",
    "Review ecosystems and update schedules.",
  ],
  [
    /^(?:\.github\/|docs\/)?pull_request_template(?:\/[^/]+)?\.(?:md|txt)$/i,
    ".github/pull_request_template.md",
    "Ask how the change was tested.",
  ],
  [
    /^(?:\.github\/|docs\/)?issue_template(?:\/[^/]+)?\.(?:md|ya?ml)$/i,
    ".github/ISSUE_TEMPLATE/bug.yml",
    "Request steps to reproduce bugs.",
  ],
  [
    /^(?:docs\/)?changelog(?:\.(?:md|rst|txt))?$/i,
    "CHANGELOG.md",
    "List user-facing changes by release.",
  ],
];
export type Evidence = { commit: string; paths: (string | null)[] };
export function inspect(tree: unknown): (string | null)[] {
  if (!Array.isArray(tree)) throw Error("Invalid tree");
  const paths: string[] = [];
  for (const entry of tree) {
    if (
      typeof entry?.path !== "string" ||
      !["blob", "tree", "commit"].includes(entry.type)
    )
      throw Error("Invalid entry");
    if (
      entry.type === "blob" &&
      (!Number.isSafeInteger(entry.size) ||
        entry.size < 0 ||
        typeof entry.mode !== "string")
    )
      throw Error("Invalid file");
    if (
      entry.type === "blob" &&
      ["100644", "100755"].includes(entry.mode) &&
      entry.size > 0 &&
      !entry.path.split("/").some((x: string) => !x || x === ".." || x === ".")
    )
      paths.push(entry.path);
  }
  return rules.map(
    ([pattern], i) =>
      paths.find(
        (path) =>
          pattern.test(path) &&
          !(i === 8 && /\/config\.ya?ml$/i.test(path)) &&
          !/(^|\/)(node_modules|vendor|dist)\//.test(path),
      ) ?? null,
  );
}
export function level(n: number) {
  return n === 100
    ? "Complete"
    : n >= 75
      ? "Advanced"
      : n >= 50
        ? "Developing"
        : "Initial";
}
export function badgeFile(repo: string, index: number, commit?: string) {
  const [title, , , path] = badges[index];
  if (commit !== undefined && !/^[a-f0-9]{40}$/.test(commit))
    throw Error("Invalid snapshot");
  const label = commit ? "SNAPSHOT " + commit.slice(0, 7) : "DEMO";
  const safe = repo.replace(/[^a-zA-Z0-9._/-]/g, "-");
  const file =
    "gitpulse-" +
    safe.replaceAll("/", "-") +
    "-" +
    index +
    "-" +
    (commit?.slice(0, 7) ?? "demo") +
    ".svg";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="370" height="112" viewBox="0 0 370 112"><title>GitPulse · ${title} · ${label}</title><rect width="370" height="112" rx="18" fill="#121622"/><rect x="14" y="20" width="72" height="72" rx="18" fill="#23293f"/><path transform="translate(10 16)" stroke="${badges[index][2]}" stroke-width="3" stroke-linejoin="round" fill="none" d="${path}"/><g font-family="Arial,sans-serif" fill="#f6f7ff"><text x="102" y="31" font-size="12" fill="#65ebd7">GITPULSE · ${label}</text><text x="102" y="63" font-size="22" font-weight="bold">${title}</text><text x="102" y="87" font-size="13">${safe.length > 30 ? safe.slice(0, 29) + "…" : safe}</text></g></svg>`;
  return {
    file,
    svg,
    markdown: `![GitPulse · ${title} · ${label}](./${file})`,
  };
}
