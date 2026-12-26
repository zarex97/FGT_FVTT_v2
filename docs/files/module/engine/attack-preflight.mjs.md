---
file: module/engine/attack-preflight.mjs
sha: 8f599f8da6fbfb99
runs: client
---
# module/engine/attack-preflight.mjs

Every gate an Attack must pass before anything is spent or written.

## Does

It asks, in order: the Rank chosen, may this Unit attack at all, the budget, may the ability be used, a seal on MAG, the Master's 25 Health limit,
and the first Round's ban. An ability that stands in for the Normal Attack is found here. Several of its refusals are written in English in the code.

## Holds

- `attackPreflight({attacker, abilityId, placement, board, combat, resume, atWindow})` : `{ok, self, ability, actionKind, free, master, usage}` or `{ok, message}`.
- `usageRefusal(usage, actor)` : the reason in words. `abilityKind` : passed on.

## Connects

- import module/domain/geometry.mjs : how far
- import module/rules/{budget,environment,granted,mag-seal,normal-attack,platforms,registry,relationships,tiers}.mjs : the rules it asks
- import module/engine/{board,press-gate,war}.mjs : the Units, the use gate, War Rules
