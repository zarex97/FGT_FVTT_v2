---
file: module/apps/summon-dialog.mjs
sha: fa0b0b4f89cfd17f
runs: client (a GM's)
---
# module/apps/summon-dialog.mjs

The window that summons a Servant: choose, roll, roll a line again, confirm.

## Does

Changing the Master or the Region rolls nothing again; another Servant does. Once the War has started no line is rolled again. More steps than the Master may give are refused.

## Holds

- `SummonDialog` : `open({contentId})`.

## Connects

- path templates/apps/summon-dialog.hbs : the page
- import module/engine/{board,summon,war}.mjs : the summon
- import module/rules/{environment,master-rank}.mjs, module/apps/summon-present.mjs : Regions, the Master's steps, a line as words
