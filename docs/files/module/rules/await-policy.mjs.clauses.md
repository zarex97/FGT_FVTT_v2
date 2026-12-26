# File Clauses: module/rules/await-policy.mjs

- F1 @ `policyFor` : No default spends anything.
  - run `AWAIT_SITUATIONS.every((s) => policyFor(s).spends === false)` = `true`
- F2 @ `expiryOutcome` : An unknown situation is never decided.
  - run `expiryOutcome(policyFor("odd"))` = `{ decided: false, escalate: false }`
- F3 @ `policyFor` : A War's time is in seconds.
  - run `policyFor("reaction", { reaction: 10 }).timeoutMs` = `10000`
- F4 @ `formatCountdown` : It never goes below zero.
  - run `[formatCountdown(23999), formatCountdown(-5)]` = `["0:23", "0:00"]`
