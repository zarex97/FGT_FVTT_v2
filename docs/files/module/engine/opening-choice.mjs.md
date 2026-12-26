---
file: module/engine/opening-choice.mjs
sha: 7bd4cf36d2104076
runs: client (the GM's)
---
# module/engine/opening-choice.mjs

Asks what a Unit's player must choose as the War starts, and holds the choice until it is made.

## Does

The choices are a Mode's first state, where a passive field goes, and what a summon roll of 6 may pick. What is owed is written on the Unit, so
a reload asks again. A choice is free. A window that is closed leaves it owed. What was chosen is whispered to the owners and the GM.

## Holds

- `openingChoicesOf(actor)`, `owedChoiceIds(actor)`, `markOpeningChoicesDue({actorIds, ask})`, `askOpeningChoices(actorId)`, `attachOpeningChoice()`.

## Connects

- hear @hook combatStart, @hook createToken : a War starts, or a Servant joins one
- import module/rules/summon-grants.mjs : the picks owed
- import module/engine/{ask,board,public-ability,war}.mjs : asks, the Units, names
- late-import module/engine/ask.mjs, module/engine/applier.mjs, module/engine/intents.mjs, module/engine/fields.mjs, module/rules/bounded-fields.mjs : writes the choice, or places the field
