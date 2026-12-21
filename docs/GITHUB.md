# GitHub integration

GET /api/profile?login=One0 uses the public GitHub REST endpoints /users/{login} and /users/{login}/repos. Two requests run in parallel. The endpoint accepts personal accounts, with ASCII logins of 1–39 characters and single internal hyphens. No search suggestions or organization support.

When GITPULSE_GITHUB_TOKEN is set, the server also requests the five most starred public repositories owned by the user via GraphQL. A failed ranking returns a null top field. The dashboard keeps the REST results. Never use a NEXT_PUBLIC_ variable for credentials. Do not share token values or commit .env.local.

## Runtime limits

Each upstream call times out after six seconds. One process caches up to 100 successful snapshots for five minutes and shares concurrent lookups. The process permits 20 cache misses per minute across all clients. Cache and throttle state do not persist across workers or cold starts. Add shared abuse controls before a public deployment. Upstream GitHub quotas also apply.

400 means invalid login or unsupported account. 404 means missing user. 429 includes Retry-After in seconds. 502 covers upstream errors, denied access or invalid data. Errors keep the previous on-screen profile. The endpoint sends Cache-Control no-store.

## Live smoke check

Run npm run dev. In another terminal run

```sh
curl -fsS 'http://localhost:3000/api/profile?login=One0' | node -e '
let s="";
process.stdin.on("data",c=>s+=c).on("end",()=>{
 const p=JSON.parse(s);
 if(p.login!=="One0" || !Array.isArray(p.repos) || p.repos.length>30) process.exit(1);
 console.log(p.login,p.count,p.repos.length,p.top===null?"REST only":"GraphQL OK");
})'
```

Open the dashboard, search One0 and compare the sample with the returned list. Download the SVG and verify the login and sample labels. Repeat with the optional token and expect GraphQL OK. Test Demo to restore fixture controls.

CI uses synthetic responses for predictable results and requires no credentials. It does not validate live connectivity or the upstream GraphQL schema.
