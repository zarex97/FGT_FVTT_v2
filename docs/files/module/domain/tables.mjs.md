---
file: module/domain/tables.mjs
sha: a21e5d8aa810c415
runs: everywhere; pure (layer domain)
---
# module/domain/tables.mjs

Every table keyed by Rank, as data, and `lookup`, the one reader.

## Does

| Kind | A Rank finds |
|---|---|
| `scaled` | the grade's value plus `perStep` for each + or -; an exact Rank in `overrides` comes first |
| `banded` | the band that names the exact Rank, else the one that names its grade; steps do not count |
| `threshold` | the first cut point it reaches; by grade alone with `byGrade` |
| `equality` | the exact Rank only |

A null Rank gives the table's `fallback`, else its `default`. A dice formula with steps comes back as `{formula, bonus}`,
since the bonus is added after the roll.

## Holds

- `TABLES` : Max Health, Agility, Luck, Base Attack; Noble Phantasm costs; each class skill's figures; collision damage;
  a few Servants' own tables.
- `lookup(id, rank)` : throws on an unknown table. `lookupNumber(id, rank)` : throws on anything but a number.
- `HOME_BASE_ESCAPE_MODIFIER` : -3, for the Nameless Forest's Luck Check at home. Lower is easier.

## Connects

- import module/domain/rank.mjs : grades, steps and order
