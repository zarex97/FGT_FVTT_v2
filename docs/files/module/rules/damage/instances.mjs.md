---
file: module/rules/damage/instances.mjs
sha: 2b93be7c1a1e3d55
runs: pure (layer rules); used by the tools
---
# module/rules/damage/instances.mjs

What one damage block holds: its hits, its Base Attack, its known keys, and Break.

## Does

`repeat: N` and `instances: [...]` say the same thing, so both become one list of specs. The block's own fields are the default of
each instance. Both together throw. The Base Attack may be written in three ways (`base`, `sources`, `component`), read here alone.

## Holds

- `expandInstances(damage)` : one spec per hit, at least one. `damageBaseOf(block)` : `{sources}` or `{fixedValue}`, or null.
- `DAMAGE_BLOCK_KEYS` : every key a block may carry; the content check refuses others.
- `breakMultipliers(block)` : Break as a multiplier that asks for a Block. A chance other than 100 throws.

## Connects

None.
