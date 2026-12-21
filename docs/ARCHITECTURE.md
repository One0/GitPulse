# Architecture

GitPulse is one Next.js application. The browser owns presentation and export. The server owns GitHub credentials, upstream validation and request limits.

```mermaid
flowchart TD
  Search[Profile search] --> Route[GET /api/profile]
  Route --> Lookup[Lookup cache and quota]
  Lookup --> REST[GitHub REST]
  Lookup --> Graph[Optional ranking and calendar]
  REST --> Validation[Public data validation]
  Graph --> Validation
  Validation --> Profile[Public profile]
  Profile --> Studio[Card Studio]
  Demo[Local fixtures] --> Studio
  Profile --> Review[On-demand public file review]
  Review --> Evidence[Commit-pinned evidence]
  Evidence --> Badge[Static practice badge]
  Studio --> Export[SVG and Markdown]
```

## Boundaries

- [Workspace](../app/page.tsx) selects either fixtures or a public snapshot. A failed lookup leaves the last view intact.
- [Route handler](../app/api/profile/route.ts) reads the optional token and returns a limited error response with no-store caching.
- [GitHub adapter](../lib/github.ts) validates the login, owner, visibility and counters. It coalesces identical requests. GraphQL failure leaves the REST results available.
- [Renderer](../lib/card.ts) creates the same SVG for preview and download. Public mode omits demo scores, ranks and streaks.

- [Repository review](../lib/repository.ts) uses anonymous requests and projects a complete Git tree to ten paths. [Practice rules](../lib/practices.ts) are shared with the demo.

## Deployment trade-offs

A process-local cache avoids an external storage dependency. Workers have separate caches and quotas. A busy client can exhaust the shared process budget. Add shared traffic controls before public deployment.

The browser downloads a static card. Profiles may change between the two upstream requests. The sample and public count can therefore differ even for smaller accounts.
