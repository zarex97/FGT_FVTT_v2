---
file: module/rules/reactions.mjs
sha: ca14fd62ec0f9d92
runs: pure (layer rules)
---
# module/rules/reactions.mjs

Which abilities may be offered at a moment: when Attacked, at a Damage Step, or for an ally in danger.

## Does

It leaves out what is on cooldown, spent, used up for this Turn or Round, or refused by a requirement the Unit can answer alone. It is
only the offer: `module/engine/press-gate.mjs` asks the use gate of each one. An ally's ability is also held to its reach (to
the one in danger, or to the attacker), the kind and Rank of the attack, and whether it is an area. Reach is anchor to anchor.

## Holds

- `abilitiesAtWindow(unit, window)`, `reactionAbilities(unit)` : at `whenAttacked`. `windowSubject(snapshot, items)` : the Unit to ask with.
- `reactionOptions(base, unit)`, `abilityFromOption(event)` : the form `ability:<id>`. `ATTACKER_WINDOWS` : from windows.
- `allyReactions({defender, board, attack, attacker, actorFor})` : `[{ability, ownerId, ownerName}]`.

## Connects

- import module/rules/windows.mjs : the moments
- import module/rules/items.mjs : the requirements a Unit answers alone
- import module/rules/costs.mjs : a category's limit per Turn
- import module/rules/untouchable.mjs, module/rules/relations.mjs : who counts as an ally here
- import module/rules/damage/pipeline.mjs : is it a Noble Phantasm's attack
- import module/rules/identity.mjs : the owner's public name
- import module/domain/geometry.mjs, module/domain/rank.mjs : reach, and the attack's Rank
