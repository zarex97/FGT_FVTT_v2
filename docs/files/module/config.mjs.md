---
file: module/config.mjs
sha: d869d3a78856f77d
runs: browser
---
# module/config.mjs

`CONFIG.FGT`: the public surface a module may change: ranks, Classes, tables, budgets, gates, rule elements.

## Does

Declares one object. Budgets and gates here are the published numbers; a War's own gates come from its War Rules, and the
rules keep their defaults in `module/rules/np-gate.mjs`.

## Holds

- `FGT` : `ranks`, `servantClasses` and `parameters` (word to language key), `tables`, `budgets`, `gates`, `effects`, `dice`,
  `ruleElements`.

## Connects

- import module/domain/tables.mjs : `tables`
- import module/domain/enums.mjs : grades, Classes and parameters
