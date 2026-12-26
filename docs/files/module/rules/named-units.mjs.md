---
file: module/rules/named-units.mjs
sha: 09ed29aa3ee3eb03
runs: pure (layer rules)
---
# module/rules/named-units.mjs

Who a Unit is by True Name, and which allies stand on its board, how far, and with what Attributes.

## Does

`annotateAllies` writes on each Unit `nearbyAllies`, whether another allied Servant attacked this Turn, and the ally whose
Unparalleled bars its Attacks. The defeated are not counted.

## Holds

- `trueNameSlug(name)` : small letters, and one hyphen for any run of others; accents fall away. Null for none.
- `annotateAllies(units, board)`.

## Connects

- import module/domain/geometry.mjs : the distance, anchor to anchor
- import module/rules/relations.mjs : who is an ally
