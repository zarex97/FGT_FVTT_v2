---
file: module/rules/modes.mjs
sha: 8f7a676f85d6a84a
runs: pure (layer rules)
---
# module/rules/modes.mjs

Modes: when one may be switched, what holds it on or off, and what a switch writes.

## Does

`canToggleMode` gives the first refusal: spent, not its Turn, already switched this Turn, negated, locked by a dead Master, bought off,
never switched by hand, compelled, forced, used this Round, still locked by its clock. A compulsion or a `ForceMode` rule holds a mode on
and also switches it on. A Command Spell beats those for its span, not the clock. Conditions are asked each time, never stored.

## Holds

- `canToggleMode(item, unit, ctx)` : `{ok, reason, detail}`. `pricedOnEntry(item)`, `modeSwitchPatch(active, {tick, endedBy})`.
- `endsWithTurn(item)`, `modesEndedByTurn(items, tick)`, `tallyHandler(item)` : for a Mode that ends after a count.
- `compelledOn(item, unit)`, `forcedOn(item, unit)`, `heldOn(slug, unit)`.
- `forcedModes(unit, items, ctx)`, `lapsedConstantModes(items, {tick})` : to switch on. `forcedOffNow(item, unit, board, opts)`.

## Connects

- import module/domain/tick.mjs, module/domain/stamped-record.mjs : spans, and what was used this Round
- import module/rules/predicate.mjs, module/rules/options.mjs : the conditions
- import module/domain/tables.mjs, module/domain/health.mjs, module/domain/rank.mjs : the Health at which it goes off
