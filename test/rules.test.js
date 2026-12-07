import test from 'node:test';
import assert from 'node:assert/strict';
import { auditClinic } from '../src/rules.js';
import { getScenarioRecords, scenarios } from '../src/scenarios.js';

test('all synthetic scenarios reproduce the documented operational findings', () => {
  const result = auditClinic(getScenarioRecords());
  assert.equal(result.ruleCount, 6);
  assert.equal(result.totalChecks, 13);
  assert.deepEqual(result.findings.map((finding) => finding.ruleId), [
    'CG-SCHED-001', 'CG-SCHED-002', 'CG-BILL-001', 'CG-BILL-002', 'CG-BILL-003', 'CG-LAB-001'
  ]);
});

test('a discount above the invoice subtotal is reported with expected and actual values', () => {
  const records = getScenarioRecords(['billing-boundary']);
  const result = auditClinic(records);
  const discountFinding = result.findings.find((finding) => finding.ruleId === 'CG-BILL-001');
  const balanceFinding = result.findings.find((finding) => finding.ruleId === 'CG-BILL-003');
  assert.match(discountFinding.actual, /₹10\.00 discount on ₹1\.00 subtotal/);
  assert.match(balanceFinding.actual, /−₹9\.00/);
});

test('a valid invoice and schedule produce no findings', () => {
  const result = auditClinic({
    patients: [{ id: 'PAT-CLEAN', synthetic: true }],
    appointments: [{ id: 'APT-CLEAN', patientId: 'PAT-CLEAN', clinicianId: 'CLIN-CLEAN', start: '2026-12-08T09:00:00', end: '2026-12-08T09:30:00', status: 'scheduled' }],
    invoices: [{ id: 'INV-CLEAN', patientId: 'PAT-CLEAN', subtotal: 100, tax: 5, discount: 10, total: 95, amountPaid: 0, balance: 95, status: 'unpaid' }],
    labOrders: [{ id: 'LAB-CLEAN', patientId: 'PAT-CLEAN', testName: 'Demo test' }]
  });
  assert.equal(result.findings.length, 0);
});

test('overlap detection ignores cancelled appointments and different clinicians', () => {
  const scenario = scenarios.find((item) => item.id === 'appointment-integrity');
  const records = structuredClone(scenario.records);
  records.appointments = [
    { id: 'A', clinicianId: 'ONE', start: '2026-12-08T09:00:00', end: '2026-12-08T10:00:00', status: 'cancelled' },
    { id: 'B', clinicianId: 'ONE', start: '2026-12-08T09:10:00', end: '2026-12-08T09:30:00', status: 'scheduled' },
    { id: 'C', clinicianId: 'TWO', start: '2026-12-08T09:10:00', end: '2026-12-08T09:30:00', status: 'scheduled' }
  ];
  const result = auditClinic(records);
  assert.equal(result.findings.filter((finding) => finding.ruleId === 'CG-SCHED-002').length, 0);
});
