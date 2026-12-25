---
file: module/rules/identity.mjs
sha: 7fa2c777aff09185
runs: pure (layer rules)
---
# module/rules/identity.mjs

What a Servant is called in public, how far a Unit sees, and who gets to Discover a hidden one.

## Does

A Servant is its Class, with its Faction's name, until its True Name is revealed. Sight is Detect: from a table by Class, or a number
the sheet states, then changes, a field's cap, and Deafen. Never under 1. A Caster sees 5 in its own Home Base and 3 outside. An
owner may see all of its own field. Discover: only enemy Servants, those who saw it first go first, up to three a Turn for each Faction.

## Holds

- `DETECT_BY_CLASS`, `DEFAULT_DETECT`, `MIN_DETECT`, `detectRangeOf(unit, board)`.
- `isIdentityRevealed(unit)`, `publicNameOf(unit, board, viewer)`, `shownNameOf(unit, board)` : for everybody, empty for a nameless Unit.
- `sees(seer, target, board)`, `seesThroughOwnField(seer, target, board)`, `newlySeenBy(seer, board)`.
- `discoverChance(concealedUnit)`, `DISCOVER_ATTEMPTS_PER_FACTION` : 3. `discoverAttempts(concealedUnit, board, budget)`.

## Connects

- import module/domain/geometry.mjs : distance, anchor to anchor
- import module/rules/environment.mjs : inside a pocket dimension there is no Home Base
- import module/rules/relations.mjs : the side a Unit is on
- import module/rules/concealment.mjs : the chance to be found
