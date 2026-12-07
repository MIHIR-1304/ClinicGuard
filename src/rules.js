const cents = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100);

const roundMoney = (amount) => cents(amount) / 100;

const rules = [
  {
    id: 'CG-SCHED-001', area: 'Scheduling', severity: 'High',
    title: 'Appointment end must be after start',
    check(records, add) {
      for (const appointment of records.appointments) {
        if (appointment.status === 'cancelled') continue;
        const start = Date.parse(appointment.start);
        const end = Date.parse(appointment.end);
        if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
          add(this, appointment, 'A scheduled visit needs a valid, positive time range.',
            `${appointment.start} → ${appointment.end}`,
            `Set an end time later than the start time for ${appointment.id}.`);
        }
      }
    }
  },
  {
    id: 'CG-SCHED-002', area: 'Scheduling', severity: 'Medium',
    title: 'Clinician bookings must not overlap',
    check(records, add) {
      const active = records.appointments.filter((appointment) => appointment.status === 'scheduled')
        .filter((appointment) => Number.isFinite(Date.parse(appointment.start)) && Number.isFinite(Date.parse(appointment.end)) && Date.parse(appointment.end) > Date.parse(appointment.start))
        .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          const first = active[i];
          const second = active[j];
          if (first.clinicianId !== second.clinicianId) continue;
          if (Date.parse(second.start) >= Date.parse(first.end)) break;
          add(this, second, 'A clinician should have no overlapping scheduled visits.',
            `${first.id} overlaps ${second.id} for ${first.clinicianId}.`,
            `Move ${second.id} outside ${first.id}'s time range or assign a different clinician.`,
            `${first.id} + ${second.id}`);
        }
      }
    }
  },
  {
    id: 'CG-BILL-001', area: 'Billing', severity: 'High',
    title: 'Discount must not exceed subtotal',
    check(records, add) {
      for (const invoice of records.invoices) {
        if (Number(invoice.discount) > Number(invoice.subtotal)) {
          add(this, invoice, 'Discount must be less than or equal to the invoice subtotal.',
            `₹${roundMoney(invoice.discount).toFixed(2)} discount on ₹${roundMoney(invoice.subtotal).toFixed(2)} subtotal.`,
            `Reduce the discount to at most ₹${roundMoney(invoice.subtotal).toFixed(2)} or reject the invoice.`);
        }
      }
    }
  },
  {
    id: 'CG-BILL-002', area: 'Billing', severity: 'High',
    title: 'Invoice total must reconcile',
    check(records, add) {
      for (const invoice of records.invoices) {
        const expected = roundMoney(Number(invoice.subtotal) + Number(invoice.tax) - Number(invoice.discount));
        if (cents(expected) !== cents(invoice.total)) {
          add(this, invoice, 'Total must equal subtotal plus tax minus discount.',
            `Stored ₹${roundMoney(invoice.total).toFixed(2)}; expected ₹${expected.toFixed(2)}.`,
            `Recalculate the total from subtotal, tax, and discount before saving.`);
        }
      }
    }
  },
  {
    id: 'CG-BILL-003', area: 'Billing', severity: 'High',
    title: 'Outstanding balance cannot be negative',
    check(records, add) {
      for (const invoice of records.invoices) {
        if (Number(invoice.balance) < 0) {
          add(this, invoice, 'Outstanding balance should be zero or greater.',
            `Unpaid balance is −₹${Math.abs(roundMoney(invoice.balance)).toFixed(2)}.`,
            `Cap or reject discounts above the payable amount; represent any credit separately.`);
        }
      }
    }
  },
  {
    id: 'CG-LAB-001', area: 'Laboratory', severity: 'Medium',
    title: 'Lab order must link to a known patient',
    check(records, add) {
      const patientIds = new Set(records.patients.map((patient) => patient.id));
      for (const order of records.labOrders) {
        if (!patientIds.has(order.patientId)) {
          add(this, order, 'Every lab order must reference a patient in the synthetic roster.',
            `Patient ${order.patientId} is not present in this dataset.`,
            `Select a roster patient or correct the patient reference.`);
        }
      }
    }
  }
];

export function auditClinic(records) {
  const findings = [];
  const add = (rule, record, expected, actual, fix, relatedRecord = null) => {
    findings.push({
      id: `${rule.id}-${record.id}-${findings.length + 1}`,
      ruleId: rule.id,
      area: rule.area,
      severity: rule.severity,
      title: rule.title,
      recordId: record.id,
      relatedRecord,
      expected,
      actual,
      suggestedCheck: fix
    });
  };
  for (const rule of rules) rule.check(records, add);
  return {
    findings,
    totalChecks: rules.reduce((count, rule) => {
      if (rule.id === 'CG-SCHED-002') return count + records.appointments.length;
      if (rule.id.startsWith('CG-SCHED')) return count + records.appointments.length;
      if (rule.id.startsWith('CG-BILL')) return count + records.invoices.length;
      return count + records.labOrders.length;
    }, 0),
    ruleCount: rules.length
  };
}

export function listRules() {
  return rules.map(({ id, area, severity, title }) => ({ id, area, severity, title }));
}
