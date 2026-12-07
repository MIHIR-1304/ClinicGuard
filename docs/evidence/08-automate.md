# 8 · Automate

## Continuous checks

`.github/workflows/ci.yml` runs the Node test suite on pushes and pull requests targeting `main`.

## Continuous deployment

`.github/workflows/pages.yml` builds a Pages artifact from the static project on every push to `main` and supports manual dispatch. It uses GitHub's official Pages actions and the minimum contents/pages/id-token permissions needed for deployment.

## Verification

Verified on the published repository: the `ClinicGuard checks` workflow passed the 6-test suite, and the `Publish ClinicGuard` workflow deployed the static site successfully. The live URL was opened, all 6 findings were rendered, the billing discount case was inspected, and the Markdown report downloaded.
