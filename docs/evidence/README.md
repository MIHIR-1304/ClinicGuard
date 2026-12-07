# ClinicGuard · Codex Evidence Pack

This pack records the project lifecycle for the Build with Codex challenge. The app uses deterministic synthetic data and contains no real patient records.

## Lifecycle

1. [Understand](01-understand.md) — target user, problem, and boundaries.
2. [Plan](02-plan.md) — MVP architecture and rules.
3. [Build](03-build.md) — implementation choices and capabilities.
4. [Test](04-test.md) — commands, cases, and results.
5. [Review](05-review.md) — privacy, accessibility, and limitations.
6. [Document](06-document.md) — setup and contributor information.
7. [Ship](07-ship.md) — repository and live URL (filled after publish verification).
8. [Automate](08-automate.md) — continuous checks and Pages deployment.

## Models and capabilities

- **Model:** Codex with GPT-6 for planning, implementation, test authoring, review, and documentation.
- **Capabilities used:** repository inspection, file editing, JavaScript execution and tests, browser interaction for the live deployment check, and GitHub repository/workflow operations.
- **Runtime AI:** none. ClinicGuard's audit is deterministic JavaScript; it does not send data to an AI service.

## Reproduction proof

The billing fixture uses `INV-SYN-201`: subtotal ₹1, tax ₹0, discount ₹10, total −₹9, and balance −₹9. `npm test` asserts that the discount and negative balance rules detect this case. The app's **Report** export includes expected and actual values plus suggested assertions.

## Evidence integrity

Stage notes describe implemented work and commands actually run. The Ship note must contain the verified GitHub and Pages URLs after deployment; do not submit placeholder links. Add screenshots only when captured from the real running app, and keep them free of non-synthetic data.
