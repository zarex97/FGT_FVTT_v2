---
file: module/rules/summon-variant.mjs
sha: 8908b1e25174c9af
runs: pure (layer rules); used by its test alone
---
# module/rules/summon-variant.mjs

Which form a coin at the summon gives a Servant: 1 is heads.

## Does

It answers the branch's id and overrides. The summon itself does this by its own lines in `module/engine/summon.mjs`; nothing in
`module/` calls this file.

## Holds

- `resolveSummonVariant(spec, rollTotal)` : `{id, overrides}` or null.

## Connects

None.
