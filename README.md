# GitPulse

Design a developer profile card, download a standalone SVG and embed it in a GitHub README.

![Aurora card with illustrative data](docs/aurora.svg)

**Mission 002 · Aurora Console** — Next.js App Router, React, strict TypeScript and Tailwind CSS. All numbers are fixtures. No login, API keys or database required.

## Run locally

Use Node.js 24 and npm. From the project root run

```sh
npm ci --strict-peer-deps
npm run dev
```

Open the [dashboard](http://localhost:3000). Select a repository and explore its checklist. Changes in the dialog are hypothetical and reset on reopening. Use arrow keys on the calendar to move by day or week. Open Card Studio to export the selected profile. Choose a demo profile, switch between Aurora and Console, try Polish labels and toggle any of six fields. Download the SVG next to your README and paste the generated local Markdown. Download again after changing settings. The file is a static snapshot.

The Dynamic URL option illustrates a future integration using example.com. It will not serve a card. The [V5 reference](http://localhost:3000/prototype.html) includes a standalone dashboard mockup. Its settings are independent of the React app.

## Verify

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

The check command runs ESLint, Next.js type generation, TypeScript, Vitest and a production build. Playwright starts that build on port 3178. Rebuild after edits. CI runs the same checks on pull requests and pushes to main.

## Implementation

- [Workspace](app/page.tsx) shares profile and card settings across views until reload. [Dashboard](app/dashboard.tsx) uses [demo fixtures](lib/demo.ts). The activity calendar is simulated and the stat bars are decorative.

- [Studio](app/studio.tsx) manages local controls, downloads and clipboard actions.
- [Card generator](lib/card.ts) derives a single SVG for both the preview and download. A closed set of fixture values supplies the text. Repository health is the rounded mean of three sample scores.
- [Unit tests](tests/card.test.ts) cover rendering, visibility and link options. [Browser tests](e2e/studio.spec.ts) verify downloads and controls.
- [Roadmap](docs/ROADMAP.md) tracks work remaining before v1.

See [contributing](CONTRIBUTING.md) and [security](SECURITY.md). Licensed under the [MIT License](LICENSE).
