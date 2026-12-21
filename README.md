# GitPulse

[![CI](https://github.com/One0/GitPulse/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/One0/GitPulse/actions/workflows/ci.yml)
[MIT license](LICENSE) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Roadmap](docs/ROADMAP.md)

Explore a public GitHub profile and turn its repository statistics into a standalone SVG for your README.

![Aurora card showing illustrative developer statistics](docs/aurora.svg)

## Try it locally

Use Node.js 24 and npm. No token is required for public REST lookups.

```sh
git clone https://github.com/One0/GitPulse.git
cd GitPulse
npm ci --strict-peer-deps
npm run dev
```

Open [GitPulse](http://localhost:3000), search for a personal GitHub login and select **Customize card**. Pick Aurora or Console, choose English or Polish and download the SVG. Save it next to your README and paste the Markdown from Card Studio. Download a new snapshot when the underlying numbers change.

## Repository practices

Search a public profile, select a repository and click **Review repository**. Inspect the paths behind each practice and download an SVG for a completed category. Save it next to your README and copy the Markdown. The badge identifies the commit and stays static. Demo simulations use separate labels and never change a repository.

[Scoring and evidence](docs/PRACTICES.md) explains the ten checks, supported filenames, exclusions and request limits. The score measures file presence only.

## What the numbers mean

| View | Data source | Scope |
| --- | --- | --- |
| Public profile | GitHub REST | Public repository count, followers and following |
| Stars and primary languages | GitHub REST | Up to 30 recently updated owned repositories, including forks |
| Contribution pulse | Optional GitHub GraphQL | Last 13 or 26 completed UTC weeks vs the preceding equal period |
| Top stars | Optional GitHub GraphQL | Five most starred public repositories |
| Demo | Local fixtures | Calendar, streaks, badges and a simulated repository checklist |

Primary languages count repositories with a reported language. A project with no reported language contributes to the sample size only. Demo checklist scores do not measure security. The dynamic card URL in demo mode is illustrative.

For the optional ranking and activity calendar, configure the server as described in the [GitHub guide](docs/GITHUB.md). It covers cache lifetime, quotas, errors and live verification.

## Verify a change

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

The check command runs lint, type generation, TypeScript, unit tests with coverage and a production build. Playwright starts that build on port 3178. Rebuild after edits.

## Project guide

- [Architecture and data boundaries](docs/ARCHITECTURE.md)
- [Testing and release checks](docs/QUALITY.md)
- [Security reporting](SECURITY.md) and [community guidelines](CODE_OF_CONDUCT.md)
- [Polish setup guide](docs/START-PL.md)
- [Original V5 design study](docs/design/prototype.html) — download and open locally
