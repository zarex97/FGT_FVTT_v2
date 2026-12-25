---
file: module/rules/authoring/index.mjs
sha: 7de8d4d26e5a1a49
runs: pure (layer rules)
---
# module/rules/authoring/index.mjs

The door to the authoring vocabulary: what the ability editor may offer, by family.

## Does

It gathers six tables of descriptors and passes the rest on. `describe` answers null for a word it does not know, so an ability
with a module's own rule element still opens in the editor.

## Holds

- `describe(family, id)` : families `element`, `phase`, `requirement`, `csRequirement`, `timing`, `field`. `FAMILY_NAMES`.

## Connects

- reexport module/rules/authoring/*.mjs : the tables and their helpers
- import module/rules/authoring/elements.mjs, module/rules/authoring/phases.mjs, module/rules/authoring/requirements.mjs, module/rules/authoring/timing.mjs, module/rules/authoring/ability.mjs : for `describe`
