import { test, expect, vi } from "vitest";
import {
  rules,
  inspect,
  score,
  level,
  badgeFile,
  badges,
} from "../lib/practices";
import { repositoryLookup } from "../lib/repository";
const blob = (path: string) => ({
  type: "blob",
  path,
  size: 12,
  mode: "100644",
});
const complete = rules.map(([, file]) => blob(file));
const sha = "a".repeat(40),
  commit = "b".repeat(40);
const head = { sha: commit, commit: { tree: { sha } } };
const tree = { sha, truncated: false, tree: complete };
test("every documented example matches and six badges share ten weights", () => {
  expect(inspect(complete)).toEqual(complete.map((b) => b.path));
  expect(score(badges[5][1])).toBe(0);
  expect(score([])).toBe(100);
  expect([0, 49, 50, 74, 75, 99, 100].map(level)).toEqual([
    "Initial",
    "Initial",
    "Developing",
    "Developing",
    "Advanced",
    "Advanced",
    "Complete",
  ]);
});
test("ignores placeholders, symlinks, submodules, dependencies and empty files", () => {
  const files = [
    blob(".github/ISSUE_TEMPLATE/config.yml"),
    blob("vendor/a.test.ts"),
    blob("node_modules/x.spec.js"),
    { ...blob("LICENSE"), size: 0 },
    { ...blob("README.md"), mode: "120000" },
    { ...blob("SECURITY.md"), type: "commit" },
    blob("../x.test.ts"),
  ];
  expect(inspect(files)).toEqual(Array(10).fill(null));
  expect(inspect([blob("src/sub/test_core.py")])[5]).toBe(
    "src/sub/test_core.py",
  );
  expect(() => badgeFile("repo", 0, "<bad>")).toThrow();
  expect(() => inspect([{ type: "blob", path: "README.md" }])).toThrow();
  expect(() => inspect(null)).toThrow();
  expect(() => inspect([{}])).toThrow();
});
test("snapshot and demo labels, safe SVG and local Markdown", () => {
  for (const [i, [name]] of badges.entries()) {
    const demo = badgeFile("A/<bad>", i);
    expect(demo.svg).toContain("DEMO");
    expect(demo.svg).not.toContain("<bad>");
    expect(demo.markdown).toContain(demo.file);
    const live = badgeFile("a/" + "b".repeat(50), i, commit);
    expect(live.svg).toContain("SNAPSHOT bbbbbbb");
    expect(live.svg).toContain(name);
    expect(live.file).not.toBe(demo.file);
  }
});
test("coalesces anonymous reads and pins the evidence to a commit", async () => {
  const fetcher = vi.fn(
    async (url: RequestInfo | URL, options?: RequestInit) => {
      expect(new Headers(options?.headers).has("authorization")).toBe(false);
      expect(options?.redirect).toBe("error");
      return Response.json(String(url).endsWith("HEAD") ? head : tree);
    },
  );
  const lookup = repositoryLookup(fetcher);
  const [a, b] = await Promise.all([
    lookup("One0", "GitPulse"),
    lookup("one0", "gitpulse"),
  ]);
  expect(a).toEqual({ commit, paths: complete.map((b) => b.path) });
  expect(b).toEqual(a);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(fetcher.mock.calls[1][0]).toBe(
    "https://api.github.com/repos/one0/gitpulse/git/trees/" +
      sha +
      "?recursive=1",
  );
});
test.each(["..", ".", "a/b", "a?b", ""])(
  "rejects bad names %s",
  async (name) => {
    await expect(repositoryLookup(vi.fn())("One0", name)).rejects.toMatchObject(
      { status: 400 },
    );
  },
);
test.each([403, 429, 404, 409, 500])("upstream %i", async (status) => {
  const lookup = repositoryLookup(async () => new Response(null, { status }));
  await expect(lookup("One0", "GitPulse")).rejects.toMatchObject({
    status: status === 500 ? 502 : status === 403 || status === 429 ? 429 : 404,
  });
});
test.each([
  { ...tree, truncated: true },
  { ...tree, sha: commit },
  { ...tree, tree: null },
])("partial data has no score", async (result) => {
  const lookup = repositoryLookup(async (url) =>
    Response.json(String(url).endsWith("HEAD") ? head : result),
  );
  await expect(lookup("One0", "GitPulse")).rejects.toMatchObject({
    status: 502,
  });
});
test("rejects oversized or malformed responses, evicts failures and limits retries", async () => {
  const fetcher = vi
    .fn(async () => Response.json({}))
    .mockResolvedValueOnce(new Response("x".repeat(4000001)));
  const lookup = repositoryLookup(fetcher);
  for (let i = 0; i < 8; i++)
    await expect(lookup("One0", "GitPulse")).rejects.toMatchObject({
      status: 502,
    });
  await expect(lookup("One0", "GitPulse")).rejects.toMatchObject({
    status: 429,
  });
  expect(fetcher).toHaveBeenCalledTimes(8);
});
