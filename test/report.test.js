import test from 'node:test';
import assert from 'node:assert/strict';
import { findingsToMarkdown } from '../src/report.js';
import { auditClinic } from '../src/rules.js';
import { getScenarioRecords } from '../src/scenarios.js';

test('Markdown report contains synthetic-only notice and reproducible finding fields', () => {
  const findings = auditClinic(getScenarioRecords(['billing-boundary'])).findings;
  const report = findingsToMarkdown(findings, '2026-12-08T10:00:00.000Z');
  assert.match(report, /synthetic demonstration data only/);
  assert.match(report, /CG-BILL-001/);
  assert.match(report, /Expected/);
  assert.match(report, /Actual/);
  assert.match(report, /Suggested check/);
});

test('empty report explicitly records a clean result', () => {
  assert.match(findingsToMarkdown([], 'fixed-time'), /No workflow rule violations were found/);
});
