---
file: module/apps/enrich.mjs
sha: 5312a2e2967c8df2
runs: client
---
# module/apps/enrich.mjs

Turns written text into text with links, and lists an effect's facts for its sheet.

## Does

It is the only place that asks Foundry to enrich text. Dice in a text are not made rollable, since all dice go through the engine.

## Holds

- `enrichText(text)`, `enrichAbilityCards(groups)`, `effectFacts(system)` : null for what is no effect.

## Connects

None.
