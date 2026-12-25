---
file: module/rules/control.mjs
sha: 178707f04101e4cf
runs: pure (layer rules)
---
# module/rules/control.mjs

Who acts with a Unit, and on whose Turn: Charm, and Units given to the GM.

## Does

Charm moves control and the Turn, never the owner or the Faction. A chain of charms is followed to its end, and a circle ends at the
Unit's own. If the charmer is gone from the board, the GM controls the Unit but it acts on its own Faction's Turn. A form with
`controller: gm`, and what such a Unit summoned, belong to the GM's side.

## Holds

- `GM_SIDE` : `"gm"`. `gmControlled(unit, board)`, `isCharmed(unit)`, `charmSource(unit)`.
- `controllerOf(unit, board)` : a user id, or null for the GM. `actingFactionOf(unit, board)` : whose Turn.
- `annotateControl(units, board)` : writes `actingFactionId` and `controllerUserId`. `unitsControlledBy(userId, board)`.

## Connects

None.
