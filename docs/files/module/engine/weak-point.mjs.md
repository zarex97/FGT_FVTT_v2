---
file: module/engine/weak-point.mjs
sha: 571bca99e41096d1
runs: client (the GM's)
---
# module/engine/weak-point.mjs

Offers a weak point to the attacker, and rolls it: Achilles' Heel, or an object such as Prelati's Spellbook.

## Does

It is offered only where it can land. Aiming at the Heel takes the Block away; the roll decides in place of the damage. A Luck Check may raise the
chance. An object aimed at is destroyed by a hit unless its holder's Luck Check saves it. The rolls go on the card.

## Holds

- `exposedWeakPoint(defender, attacker, state, board)`, `offerWeakPoint(state, {board})` : the state, changed or not.
- `resolveObjectAim(state, {board})`, `resolveWeakPoint(state, {board})` : `{event, detail, rollRecords}`. `weakPointIntents(state, onSuccess)` : the lasting mark.

## Connects

- import module/rules/{weak-point,bounded-fields,checks,roll-log}.mjs : the chance, may Luck be used, the check, the record
- import module/engine/board.mjs, module/engine/intents.mjs, module/engine/war.mjs : the Units, the writes
- late-import module/engine/ask.mjs, module/engine/public-identity.mjs : asks, names
