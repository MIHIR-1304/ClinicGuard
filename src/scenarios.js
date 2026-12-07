export const scenarios = [
  {
    id: 'billing-boundary',
    name: 'Discount boundary',
    area: 'Billing',
    description: 'A discount is larger than the charge it is applied to.',
    records: {
      patients: [{ id: 'PAT-SYN-101', name: 'Asha Demo', synthetic: true }],
      appointments: [],
      invoices: [{
        id: 'INV-SYN-201', patientId: 'PAT-SYN-101', subtotal: 1, tax: 0,
        discount: 10, total: -9, amountPaid: 0, balance: -9, status: 'unpaid'
      }],
      labOrders: []
    }
  },
  {
    id: 'appointment-integrity',
    name: 'Appointment integrity',
    area: 'Scheduling',
    description: 'A visit ends before it starts and overlaps another booking.',
    records: {
      patients: [
        { id: 'PAT-SYN-102', name: 'Dev Demo', synthetic: true },
        { id: 'PAT-SYN-103', name: 'Mina Demo', synthetic: true }
      ],
      appointments: [
        { id: 'APT-SYN-301', patientId: 'PAT-SYN-102', clinicianId: 'CLIN-SYN-01', start: '2026-12-08T09:00:00', end: '2026-12-08T09:30:00', status: 'scheduled' },
        { id: 'APT-SYN-302', patientId: 'PAT-SYN-103', clinicianId: 'CLIN-SYN-01', start: '2026-12-08T09:20:00', end: '2026-12-08T10:00:00', status: 'scheduled' },
        { id: 'APT-SYN-303', patientId: 'PAT-SYN-102', clinicianId: 'CLIN-SYN-02', start: '2026-12-08T14:30:00', end: '2026-12-08T13:30:00', status: 'scheduled' }
      ],
      invoices: [],
      labOrders: []
    }
  },
  {
    id: 'invoice-reconciliation',
    name: 'Invoice reconciliation',
    area: 'Billing',
    description: 'A stored total does not match the itemized amounts.',
    records: {
      patients: [{ id: 'PAT-SYN-104', name: 'Ravi Demo', synthetic: true }],
      appointments: [],
      invoices: [{
        id: 'INV-SYN-202', patientId: 'PAT-SYN-104', subtotal: 100, tax: 5,
        discount: 0, total: 100, amountPaid: 0, balance: 100, status: 'unpaid'
      }],
      labOrders: []
    }
  },
  {
    id: 'lab-linkage',
    name: 'Lab patient linkage',
    area: 'Laboratory',
    description: 'A lab order points to a patient missing from the clinic roster.',
    records: {
      patients: [{ id: 'PAT-SYN-105', name: 'Noor Demo', synthetic: true }],
      appointments: [],
      invoices: [],
      labOrders: [{ id: 'LAB-SYN-401', patientId: 'PAT-SYN-404', testName: 'Demo panel', status: 'ordered' }]
    }
  }
];

export function getScenarioRecords(scenarioIds = scenarios.map((scenario) => scenario.id)) {
  const selected = scenarios.filter((scenario) => scenarioIds.includes(scenario.id));
  return selected.reduce((combined, scenario) => {
    for (const key of Object.keys(combined)) combined[key].push(...scenario.records[key]);
    return combined;
  }, { patients: [], appointments: [], invoices: [], labOrders: [] });
}
