---
file: module/apps/war-rules.mjs
sha: e9bbbf4f09245635
runs: client (a GM's)
---
# module/apps/war-rules.mjs

The window of a War's rules, and the same window for the defaults of new Wars.

## Does

It keeps to the War it was opened for. A rule that may not change once the War has started is shown closed, with the reason. The setup wizard draws its rows from here too.

## Holds

- `warRuleRows(valueOf, {war, keys, prefix, locked})`, `WarRulesApp` : `open()`, and `WarRulesApp.Defaults`.

## Connects

- path templates/apps/war-rules.hbs : the page
- import module/domain/war-rules.mjs, module/engine/board.mjs, module/engine/war.mjs : the rules, the sides, reads and writes
