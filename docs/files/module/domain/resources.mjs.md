---
file: module/domain/resources.mjs
sha: 66a72eaca344660e
runs: everywhere; pure (layer domain)
---
# module/domain/resources.mjs

A Unit's own pools, such as PRS Tokens: read, spend, clamp, name, and find the path to write.

## Does

A pool is `{value, max}` under `system.resources`. `max: null` is a counter with no ceiling. Content names a pool by its bare
name; `resourcePathFor` asks the Unit whether it has such a pool, since `luck` and `agility` stand at the top level instead.

## Holds

- `resourceValue`, `resourceMax`, `canSpend(unit, key, amount)`, `afterChange(unit, key, delta)` : within 0 and the ceiling.
- `resourcePath(key)`, `resourcePathFor(key, unit)` : the dotted path under `system`.
- `resourceLabel(key)` : the name a person reads: `fragarachTokens` is "Fragarach Tokens", `prs` is "PRS".

## Connects

None.
