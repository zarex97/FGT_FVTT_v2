---
file: module/rules/card-visibility.mjs
sha: bde69595f0036b69
runs: pure (layer rules)
---
# module/rules/card-visibility.mjs

What each viewer of a chat card is shown.

## Does

It hides by side, never by name. The GM and an open table read all; each side reads its own rows and those of no side, since a
row with no side is a fact of the board. A bystander gets no breakdown (`null`). What is hidden is counted, not passed over in silence.
A roll for the GM alone stays so at an open table too.

## Holds

- `VISIBILITY_MODES` : `filtered` (one message, drawn by each client) and `strict` (a whisper to each side).
- `cardFor(result, viewer)` : an attack's card. `skillEffectsFor(rows, viewer)` : a Skill's effect rows; its caster sees all.
- `redactBreakdown(rows, who)` : for the stage table. `redactSources(rows, side)` : for flat rows. `effectLine(e)` : one outcome as text.

## Connects

None.
