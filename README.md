# deco-report-completeness-gate

A report completeness gate for DECO updates. The checker blocks an incomplete report instead of letting it pass on a summary alone: no outcome, evidence, commits, live URL, wallet/chain detail, or schedule context means no pass.

Built with [Muse](https://muse.ai) — invite code `3TPA8I` (Muse Settings > Redeem referral code).

- Repository: https://github.com/0xspotonchain/deco-report-completeness-gate
- Website (DECO): https://0xspotonchain.github.io/deco/
- Website (root): https://0xspotonchain.github.io/

## What it gates

Two scheduled DECO reports, always stated in **GMT+7**:

1. **10:50 scanner** — the scanner report.
2. **11:11 balance/sniper** — the balance and sniper report.

A report for either slot is blocked when any required field below is missing. The checker returns every missing item by name so the report can be fixed in one pass, then re-checked.

## Required per wallet / chain

For every wallet and chain covered by the report, state:

- `wallet` — which wallet the row is about.
- `chain` — which chain the row is about.
- `first tx` — the first transaction in the period (hash or explorer link).
- `last tx` — the last transaction in the period (hash or explorer link).
- `quota` — quota used / remaining for the source or API behind the row.
- `gas` — gas spent or the gas figure the row depends on.
- `resources` — resources used (for example RPC, API, compute, or storage) or an explicit none.
- A **GMT+7** timestamp, plus the schedule label: `10:50 scanner` or `11:11 balance/sniper`.

## Required for every report

- `outcome` — at least 8 characters, what actually happened.
- `evidence` — at least one http(s) URL (repo, transaction, explorer, or page).
- `commits` — at least one commit hash (7-40 hex characters).
- `live` — the live URL where the result can be seen.
- No placeholders anywhere in the report; placeholder text fails the gate.
- **No secrets.** Never put keys, tokens, passwords, seed phrases, or private wallet material in a report, this repo, or the website cards. Public wallet addresses, public transaction hashes, and public URLs only.

## Step by step

1. Draft the report for its slot: `10:50 scanner` or `11:11 balance/sniper`, timestamped in GMT+7.
2. Add one row per wallet/chain with wallet, chain, first tx, last tx, quota, gas, and resources.
3. Add the outcome, evidence URLs, commit hashes, and the live URL.
4. Run the checker (below). If it prints `FAIL missing: ...`, fill exactly those fields — do not delete the check or weaken the rule.
5. Re-run until it prints `PASS report complete`.
6. Publish the update, then verify the commit and the live page before reporting it as done.

## Usage

```js
const { checkReport, assertComplete } = require('./index.js');

checkReport({
  outcome: 'Published and verified live',
  details: '10:50 scanner GMT+7 wallet chain first tx last tx quota gas resources',
  evidence: ['https://github.com/0xspotonchain/deco-report-completeness-gate'],
  commits: ['f18fa85'],
  live: 'https://0xspotonchain.github.io/deco/'
});
// { pass: true, missing: [] }
```

CLI: pass the same object as JSON to `node index.js`; it prints `PASS report complete` or `FAIL missing: ...` and exits `1` when incomplete.

## Tests

`node test.js`

- Core tests **3/3**: a complete 10:50 scanner report passes; an incomplete 10:50 scanner report is blocked; an incomplete 11:11 balance/sniper report is blocked.
- Extended suite **9/9**: the core three plus a complete 11:11 balance/sniper pass, missing quota, empty report, bad commit hash, placeholder, and bad live URL.

## Cron attached

Cron is attached in `.github/workflows/test.yml`. GitHub cron runs in UTC, so the GMT+7 slots are scheduled as:

- `50 3 * * *` UTC = **10:50 GMT+7** scanner.
- `11 4 * * *` UTC = **11:11 GMT+7** balance/sniper.

The workflow also runs on push, pull request, and manual dispatch, and runs `node test.js` on Node 20.

## Limitation

Browser summary limitation: this gate was published cloud-only from a browser summary of the DECO update. The checker validates that required fields are present and well-formed; it cannot by itself prove that a first/last tx, quota, gas, or resource figure is correct against chain or provider data. Verify figures against their evidence links before publishing. No local files and no secrets were used.

## Publishing checklist

- [ ] Report passes the checker for its 10:50 or 11:11 GMT+7 slot.
- [ ] Every wallet/chain row has first tx, last tx, quota, gas, and resources.
- [ ] Commit hash and live URL verified after publishing.
- [ ] DECO and root website Tools cards updated, without duplicates.
- [ ] No secrets anywhere in the report, repo, or cards.
