---
file: module/rules/await-policy.mjs
sha: 83f5c6a62ac86d47
runs: pure (layer rules)
---
# module/rules/await-policy.mjs

What is decided for a player who does not answer: always the choice that spends nothing.

## Does

| Situation | After | Decided |
|---|---|---|
| `reaction` | 60 s | `nothing`: the hit is taken |
| `luckCheck`, `commandSpell`, `counter` | 45 s | `declined` |
| `facing` | 45 s | the attacker |
| `gmRuling` | 60 s | nothing; it goes to the GM |

A War's own times override these. An unknown situation waits on and decides nothing.

## Holds

- `policyFor(situation, configured)` : configured in seconds. `expiryOutcome(policy)` : `{decided, choice, escalate}`.
- `remainingMs(policy, now)`, `formatCountdown(ms)`, `AWAIT_SITUATIONS`.

## Connects

None.
