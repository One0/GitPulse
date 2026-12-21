import { inspect, type Evidence } from "./practices";
import { validLogin } from "./profile";
import { LookupError } from "./github";

const digest = (v: unknown): v is string =>
  typeof v === "string" && /^[a-f0-9]{40}$/.test(v);
export function repositoryLookup(request: typeof fetch) {
  const cache = new Map<string, { until: number; value: Promise<Evidence> }>();
  let reset = 0,
    used = 0;
  async function read(path: string) {
    const response = await request("https://api.github.com/repos/" + path, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "GitPulse",
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(7000),
    });
    if (response.status === 403 || response.status === 429)
      throw new LookupError(429, "GitHub request limit reached. Try later.");
    if ([404, 409].includes(response.status))
      throw new LookupError(404, "Public repository or commit unavailable.");
    if (!response.ok || !response.body) throw Error();
    const reader = response.body.getReader(),
      decoder = new TextDecoder();
    let size = 0,
      text = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 4000000) {
        await reader.cancel();
        throw Error();
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  }
  async function load(key: string): Promise<Evidence> {
    const head = await read(key + "/commits/HEAD");
    const sha = head.commit?.tree?.sha;
    if (!digest(head.sha) || !digest(sha)) throw Error();
    const tree = await read(key + "/git/trees/" + sha + "?recursive=1");
    if (tree.truncated !== false || tree.sha !== sha) throw Error();
    return { commit: head.sha, paths: inspect(tree.tree) };
  }
  return async (owner: string, name: string) => {
    if (
      !validLogin(owner) ||
      !/^[a-z0-9._-]{1,100}$/i.test(name) ||
      [".", ".."].includes(name)
    )
      throw new LookupError(400, "Invalid repository.");
    const key = (owner + "/" + name).toLowerCase(),
      now = Date.now(),
      hit = cache.get(key);
    if (hit && hit.until > now) return hit.value;
    if (now >= reset) {
      reset = now + 60000;
      used = 0;
    }
    if (++used > 8)
      throw new LookupError(429, "Too many reviews. Try again in a minute.");
    if (cache.size >= 64) cache.delete(cache.keys().next().value!);
    const value = load(key).catch((error) => {
      cache.delete(key);
      if (error instanceof LookupError) throw error;
      throw new LookupError(
        502,
        "Complete file list unavailable. No score calculated.",
      );
    });
    cache.set(key, { until: now + 300000, value });
    return value;
  };
}
