# ClinicGuard

**A privacy-safe QA workbench for synthetic clinic workflows.** ClinicGuard checks operational data for impossible appointment ranges, clinician double-bookings, invoice arithmetic errors, discounts above subtotal, negative balances, and lab orders linked to unknown demo patients.

It is not an EHR, diagnostic system, or treatment recommender. It runs locally in the browser, has no backend, and ships only fictional fixtures. No real patient data is required or sent anywhere.

**Live demo:** [mihir-1304.github.io/ClinicGuard](https://mihir-1304.github.io/ClinicGuard/)

## Try it

Requires Node.js 20 or newer. There are no dependencies to install.

```sh
npm start
```

Open [http://localhost:4173](http://localhost:4173). To use another local port, set `PORT` before starting. Run the test suite with:

```sh
npm test
```

## Demo workflow

1. Select **Run workflow audit** to evaluate all four deterministic scenario packs.
2. Filter by workflow area, severity, scenario, or search text.
3. Select a finding to see the expected value, actual value, suggested assertion, and replay instructions.
4. Download the visible findings as JSON or a Markdown report.

The billing boundary fixture intentionally uses a ₹1 subtotal and ₹10 discount to demonstrate how an invalid negative balance is detected. Other fixtures exercise reversed appointment times, overlapping bookings, incorrect invoice totals, and an orphan lab order.

## Project structure

- `src/rules.js` — pure, deterministic workflow validators.
- `src/scenarios.js` — fictional records for four reproducible cases.
- `src/report.js` — Markdown report formatting.
- `src/app.js`, `index.html`, `styles.css` — browser interface.
- `test/` — built-in `node:test` coverage.
- `docs/evidence/` — Build with Codex lifecycle notes.
- `.github/workflows/` — CI checks and GitHub Pages publishing.

## Scope and safety

Rules describe simple operational invariants and are illustrative; clinics may need different policies. ClinicGuard does not determine clinical correctness, validate medical codes, or replace a billing or compliance review. Do not add real patient records to fixtures, issues, screenshots, or reports.

## Build with Codex evidence

Start with [`docs/evidence/README.md`](docs/evidence/README.md) for the Understand, Plan, Build, Test, Review, Document, Ship, and Automate notes, including capabilities and models used.

## License

MIT. See [`LICENSE`](LICENSE).
