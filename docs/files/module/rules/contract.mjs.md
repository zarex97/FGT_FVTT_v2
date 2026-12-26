---
file: module/rules/contract.mjs
sha: 95ab545edb37101d
runs: pure (layer rules)
---
# module/rules/contract.mjs

Contracts with a Servant: who may try, what must be rolled, and who gets a dead Master's Servants.

## Does

A Master or a Caster may try, next to the Servant, with no other enemy within 2 panels of the one who tries. An ally needs no roll,
and may not take an Unbound Servant. An enemy needs 5 or 6, a 6 when it is Unbound, on every die. Independent Action raises the
number of dice; EX and A+ forbid it. After a Master falls, the killer's Master claims its Servants unless Independent Action or Kill
Humans refuses. Enemy means another Faction that is not in `allyFactionIds`, a field nothing writes.

## Holds

- `CONTRACT_REFUSALS`. `canAttemptContract(contractor, servant, board)`, `contractPlan(contractor, servant, board)`.
- `rollsRequired(servant, byEnemy)` : 1 to 4, or `Infinity`. `contractOutcome(plan, rolls)` : `{success, reason, descriptors}`.
- `conquestContract({killer, deadMaster, board})` : `{ok, reason, descriptors, refused}`; a legion gets its Command Spells once.

## Connects

- import module/domain/rank.mjs : Independent Action's Rank
- import module/domain/geometry.mjs : distance, anchor to anchor
