# Repository practices

Choose **Review repository** on a public profile. GitPulse looks up the default branch head and requests its recursive Git tree. Each match links to the file at that commit. The first matching path earns the full weight once. Overlapping badges add no extra points.

| Category | Check | Points |
| --- | --- | ---: |
| Documentation | README | 15 |
| Documentation | LICENSE, LICENCE or COPYING | 10 |
| Build and tests | YAML workflow in .github/workflows | 15 |
| Build and tests | JS/TS test or spec, Python test or Go test | 15 |
| Collaboration | CONTRIBUTING.md | 10 |
| Collaboration | Pull request template | 5 |
| Collaboration | Issue template other than config.yml or config.yaml | 5 |
| Maintenance | SECURITY.md | 10 |
| Maintenance | .github/dependabot.yml or .yaml | 10 |
| Release notes | CHANGELOG | 5 |

Only nonempty regular files count. Symlinks, submodules and paths inside node_modules, vendor or dist are ignored. See [the exact filename rules](../lib/practices.ts). A custom filename can be missed. File names cannot demonstrate passing tests, legal validity, code quality or security. This is not a security audit. Levels start at 0, 50, 75 and 100. Full checklist requires all ten checks.

The demo provides simulated paths. Edits affect only the current preview. Switching repository resets the simulation. Live results are read-only. Exported badges are editable static images, not attestations.

## API and verification

GET /api/practices?owner=One0&repo=GitPulse uses two anonymous GitHub REST requests on a cache miss. The server never forwards the profile token. Upstream quotas are shared by IP. Per process, up to 64 results are cached for five minutes with eight misses per minute. Each request has a seven-second timeout and a 4 MB response limit. Large or truncated trees do not receive a score.

With the development server running, check a live response locally.

```sh
curl -fsS 'http://localhost:3000/api/practices?owner=One0&repo=GitPulse' | node -e '
let s=""
process.stdin.on("data",c=>s+=c).on("end",()=>{
 const {commit,paths}=JSON.parse(s)
 if(!/^[a-f0-9]{40}$/.test(commit)||!Array.isArray(paths)||paths.length!==10) process.exit(1)
 console.log(commit,paths.filter(Boolean).length,"of 10 paths")
})'
```

Open an evidence link and compare the commit. Try another repository and confirm old paths disappear. Invalid names return 400, missing or empty repositories 404, rate or access limits 429 and incomplete responses 502. CI uses fixtures and does not check live GitHub availability.
