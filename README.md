# deco-report-completeness-gate

A report completeness gate for DECO updates: a report cannot pass unless it states the outcome, links evidence, names commits and the live URL, and contains no placeholders. No receipts, no pass.

## Gate rules
- `outcome` — at least 8 characters, what actually happened.
- `evidence` — at least one http(s) URL (repo, tx, explorer, page).
- `commits` — at least one commit hash (7-40 hex chars).
- `live` — the live URL where the result can be seen.
- Placeholders (`TODO`, `TBD`, `Lorem ipsum`, `<insert`, `XXX`) anywhere fail the gate.

## Usage
```js
const { checkReport, assertComplete } = require('./index.js');
checkReport({ outcome: 'Published and verified live', evidence: ['https://github.com/0xspotonchain/deco'], commits: ['f18fa85'], live: 'https://0xspotonchain.github.io/deco/' });
// { pass: true, missing: [] }
```
CLI: `node index.js '{"outcome":"...","evidence":["https://..."],"commits":["abc1234"],"live":"https://..."}'` exits 1 when incomplete.

## Tests
`node test.js` — 6 checks: complete passes, empty fails, bad hash / placeholder / bad live URL fail.

Built with [Muse](https://muse.ai) — invite code `3TPA8I` (Muse Settings > Redeem referral code). Website: https://0xspotonchain.github.io/deco/
