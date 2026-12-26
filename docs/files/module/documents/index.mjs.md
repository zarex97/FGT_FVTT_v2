---
file: module/documents/index.mjs
sha: 7723eb2019d2438b
runs: browser
---
# module/documents/index.mjs

The document classes: thin, they project documents for the rules and fold derived numbers in.

## Does

- **`FGTActor`**: a Servant, Master, platform or structure gets a linked token, so sheet and board are one Unit; a summon does
  not, since six Warriors must not share one Health. At each preparation it first puts back what the last one changed in
  place, or deltas would add up, then derives MOV, Range and the rest once, for every reader.
- **`FGTEffect`**: an effect of a Unit held in a Bug Space is suppressed.
- **`FGTScene`**: a Watcher's own client reads the Scene as one without token vision, or the board would be black. Nothing is
  stored.

## Holds

- `FGTActor` : `toSnapshot()`, `ruleElements`. `FGTItem`, `FGTCombatant`, `FGTToken` : Foundry's own under our names.
- `FGTEffect`, `FGTScene`, and `FGTCombat`, passed on.
- `LINKED_TYPES` : the four types with a linked token.

## Connects

- import module/rules/snapshot.mjs : `snapshotUnit`, `contributionsOf`
- import module/rules/derived.mjs : the deltas, written and taken back
- reexport module/documents/combat.mjs : `FGTCombat`
