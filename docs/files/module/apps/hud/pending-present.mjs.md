---
file: module/apps/hud/pending-present.mjs
sha: ed00054e29c25390
runs: pure
---
# module/apps/hud/pending-present.mjs

Which open questions a viewer sees in the list of waiting decisions, the soonest first.

## Does

Shown are those of one's own Units, all of them for the GM, and one where a Command Spell may be spent. The labels are those of the cards.

## Holds

- `pendingRowsFor(entries, viewer)`, `noteRowsFor({questions, waits}, now)`, `soonestFirst(rows)`.

## Connects

- import module/rules/await-policy.mjs : a time as words
