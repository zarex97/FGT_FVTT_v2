---
file: module/rules/form.mjs
sha: 97fd3a326527f2bc
runs: pure (layer rules)
---
# module/rules/form.mjs

The form a Unit has taken: which abilities it keeps, who it then is, and which stats are replaced.

## Does

A form is an ability's `form` block, and `system.formTaken` names it. The Unit and its contract stay. `keptByForm` is the one door
for its abilities: one its summon roll never gave, one that belongs to another form, and one the form drops are not his.
`heldNow` says whether it is his at all; a dropped one still is, greyed. A Class taken for a time beats the form's.

## Holds

- `formOf(actor)` : `{id, abilityId, spec}` or null. `keptByForm(actor, item)`, `heldNow(actor, item)`.
- `formSheet(actor)` : True Name, Classes, alignment, Region, parameters, Base Health, as they stand now.
- `formOverrides(actor)` : the replaced stats, with a Range that grew.

## Connects

- import module/rules/summon-grants.mjs : whether a summon roll gave the ability
