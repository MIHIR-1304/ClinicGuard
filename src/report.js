export function findingsToMarkdown(findings, createdAt = new Date().toISOString()) {
  const lines = [
    '# ClinicGuard synthetic workflow report',
    '',
    `Generated: ${createdAt}`,
    '',
    `Findings: ${findings.length}`,
    '',
    'This report contains synthetic demonstration data only. It is not a clinical assessment.',
    ''
  ];
  if (!findings.length) lines.push('No workflow rule violations were found.', '');
  findings.forEach((finding, index) => {
    lines.push(
      `## ${index + 1}. ${finding.title}`,
      '',
      `- **Rule:** ${finding.ruleId}`,
      `- **Area / severity:** ${finding.area} / ${finding.severity}`,
      `- **Record:** ${finding.recordId}${finding.relatedRecord ? ` (${finding.relatedRecord})` : ''}`,
      `- **Expected:** ${finding.expected}`,
      `- **Actual:** ${finding.actual}`,
      `- **Suggested check:** ${finding.suggestedCheck}`,
      ''
    );
  });
  return lines.join('\n');
}
