---
file: module/apps/hud/present.mjs
sha: 7ce8a9a72ed1f901
runs: pure
---
# module/apps/hud/present.mjs

What the action bar shows for a Unit, from plain facts.

## Does

It gives the rows in order and leaves out empty ones, the picture and name a viewer may see, and each slot's state with the reason when it is dead.

## Holds

- `rowsFor({actions, abilities, fields, effects, pins})`, `slotFor(ability, {verdict, cost, turnsPerRound, counter})`, `modeSlotVerdict(spec)`, `portraitBlock(unit, faces)`, `abilityArt(ability)`, `GROUP_GLYPH`, `cooldownPct(remaining, max, turnsPerRound)`, `slideClearOf(unit, bar, panel)`. `isBlankPortrait` : passed on.

## Connects

- import module/apps/actor-sheet/present.mjs, module/domain/tick.mjs : a clock as words, Turns
