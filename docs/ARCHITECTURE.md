# Architecture

ClinicGuard is a static browser interface over pure JavaScript rule evaluation. Its local server only serves files; it does not accept write requests or retain user data.

```text
index.html + styles.css
        │
        ▼
src/app.js ──────── src/scenarios.js
    │                    │
    ├── src/rules.js ◄───┘
    │
    └── src/report.js ──> JSON / Markdown download

test/*.test.js ───────> pure modules (node:test)
GitHub Actions ───────> tests → GitHub Pages artifact → deploy
```

The fixtures are static and synthetic. `auditClinic()` accepts ordinary arrays and returns findings without mutating records or touching a network. The browser owns only transient filter and selection state.
