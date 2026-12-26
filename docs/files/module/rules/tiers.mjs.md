---
file: module/rules/tiers.mjs
sha: 9a86c7f1b4c2a573
runs: pure (layer rules); used by the tools
---
# module/rules/tiers.mjs

A Skill's bracketed figures: the tier a use reads, bought with tokens or chosen as a Rank.

## Does

An effect definition says that its tokens are spent (`spentForTier`), and the ability says what each tier is (`tiers`). At most
`max` tokens go, those nearest their end first. `tierView` shows the ability at one tier: rank, cooldown, damage, and every
`"@tier.<key>"` in its phases filled in. Everything else reads through to the document.

## Holds

- `TIER_REF`, `tierSpend({ability, instances, defOf})` : `{defId, spentIds, tier}` or null. `tierIndex(ability, spent)`.
- `tierView(ability, index)` : a Proxy. `chosenTierView(ability, chosen)` : null when no tier holds the choice.
- `resolveTierRefs(node, refs)` : a copy. `tierRefsIn(node)` : the names used, for the content check.

## Connects

None.
