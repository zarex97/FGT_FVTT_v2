---
file: module/rules/windows.mjs
sha: ae29387f8ab32126
runs: pure (layer rules); used by the tools
---
# module/rules/windows.mjs

The twelve moments an ability may be used at, by name, and who may be pressed when.

## Does

`ownTurn` is the sheet's button; no place in the engine offers it. Every other is a moment the engine offers or, for `automatic`,
acts at by itself. An ability may name more than one. One that names only `ownTurn` is refused on another Turn, and one that never names it
cannot be pressed at all.

## Holds

- `ABILITY_WINDOWS`, `ABILITY_WINDOW_IDS`, `isAbilityWindow(id)`, `windowsOf(timing)` : always a list.
- One name each: `REACTION_WINDOW`, `ALLY_DAMAGE_STEP_WINDOW`, `ALLY_WINDOW`, `NP_DECLARATION_WINDOW`, `AUTOMATIC_WINDOW`,
  `DAMAGE_STEP_WINDOW`, `COMBAT_PHASE_START_WINDOW`, `DEFENDING_PHASE_START_WINDOW`, `PROCESS_END_WINDOW`, `FATAL_HIT_WINDOW`.
- `ATTACKER_WINDOWS` : the Damage Step and the start of a Combat Phase.
- `usedOnlyDuringOwnTurn(ability)`, `usedOnlyAtWindows(ability)`.

## Connects

None.
