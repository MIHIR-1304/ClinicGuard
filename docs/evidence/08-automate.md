# 8 · Automate

## Continuous checks

`.github/workflows/ci.yml` runs the Node test suite on pushes and pull requests targeting `main`.

## Continuous deployment

`.github/workflows/pages.yml` builds a Pages artifact from the static project on every push to `main` and supports manual dispatch. It uses GitHub's official Pages actions and the minimum contents/pages/id-token permissions needed for deployment.

## Verification

After the first push, inspect both workflow runs and confirm the Pages URL before marking this stage complete. Do not treat a successful local test as proof of a successful deployment.
