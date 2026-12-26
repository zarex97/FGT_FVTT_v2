---
file: module/rules/authoring/requirements.mjs
sha: 7b23753c4e443fbe
runs: pure (layer rules); used by the tools
---
# module/rules/authoring/requirements.mjs

Every requirement an ability or a Command Spell may state, in a GM's words, with its fields.

## Does

Two tables that must not mix: an ability asks about its own Unit, a Command Spell about somebody's Servant and an attack. Both
engine readers answer false to a word they do not know, so a missing word is an ability nobody can ever use.
`inZone` takes `zoneId` in the first and `zone` in the second.

## Holds

- `REQUIREMENT_DESCRIPTORS`, `REQUIREMENT_IDS` : 33. `CS_REQUIREMENT_DESCRIPTORS`, `CS_REQUIREMENT_IDS` : 14.
- `requirementsFor(itemType)` : the second for `commandSpell`, else the first.

## Connects

- import module/rules/authoring/contract.mjs : `describeTable`
