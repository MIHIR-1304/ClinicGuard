# 2 · Plan

## MVP

Build a dependency-free, static workbench with four deterministic scenario packs, six operational rules, searchable/filterable findings, a detail/replay panel, and JSON/Markdown exports.

## Design choices

- Keep all computation in pure functions so the rules can run in Node tests and the browser.
- Keep synthetic fixtures separate from rule logic.
- Use a tiny local static server for setup; GitHub Pages can serve the same files.
- Avoid accounts, APIs, backend storage, and real patient records.

## Acceptance checks

The over-discount case must report the ₹10 discount against a ₹1 subtotal and the resulting −₹9 balance. Valid records should produce no findings. The audit and exports must be deterministic apart from report timestamps.
