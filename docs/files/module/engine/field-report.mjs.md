---
file: module/engine/field-report.mjs
sha: e3e753a67ab63792
runs: client (the War's GM)
---
# module/engine/field-report.mjs

The cards of what fields and periodic damage did at a Turn's or Round's end.

## Does

One card for each field, one line for each loss, roll, heal and effect in order. Periodic damage has a card and log entries of its own. A closed
field says why it closed; a reason without words reads as ended.

## Holds

- `fieldEventsIn(intents)`, `lineFor(e, t)`, `fieldReportCards(entries, nameOf, t, titleKey)`, `postFieldReports(entries, opts)`.
- `periodicTicksIn(intents, nameOf, tick)`, `periodicCard(ticks, t, titleKey, effectName)`, `postPeriodicReport(intents, io, titleKey)`.
- `fieldClosedCard(name, reason, t)`, `postFieldClosed(name, fieldId, reason)`.

## Connects

- import module/engine/board.mjs, module/engine/war.mjs : the Unit, the Turn, the War's GM
- late-import module/engine/public-identity.mjs, module/engine/board.mjs, module/rules/registry.mjs : public names, effect names
