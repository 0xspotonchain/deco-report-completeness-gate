'use strict';
// DECO report completeness gate.
// A report cannot pass while required evidence is missing. This blocks
// incomplete 10:50 scanner and 11:11 balance/sniper reports (GMT+7).
const PLACEHOLDERS = ['TODO', 'TBD', 'Lorem ipsum', '<insert', 'XXX'];
const REQUIRED_FIELDS = [
  ['wallet', /\bwallet\b/i],
  ['chain', /\bchain\b/i],
  ['first tx', /\bfirst\s+(tx|transaction)\b/i],
  ['last tx', /\blast\s+(tx|transaction)\b/i],
  ['quota', /\bquota\b/i],
  ['gas', /\bgas\b/i],
  ['resources', /\bresources?\b/i],
  ['GMT+7 timestamp', /GMT\+7/],
];
function isUrl(s) { try { const u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; } }
function checkReport(report = {}) {
  const missing = [];
  if (!report.outcome || String(report.outcome).trim().length < 8) missing.push('outcome');
  const evidence = Array.isArray(report.evidence) ? report.evidence.filter(isUrl) : [];
  if (evidence.length === 0) missing.push('evidence (at least one URL)');
  const commits = Array.isArray(report.commits) ? report.commits.filter((c) => /^[0-9a-f]{7,40}$/i.test(c)) : [];
  if (commits.length === 0) missing.push('commits (at least one commit hash)');
  if (!isUrl(report.live || '')) missing.push('live (URL)');
  // Per wallet/chain completeness is read from the report text/details.
  const detail = [report.outcome, report.details, report.schedule, report.type]
    .filter(Boolean).join(' ');
  for (const [name, pattern] of REQUIRED_FIELDS) {
    if (!pattern.test(detail)) missing.push(name);
  }
  const scanner = /10:50/.test(detail) && /\bscanner\b/i.test(detail);
  const balanceSniper = /11:11/.test(detail) && /\b(balance|sniper)\b/i.test(detail);
  if (!scanner && !balanceSniper) {
    missing.push('schedule (10:50 scanner or 11:11 balance/sniper, GMT+7)');
  }
  const blob = JSON.stringify(report);
  for (const p of PLACEHOLDERS) if (blob.includes(p)) missing.push('placeholder: ' + p);
  return { pass: missing.length === 0, missing };
}
function assertComplete(report) {
  const r = checkReport(report);
  if (!r.pass) throw new Error('Report incomplete, missing: ' + r.missing.join(', '));
  return r;
}
module.exports = { checkReport, assertComplete };
if (require.main === module) {
  const report = JSON.parse(process.argv[2] || '{}');
  const r = checkReport(report);
  console.log(r.pass ? 'PASS report complete' : 'FAIL missing: ' + r.missing.join(', '));
  process.exit(r.pass ? 0 : 1);
}
