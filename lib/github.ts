import { calendar, windowUTC } from "./analytics";
import { validLogin, type Profile, type Repo } from "./profile";

export class LookupError extends Error {
  constructor(
    public status: number,
    message: string,
    public retry = 0,
  ) {
    super(message);
  }
}
function malformed(): never {
  throw new LookupError(502, "Invalid GitHub response. Please retry.");
}
function record(x: unknown): Record<string, unknown> {
  if (!x || typeof x !== "object" || Array.isArray(x)) return malformed();
  return x as Record<string, unknown>;
}
function count(x: unknown) {
  return typeof x === "number" && Number.isSafeInteger(x) && x >= 0
    ? x
    : malformed();
}
function repositories(input: unknown, login: string): Repo[] {
  if (!Array.isArray(input)) return malformed();
  return input.map((value) => {
    const r = record(value);
    if (
      r.private !== false ||
      typeof r.name !== "string" ||
      !/^[a-z0-9_.-]{1,100}$/i.test(r.name) ||
      [".", ".."].includes(r.name) ||
      String(record(r.owner).login).toLowerCase() !== login.toLowerCase()
    )
      return malformed();
    const language = r.language ?? null;
    if (language !== null && typeof language !== "string") return malformed();
    return { name: r.name, stars: count(r.stargazers_count), language };
  });
}
const query = `query Profile($login:String!,$from:DateTime!,$to:DateTime!,$activity:Boolean!){
 user(login:$login){
 contributionsCollection(from:$from,to:$to) @include(if:$activity){
 contributionCalendar{weeks{contributionDays{date contributionCount}}}
 }
 repositories(first:5,privacy:PUBLIC,ownerAffiliations:[OWNER],orderBy:{field:STARGAZERS,direction:DESC}){
 nodes{name private:isPrivate owner{login} stargazers_count:stargazerCount}
 }}}`;
const limit = () =>
  new LookupError(429, "Request limit reached. Try again later.", 60);
export function createLookup(
  request: typeof fetch,
  token?: string,
  activity = false,
) {
  const cache = new Map<string, { expires: number; value: Promise<Profile> }>();
  let reset = 0,
    used = 0,
    blocked = 0;
  async function json(path: string, body?: string): Promise<unknown> {
    const res = await request("https://api.github.com/" + path, {
      method: body ? "POST" : "GET",
      body,
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "GitPulse",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.status === 404)
      throw new LookupError(404, "User not found. Check the GitHub username.");
    if (
      res.status === 403 &&
      !res.headers.has("retry-after") &&
      res.headers.get("x-ratelimit-remaining") !== "0"
    )
      throw new LookupError(
        502,
        "GitHub denied access. Check server configuration.",
      );
    if (res.status === 429 || res.status === 403) {
      const seconds =
        Number(res.headers.get("retry-after")) ||
        Number(res.headers.get("x-ratelimit-reset")) - Date.now() / 1000;
      const retry = Math.ceil(
        Math.max(1, Math.min(seconds > 0 ? seconds : 60, 3600)),
      );
      if (!body) blocked = Date.now() + retry * 1000;
      throw new LookupError(
        429,
        "GitHub limited requests. Try again later.",
        retry,
      );
    }
    if (!res.ok)
      throw new LookupError(
        502,
        "GitHub unavailable. Check server configuration or retry.",
      );
    return res.json();
  }
  async function load(key: string): Promise<Profile> {
    const [raw, items] = await Promise.all([
      json("users/" + key),
      json("users/" + key + "/repos?type=owner&sort=updated&per_page=30"),
    ]);
    const u = record(raw);
    if (
      typeof u.login !== "string" ||
      !validLogin(u.login) ||
      u.login.toLowerCase() !== key
    )
      return malformed();
    if (u.type !== "User")
      throw new LookupError(
        400,
        "Enter a personal account, not an organization.",
      );
    const login = u.login,
      repos = repositories(items, login);
    let top: Repo[] | null = null;
    let days: Profile["calendar"] = null;
    if (token) {
      const range = windowUTC(new Date());
      try {
        const result = record(
          await json(
            "graphql",
            JSON.stringify({ query, variables: { login, ...range, activity } }),
          ),
        );
        const user = record(record(result.data).user);
        if (activity && user.contributionsCollection) {
          const collection = record(user.contributionsCollection);
          if (collection.contributionCalendar)
            days = calendar(
              record(collection.contributionCalendar).weeks,
              range.from,
            );
        }
        top = repositories(record(user.repositories).nodes, login);
      } catch {
        /* Optional enrichment. REST data remains useful during GraphQL outages. */
      }
    }
    return {
      login,
      repos,
      top,
      calendar: days,
      count: count(u.public_repos),
      followers: count(u.followers),
      following: count(u.following),
      sampledAt: new Date().toISOString(),
    };
  }
  return async (login: string) => {
    if (!validLogin(login))
      throw new LookupError(400, "Enter a valid GitHub username.");
    const key = login.toLowerCase(),
      now = Date.now();
    const hit = cache.get(key);
    if (hit && hit.expires > now) return hit.value;
    if (now < blocked)
      throw new LookupError(
        429,
        "GitHub limited requests. Try again later.",
        Math.ceil((blocked - now) / 1000),
      );
    if (now >= reset) {
      used = 0;
      reset = now + 60000;
    }
    if (++used > 20) throw limit();
    if (cache.size >= 100) cache.delete(cache.keys().next().value!);
    const value = load(key);
    cache.set(key, { value, expires: now + 300000 });
    try {
      return await value;
    } catch (error) {
      cache.delete(key);
      if (error instanceof LookupError) throw error;
      throw new LookupError(502, "Cannot reach GitHub. Try again later.");
    }
  };
}
