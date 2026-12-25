---
file: module/rules/legality.mjs
sha: 37f27e26857504f7
runs: pure (layer rules)
---
# module/rules/legality.mjs

How a refused placement is told: a fixed "no", one a Command Spell may lift, or a legal one that needs a second press.

## Does

`hard` cannot be changed. `overridable` names the command that lifts it: outside ZON, a Civilian in the area, the Master's Health.
`confirm` is the Grail alone. An unknown reason is still shown, as its own words. Hard ones come first.

## Holds

- `REFUSALS` : by reason: kind, language key, numbers it needs, command. `presentRefusal`, `presentVerdict(errors)`.
- `needsHardConfirm(presented)`, `isBlocked(presented, availableCommands)`, `LEGALITY_KINDS`.

## Connects

None.
