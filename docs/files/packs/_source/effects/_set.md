---
set: packs/_source/effects/**
runs: content
---
# packs/_source/effects/

The effects: buffs, debuffs and states, one file each.

## Does

Each compiles to an Item of the pack `effects`. The registry reads them at the start; a Unit holds only an effect's id and its own numbers.

## Holds

`polarity`, `volatility`, `stacking`, `baseChance`, `rules`, `periodic` and more; the full list is `effectDef` in `node tools/capability.mjs`.

## Connects

None.
