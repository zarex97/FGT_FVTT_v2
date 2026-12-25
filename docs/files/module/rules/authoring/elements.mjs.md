---
file: module/rules/authoring/elements.mjs
sha: b79217a9c6468521
runs: pure (layer rules); used by the tools
---
# module/rules/authoring/elements.mjs

Every rule element the engine runs, in a GM's words, with the fields each has.

## Does

It is data for the editor. Every element also has a predicate, and may wait for an attack (`defer`). Any element may stand in any of
the three lists of a document. It offers `TargetingModifier`, which the engine collects and nothing reads.

## Holds

- `ELEMENT_DESCRIPTORS`, `ELEMENT_IDS`. `elementsForBucket(bucket)` : `rules`, `passiveRules` or `activeRules`.

## Connects

- import module/rules/authoring/contract.mjs : `describeTable`
