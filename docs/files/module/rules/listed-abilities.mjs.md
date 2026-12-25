---
file: module/rules/listed-abilities.mjs
sha: 99833e853cb10b85
runs: pure (layer rules)
---
# module/rules/listed-abilities.mjs

Enuma Elish's lists: fields it ends, abilities it seals on whoever it hits, and effects those abilities caused.

## Does

An ability is listed by content id, or by a tag its sheet prints; never by words in its name. A tagged area ends; a tagged ability
that makes no area seals its bearer. A sealed ability's area stands, and does nothing.

## Holds

- `fieldsEndedBy(spec, self, board)` : fields the user stands in. `struckAbilities(phase, items)` : `[{item, row}]`.
- `causedBy(item, bearerId, units)` : the instances it placed. `fieldSealed(field, board)`.

## Connects

None.
