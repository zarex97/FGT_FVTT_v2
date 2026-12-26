---
file: module/content/authored-fields.mjs
sha: 89762e637cb3706a
runs: pure; the content sync, the YAML export and the tools
---
# module/content/authored-fields.mjs

Which fields of a document belong to the pack and which to the world, so that a content update never resets a match.

## Does

A field in the authored list is the pack's: a sync writes it. Everything else, such as Health and positions, is the world's.
Some authored fields are only seeded: the pack gives the first value and play owns it from then on. Three blocks are split:
the pack states the settings and play owns part of them.

A new authored field must be added here, or a sync leaves it as it was.

## Holds

- `AUTHORED_ACTOR_KEYS`, `AUTHORED_ITEM_KEYS` : what a pack document may state.
- `SEEDED_THEN_OWNED` : seeded only: Agility, Luck, Resources, stance, `summonerId`, `identityRevealed`; an item's `active`,
  `timesUsed`, `quantity`, `shieldHealth` and more.
- `SEEDED_BY_TYPE` : the same for one Actor type: a Master's rolled `rank`, `zon`, `baseAttack`, `commandSpells`; a
  platform's `baseAttack`.
- `COOLDOWN_OWNED_BY_WORLD`, `SUMMON_VARIANT_OWNED_BY_WORLD`, `LINKED_GROUP_OWNED_BY_WORLD` : the parts of split blocks.
- `ownedByWorld(kind, key, type)` : whether a sync must leave the field alone.

## Connects

None.
