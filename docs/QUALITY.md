# Testing and release checks

## Before a pull request

1. Run npm ci --strict-peer-deps on Node.js 24.
2. Run npm run check. The Vitest V8 report covers lib/**/*.ts with aggregate minimums of 80% each for lines, statements, functions and branches. Open coverage/index.html to inspect missed paths.
3. Install Chromium with npx playwright install chromium and run npm run test:e2e. Playwright exercises the production build. Browser tests and UI components are outside the unit coverage denominator.
4. Review git diff --cached --check and the staged diff for secrets or generated files.

API tests use controlled responses. For changes to upstream queries, follow the [live smoke test](GITHUB.md) and record REST and authenticated GraphQL outcomes separately. Mark unavailable checks explicitly.

## Before a release

Check CI on the exact main commit. Verify mobile layout, keyboard focus, error recovery and exported SVGs in a standalone viewer. Move the relevant changelog entries to a dated version section. Review the license and sample limitations before tagging. Revert regressions through a reviewed pull request.
