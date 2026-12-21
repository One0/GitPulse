import { expect, test, vi } from "vitest";
import { createLookup } from "../lib/github";
import { generate, defaults } from "../lib/card";
const user = {
  login: "Test",
  type: "User",
  followers: 4,
  following: 5,
  public_repos: 42,
};
const repo = {
  name: "kit",
  owner: user,
  private: false,
  language: "Swift",
  stargazers_count: 18,
};
function fixture(items: unknown = [repo], graph: unknown = {}) {
  return vi.fn(async (url: RequestInfo | URL) =>
    Response.json(
      String(url).endsWith("graphql")
        ? graph
        : String(url).includes("/repos?")
          ? items
          : user,
    ),
  );
}
test.each(["", "-bad", "foo--bar", "../x", "x?y", "a".repeat(40)])(
  "rejects invalid login %s",
  async (login) => {
    const fetcher = fixture();
    await expect(createLookup(fetcher)(login)).rejects.toMatchObject({
      status: 400,
    });
    expect(fetcher).not.toHaveBeenCalled();
  },
);
test("coalesces requests and caches case-insensitively", async () => {
  const f = fixture(),
    get = createLookup(f);
  const [data] = await Promise.all([get("test"), get("TEST")]);
  await get("Test");
  expect(f).toHaveBeenCalledTimes(2);
  expect(data.count).toBe(42);
  expect(data.top).toBeNull();
  const svg = generate(defaults, data).svg;
  expect(svg).toContain("Stars in sample");
  expect(svg).not.toMatch(/DEMO|Security Architect|Python|78\/100|One0/);
});
test("rejects private repositories", async () => {
  await expect(
    createLookup(fixture([{ ...repo, private: true }]))("test"),
  ).rejects.toMatchObject({ status: 502 });
});
test("handles graphql and never returns token", async () => {
  const get = createLookup(
    fixture([], { data: { user: { repositories: { nodes: [repo] } } } }),
    "fake-secret",
  );
  const data = await get("test");
  expect(data.top?.[0].stars).toBe(18);
  expect(JSON.stringify(data)).not.toContain("fake-secret");
});
test("optional graph errors leave REST intact", async () =>
  expect(
    (await createLookup(fixture([], { errors: [{}] }), "token")("test")).top,
  ).toBeNull());
test("handles 404", async () => {
  await expect(
    createLookup(async () => new Response(null, { status: 404 }))("none"),
  ).rejects.toMatchObject({ status: 404 });
});
test("honors upstream cooldown", async () => {
  const f = vi.fn(
    async () =>
      new Response(null, { status: 429, headers: { "retry-after": "90" } }),
  );
  const get = createLookup(f);
  await expect(get("test")).rejects.toMatchObject({ status: 429, retry: 90 });
  await expect(get("other")).rejects.toMatchObject({ status: 429 });
  expect(f).toHaveBeenCalledTimes(2);
});
test("access denial is distinct from quota exhaustion", async () => {
  const get = createLookup(async () => new Response(null, { status: 403 }));
  await expect(get("test")).rejects.toMatchObject({ status: 502 });
});
test("refreshes expired snapshots", async () => {
  vi.useFakeTimers();
  try {
    const f = fixture(),
      get = createLookup(f);
    await get("test");
    vi.advanceTimersByTime(300001);
    await get("test");
    expect(f).toHaveBeenCalledTimes(4);
  } finally {
    vi.useRealTimers();
  }
});
test("rejects malformed user counters", async () => {
  const get = createLookup(async (url) =>
    Response.json(
      String(url).includes("/repos?") ? [] : { ...user, followers: -1 },
    ),
  );
  await expect(get("test")).rejects.toMatchObject({ status: 502 });
});
test("limits unique lookups but serves a cached profile", async () => {
  const fetcher = vi.fn(async (url: RequestInfo | URL) => {
    const login = new URL(String(url)).pathname.split("/")[2];
    return Response.json(
      String(url).includes("/repos?") ? [] : { ...user, login },
    );
  });
  const get = createLookup(fetcher);
  for (let i = 0; i < 20; i++) await get("dev" + i);
  await expect(get("dev20")).rejects.toMatchObject({ status: 429 });
  await expect(get("dev0")).resolves.toMatchObject({ login: "dev0" });
  expect(fetcher).toHaveBeenCalledTimes(40);
});
test("drops failed requests without exposing upstream details", async () => {
  const f = fixture();
  f.mockRejectedValueOnce(new Error("fake-secret"));
  const get = createLookup(f);
  await expect(get("test")).rejects.toMatchObject({
    status: 502,
    message: "Cannot reach GitHub. Try again later.",
  });
  await expect(get("test")).resolves.toMatchObject({ login: "Test" });
});
test("falls back to REST when GraphQL is unavailable", async () => {
  const get = createLookup(
    async (url) =>
      String(url).endsWith("graphql")
        ? new Response(null, { status: 503 })
        : fixture()(url),
    "test-token",
  );
  await expect(get("test")).resolves.toMatchObject({
    top: null,
    login: "Test",
  });
});
