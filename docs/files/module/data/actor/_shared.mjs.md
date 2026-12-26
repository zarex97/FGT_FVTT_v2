---
file: module/data/actor/_shared.mjs
sha: d778129a04cbf624
runs: browser; the test world
---
# module/data/actor/_shared.mjs

The fields that several kinds of Unit have in common.

## Does

It gives back plain objects of fields, to be spread into a model. A write to a field that no model declares is dropped by
Foundry without a word, so most fields here carry the story of the write that was lost.

- **`unitCommon`**, every Unit: identity and War, rules of its own, Health, Agility and Luck, MOV and Range, attributes,
  facing, defeat, pools, concealment, Home Base stay.
- **`combatantCommon`**, Servants and summons: parameters, Base Attack with granted steps and permanent penalty, Normal
  Attack, Sustainability, form, channel, seen Units, the Turn and Round Records.
- **`normalAttackField`**: component, element and how much of it, delivery, bands by Range, area, whom it hits.
- **`turnStateField`**: the Turn Record. The same list stands in `module/domain/stamped-record.mjs`; a test compares them.

## Holds

- `unitCommon()`, `combatantCommon()`, `normalAttackField()`, `turnStateField()`.

## Connects

- import module/domain/enums.mjs : the deliveries
- import module/data/fields.mjs : `RankField`, `TickField`, `resourceField`
