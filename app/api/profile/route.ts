import { createLookup, LookupError } from "../../../lib/github";
const lookup = createLookup(
  fetch,
  process.env.GITPULSE_GITHUB_TOKEN,
  process.env.GITPULSE_ACTIVITY === "true",
);
export async function GET(request: Request) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  try {
    const login = new URL(request.url).searchParams.get("login") ?? "";
    return Response.json(await lookup(login), { headers });
  } catch (error) {
    const e =
      error instanceof LookupError
        ? error
        : new LookupError(502, "Lookup failed.");
    if (e.retry) headers.set("Retry-After", String(e.retry));
    return Response.json({ error: e.message }, { status: e.status, headers });
  }
}
