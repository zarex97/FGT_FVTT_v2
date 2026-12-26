---
file: module/rules/public-ability.mjs
sha: 211efad8fcf0f34e
runs: pure (layer rules)
---
# module/rules/public-ability.mjs

What the table calls an ability of a Servant not yet revealed: a tag such as `NP-X5R76`, and text with the names taken out.

## Does

The tag is a hash of War, Unit and ability: the same all War long, another in the next, and never stored. No tag has 0, 1, I or O.
`scrubbedText` replaces the ability's own name, the bearer's, its other abilities' and other Servants', longest first.

## Holds

- `publicTagOf(ability, {warId, unitId})`, `tagPrefix(ability)` : NP or SK. `PUBLIC_TAG` : the pattern; it is global, so reset it.
- `scrubbedText(text, {names, others, ownName, abilities, rank})`.

## Connects

None.
