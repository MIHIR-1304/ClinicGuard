# 4 · Test

## Run

```sh
npm test
```

The suite uses Node's built-in `node:test` and `node:assert/strict`; no install step is required. Tests cover the complete scenario pack, the negative-invoice reproduction, a clean dataset, overlap exclusions, and Markdown report content.

## Result

Latest pre-publish run: `node --test` — **6 tests passed, 0 failed**. CI repeats the same suite on pushes and pull requests to `main`.
