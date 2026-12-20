'use strict';
// DECO report completeness gate: no outcome/evidence/commits/live, no pass.
const PLACEHOLDERS = ['TODO', 'TBD', 'Lorem ipsum', '<insert', 'XXX'];
function isUrl(s) { try { const u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; } }
function checkReport(report = {}) {
  const missing = [];
  if (!report.outcome || String(report.outcome).trim().length < 8) missing.push('outcome');
  const evidence = Array.isArray(report.evidence) ? report.evidence.filter(isUrl) : [];
  if (evidence.length === 0) missing.push('evidence (at least one URL)');
  const commits = Array.isArray(report.commits) ? report.commits.filter((c) => /^[0-9a-f]{7,40}$/i.test(c)) : [];
  if (commits.length === 0) missing.push('commits (at least one commit hash)');
  if (!isUrl(report.live || '')) missing.push('live (URL)');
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
