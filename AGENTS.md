# Repository Guidelines

## Project Structure

ClinicGuard is a static, dependency-free web app. `index.html` and `styles.css` provide the interface; `src/` contains synthetic fixtures, pure workflow rules, and report formatting. `test/` uses Node's built-in test runner. `docs/evidence/` records the eight Build with Codex stages. `.github/workflows/` runs tests and publishes GitHub Pages.

## Run and Test

- `npm start` serves the app locally at `http://localhost:4173` (override with `PORT`).
- `npm test` runs the rule and report tests with `node:test`.
- No install step is needed; there are no runtime or development dependencies.

## Contribution Style

Use native JavaScript modules, two-space indentation, semicolons, single quotes, and descriptive camelCase names. Keep rule evaluation pure and deterministic in `src/rules.js`; put browser interaction in `src/app.js`. Add or update a test for every rule change. Keep fixtures synthetic and avoid real patient data, credentials, or external services.

## Review Checklist

Before a change is ready, run `npm test`, verify the main workflow at desktop and mobile widths, and confirm Markdown/JSON exports contain only the selected synthetic findings. Do not describe ClinicGuard as a clinical decision tool: it checks operational data consistency only.

## Commits and Pull Requests

Use short imperative subjects, such as `Add appointment overlap rule`. Pull requests should explain the rule or UI change, include test results, and attach a screenshot for visible changes.
