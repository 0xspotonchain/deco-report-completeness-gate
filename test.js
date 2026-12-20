const assert = require('node:assert');
const { checkReport } = require('./index.js');
const detail = 'wallet chain first tx last tx quota gas resources';
const good = {
  outcome: 'Published and verified live',
  details: '10:50 scanner GMT+7 ' + detail,
  evidence: ['https://github.com/0xspotonchain/deco-report-completeness-gate'],
  commits: ['f18fa85'],
  live: 'https://0xspotonchain.github.io/deco/'
};
// Core 3/3: complete scanner passes; incomplete scanner and
// incomplete balance/sniper reports are blocked.
assert.strictEqual(checkReport(good).pass, true);
assert.strictEqual(checkReport({ ...good, details: '10:50 scanner GMT+7 wallet chain' }).pass, false);
assert.strictEqual(checkReport({ ...good, details: '11:11 balance sniper GMT+7 wallet chain first tx' }).pass, false);
// Extended checks.
assert.strictEqual(checkReport({ ...good, details: '11:11 balance/sniper GMT+7 ' + detail }).pass, true);
assert.ok(checkReport({ ...good, details: '10:50 scanner wallet chain first tx last tx' }).missing.includes('quota'));
assert.strictEqual(checkReport({}).pass, false);
assert.strictEqual(checkReport({ ...good, commits: ['not-a-hash'] }).pass, false);
assert.strictEqual(checkReport({ ...good, outcome: 'TODO finish this later' }).pass, false);
assert.strictEqual(checkReport({ ...good, live: 'not a url' }).pass, false);
console.log('report-gate tests: core 3/3, extended 9/9 passed');
