import { scenarios, getScenarioRecords } from './scenarios.js';
import { auditClinic } from './rules.js';
import { findingsToMarkdown } from './report.js';

const $ = (selector) => document.querySelector(selector);
const state = { ran: false, findings: [], checks: 0, selectedFinding: null, area: 'All' };

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

function populateScenarioFilter() {
  const select = $('#scenario-filter');
  for (const scenario of scenarios) {
    const option = document.createElement('option');
    option.value = scenario.id;
    option.textContent = `${scenario.area} · ${scenario.name}`;
    select.append(option);
  }
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

function visibleFindings() {
  const query = $('#search-filter').value.trim().toLowerCase();
  const severity = $('#severity-filter').value;
  return state.findings.filter((finding) => {
    const matchesArea = state.area === 'All' || finding.area === state.area;
    const matchesSeverity = severity === 'all' || finding.severity === severity;
    const haystack = `${finding.title} ${finding.ruleId} ${finding.recordId} ${finding.actual}`.toLowerCase();
    return matchesArea && matchesSeverity && (!query || haystack.includes(query));
  });
}

function updateMetrics() {
  const high = state.findings.filter((finding) => finding.severity === 'High').length;
  const passed = Math.max(0, state.checks - state.findings.length);
  const score = state.checks ? Math.round((passed / state.checks) * 100) : 0;
  $('#health-score').textContent = state.ran ? String(score) : '—';
  $('#finding-count').textContent = state.ran ? String(state.findings.length).padStart(2, '0') : '—';
  $('#high-count').textContent = state.ran ? String(high).padStart(2, '0') : '—';
  $('#checks-count').textContent = state.ran ? String(state.checks).padStart(2, '0') : '—';
  $('#passed-count').textContent = state.ran ? String(passed).padStart(2, '0') : '—';
  $('#heading-count').textContent = state.ran ? state.findings.length : '—';
  $('#health-caption').textContent = !state.ran ? 'Run an audit to score the demo' : score >= 85 ? 'Strong workflow consistency' : score >= 60 ? 'Some checks need attention' : 'Review the high-priority findings';
  $('#health-indicator').style.background = !state.ran ? '#c2cbc5' : score >= 85 ? '#53a27d' : score >= 60 ? '#c39c47' : '#d96b64';
  for (const [area, id] of [['Scheduling', 'nav-scheduling'], ['Billing', 'nav-billing'], ['Laboratory', 'nav-lab']]) {
    const count = state.findings.filter((finding) => finding.area === area).length;
    $(`#${id}`).textContent = state.ran ? String(count).padStart(2, '0') : '0';
  }
}

function renderDetails(finding) {
  const panel = $('#detail-panel');
  if (!finding) {
    panel.innerHTML = '<div class="detail-placeholder"><span class="detail-spark">✳</span><strong>Select a finding</strong><p>Its rule, expected result, actual result, and replay steps will appear here.</p></div>';
    return;
  }
  const scenario = scenarios.find((item) => item.records.appointments.some((record) => record.id === finding.recordId)
    || item.records.invoices.some((record) => record.id === finding.recordId)
    || item.records.labOrders.some((record) => record.id === finding.recordId));
  const replay = scenario ? `Load “${scenario.name}”, run the audit, then open ${finding.recordId}.` : `Run the matching synthetic scenario, then inspect ${finding.recordId}.`;
  panel.innerHTML = `<div class="detail-content">
    <div class="detail-top"><span class="detail-area">${escapeHtml(finding.area.toUpperCase())} RULE</span><span class="severity-tag ${escapeHtml(finding.severity)}">${escapeHtml(finding.severity)} priority</span></div>
    <h3 class="detail-title">${escapeHtml(finding.title)}</h3>
    <div class="detail-record">${escapeHtml(finding.ruleId)} · ${escapeHtml(finding.recordId)}</div>
    <hr class="detail-divider">
    <div class="detail-label">EXPECTED</div><div class="detail-value expected">${escapeHtml(finding.expected)}</div>
    <div class="detail-label">ACTUAL</div><div class="detail-value actual">${escapeHtml(finding.actual)}</div>
    <div class="repro-title">Replay this finding</div><ol class="repro-list"><li>${escapeHtml(replay)}</li><li>Use only the synthetic records bundled with the demo.</li></ol>
    <div class="detail-label">SUGGESTED ASSERTION</div><div class="detail-value">${escapeHtml(finding.suggestedCheck)}</div>
  </div>`;
}

function renderFindings() {
  const list = $('#findings-list');
  const items = visibleFindings();
  $('#result-total').textContent = state.ran ? `${items.length} shown · ${state.checks} checks` : 'No audit yet';
  $('#result-description').textContent = !state.ran
    ? 'Run the complete synthetic scenario pack to reveal rule violations.'
    : `${state.findings.length} reproducible finding${state.findings.length === 1 ? '' : 's'} across synthetic clinic workflows.`;
  $('#last-run').textContent = state.ran ? `Last run ${new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(new Date())}` : 'Not run yet';
  $('#export-json').disabled = !state.ran;
  $('#export-markdown').disabled = !state.ran;

  if (!state.ran) {
    list.innerHTML = `<div class="empty-state"><div class="empty-illustration"><span>✓</span><i></i><b></b></div><strong>Your audit workspace is ready</strong><p>Run the scenario pack to see reproducible findings with expected and actual values.</p><button class="text-button" id="empty-run">Run the first audit <span>→</span></button></div>`;
    $('#empty-run').addEventListener('click', runAudit);
    renderDetails(null);
    updateMetrics();
    return;
  }

  if (!items.length) {
    list.innerHTML = '<div class="empty-state"><div class="empty-illustration"><span>✓</span></div><strong>No findings match these filters</strong><p>Change the severity, area, or search text to see more of this audit.</p><button class="text-button" id="clear-filters">Clear filters <span>→</span></button></div>';
    $('#clear-filters').addEventListener('click', () => {
      state.area = 'All';
      $('#severity-filter').value = 'all';
      $('#search-filter').value = '';
      $('.nav-item[data-area="All"]').classList.add('active');
      document.querySelectorAll('.nav-item[data-area]:not([data-area="All"])').forEach((item) => item.classList.remove('active'));
      renderFindings();
    });
    renderDetails(null);
    updateMetrics();
    return;
  }

  list.innerHTML = items.map((finding) => `<button type="button" class="finding-row ${state.selectedFinding === finding.id ? 'selected' : ''}" data-finding="${escapeHtml(finding.id)}" aria-pressed="${state.selectedFinding === finding.id}">
    <span class="finding-symbol ${escapeHtml(finding.severity)}">${finding.severity === 'High' ? '!' : '◇'}</span>
    <span class="finding-copy"><span class="finding-title">${escapeHtml(finding.title)}</span><span class="finding-meta"><span class="rule-tag">${escapeHtml(finding.ruleId)}</span><span class="finding-record">${escapeHtml(finding.recordId)} · ${escapeHtml(finding.area)}</span></span></span>
    <span class="severity-tag ${escapeHtml(finding.severity)}">${escapeHtml(finding.severity)}</span><span class="chevron">›</span>
  </button>`).join('');
  list.querySelectorAll('.finding-row').forEach((button) => button.addEventListener('click', () => {
    state.selectedFinding = button.dataset.finding;
    renderFindings();
    renderDetails(state.findings.find((finding) => finding.id === state.selectedFinding));
  }));
  const selected = items.find((finding) => finding.id === state.selectedFinding) || items[0];
  state.selectedFinding = selected.id;
  list.querySelector(`[data-finding="${CSS.escape(selected.id)}"]`)?.classList.add('selected');
  renderDetails(selected);
  updateMetrics();
}

function runAudit() {
  const selectedScenario = $('#scenario-filter').value;
  const ids = selectedScenario === 'all' ? scenarios.map((scenario) => scenario.id) : [selectedScenario];
  const result = auditClinic(getScenarioRecords(ids));
  state.ran = true;
  state.findings = result.findings;
  state.checks = result.totalChecks;
  state.selectedFinding = result.findings[0]?.id ?? null;
  $('#run-status').textContent = `Complete · ${result.ruleCount} rules across ${ids.length} scenario${ids.length === 1 ? '' : 's'}`;
  renderFindings();
}

function downloadFile(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
  showToast(`${filename} downloaded`);
}

$('#run-audit').addEventListener('click', runAudit);
$('#scenario-filter').addEventListener('change', () => { if (state.ran) runAudit(); });
$('#severity-filter').addEventListener('change', renderFindings);
$('#search-filter').addEventListener('input', renderFindings);
document.querySelectorAll('.nav-item[data-area]').forEach((button) => button.addEventListener('click', () => {
  state.area = button.dataset.area;
  document.querySelectorAll('.nav-item[data-area]').forEach((item) => {
    item.classList.toggle('active', item === button);
    if (item === button) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
  });
  $('#crumb-area').textContent = state.area === 'All' ? 'Overview' : state.area;
  renderFindings();
}));
$('#export-json').addEventListener('click', () => downloadFile('clinicguard-findings.json', JSON.stringify({ generatedAt: new Date().toISOString(), syntheticOnly: true, findings: visibleFindings() }, null, 2), 'application/json'));
$('#export-markdown').addEventListener('click', () => downloadFile('clinicguard-report.md', findingsToMarkdown(visibleFindings()), 'text/markdown'));
$('#help-button').addEventListener('click', () => $('#about-dialog').showModal());
$('#about-dialog').addEventListener('click', (event) => { if (event.target === $('#about-dialog')) $('#about-dialog').close(); });

populateScenarioFilter();
renderFindings();
