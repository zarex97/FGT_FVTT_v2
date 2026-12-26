---
file: module/engine/public-ability.mjs
sha: 4df6ac3f49533da5
runs: client
---
# module/engine/public-ability.mjs

What a line calls an ability: a tag for everybody, and its name for those who may know it.

## Does

A stored message always has the tag, such as `SK-3F9A2`. Each client swaps in the name for the GM, an open table, the Unit's owner, and a Faction
that knows it. A Stolen Skill keeps its tag. In a pick list the text of another's ability has its bearer's names taken out.

## Holds

- `abilityTag(item)`, `shownAbility(item)`, `shownAbilityRank(item)`, `shownSource(source, unitId, nameOf)`.
- `readsTruthOf(actor, user)`, `nameForViewer(actor, publicName)`, `truthOfTag(tag)`, `forgetAbilityTruths()`, `swapAbilityTags(root)`, `publicRow(item, owner)`.

## Connects

- import module/rules/public-ability.mjs, module/rules/identity.mjs : the tag, and is the Unit known
- import module/engine/intel.mjs, module/engine/war.mjs, module/engine/board.mjs : does the viewer's Faction know it, is information closed, the Unit
