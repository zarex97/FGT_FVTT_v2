---
file: module/rules/ordering.mjs
sha: 6a4a7583df24e37a
runs: pure (layer rules)
---
# module/rules/ordering.mjs

In which order rule elements apply, so that every client counts the same number.

## Does

Each key has a band: Rank shifts first, then additions, auras collected, what reads auras, multipliers, chances, absolute sets,
immunities, bounds, suppressions. Within a band the source's id decides, never the order documents loaded in. An unknown key is
an addition. An element may state its own `priority`.

## Holds

- `PRIORITY_BANDS`, `BY_KEY`, `bandOf(element)`, `orderElements(elements)` : a new list.

## Connects

None.
