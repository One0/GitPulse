import { LookupError } from "../../../lib/github";
import { repositoryLookup } from "../../../lib/repository";
const lookup = repositoryLookup(fetch);
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json(
      await lookup(query.get("owner") ?? "", query.get("repo") ?? ""),
      { headers },
    );
  } catch (error) {
    if (!(error instanceof LookupError)) throw error;
    return Response.json(
      { error: error.message },
      { status: error.status, headers },
    );
  }
}
