# 3 · Build

## Implementation

`src/scenarios.js` holds four synthetic packs. `src/rules.js` contains six deterministic checks for appointment ordering, clinician overlap, discount cap, invoice reconciliation, negative balances, and lab-to-patient linkage. `src/app.js` renders filters, findings, metrics, detail, and download actions. `src/report.js` formats the Markdown export.

## Product details

The interface uses responsive CSS, semantic controls, keyboard-operable finding buttons, reduced-motion support, and no external runtime dependencies. It contains a clear non-clinical scope notice.

## Data flow

Fixtures are evaluated in memory. The app makes no API calls. Exports are generated in the browser from the currently visible synthetic findings.
