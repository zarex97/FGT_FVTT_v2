---
file: module/engine/true-name.mjs
sha: 46babcbd635fd692
runs: client (the GM's)
---
# module/engine/true-name.mjs

Learning a True Name: of a Noble Phantasm used nearby, and of an enemy Servant met for the first time.

## Does

The die and the result are whispered to the witness's player and the GM. What was learned goes into the Notebook and the Faction's Dossier. Nobody
rolls for what they know already. A Servant that hides its information is read only after a Luck Check against its own Luck, which costs 1 Luck.

## Holds

- `witnessNP(userActor, ability, board)` : each roll. `learnServantPage(entry, board)` : `{learned, roll}` or null. `hidesInformation(unit)`.

## Connects

- import module/engine/board.mjs, module/engine/public-identity.mjs, module/engine/notebook.mjs : the Units, names, the page
- late-import module/engine/intel.mjs : the Dossier
- late-import module/rules/checks.mjs, module/rules/difficulty.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the Luck Check and its price
