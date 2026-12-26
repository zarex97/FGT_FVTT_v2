---
file: module/rules/np-scale.mjs
sha: 49b86c9a1f241a32
runs: pure (layer rules)
---
# module/rules/np-scale.mjs

The rising scale of Noble Phantasm tags, and whether one reaches a threshold.

## Does

Anti-Unit, Army, Fortress, Country, World, in that order. The highest scale tag an NP carries counts. Other tags are
qualifiers and never compare; an unknown scale reaches nothing. The same list stands in `module/domain/enums.mjs`.

## Holds

- `NP_TAG_SCALE`, `NP_TAG_QUALIFIERS`.
- `scaleOf(tags)` : its place, -1 for none. `scaleTagOf(tags)` : its name. `meetsTagThreshold(tags, required)`.

## Connects

None.
