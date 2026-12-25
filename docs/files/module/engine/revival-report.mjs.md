---
file: module/engine/revival-report.mjs
sha: 455c809d2879dc4e
runs: client (the War's GM)
---
# module/engine/revival-report.mjs

Says on a card that a Unit came back, or why it did not.

## Does

It takes a log entry: revived, failed, a die that missed or was barred, a source held by its clock, effects that ended with the one who gave them.
Dice, charges left and restored pools are said too.

## Holds

- `revivalCard(entry, nameOfUnit, nameOfSource, t)` : HTML. `postRevival(entry)` : the source is named by its field, its ability or its effect.

## Connects

- import module/engine/board.mjs, module/engine/war.mjs, module/engine/public-ability.mjs : the Unit, the War's GM, the ability's name
- late-import module/engine/public-identity.mjs, module/engine/board.mjs, module/rules/registry.mjs : public names
