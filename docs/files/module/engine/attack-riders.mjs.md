---
file: module/engine/attack-riders.mjs
sha: 6fade526c621d4f5
runs: client (the GM's)
---
# module/engine/attack-riders.mjs

Offers a Noble Phantasm that goes with a Normal Attack, such as U-Olga Marie's Four Elements.

## Does

It may roll a die whose face changes the Attack, or simply be cast with it. A face that works once a Turn reads as the blank face after that. A
face that lets the player choose never offers itself or a spent one. A face may owe a second Attack, declared once when the first is over.

## Holds

- `faceKey(abilityKey, face)`, `landedFace(rider, rolled, used)`, `choosableFaces(rider, used, {excludeFaces})`.
- `offerAttackRiders({attackerDoc, ability, attackSpec, range, board})` : what the Attack becomes, or null. `riderLockedReactions(first)`, `offerRiderFollowUp(state, {resolveAttack})`.

## Connects

- import module/rules/options.mjs, module/rules/predicate.mjs : does it go with this Attack
- import module/engine/{applier,ask,board,combat-process,intents,press-gate,public-identity}.mjs : may it be used, asks, writes, names
- late-import module/engine/skill-use.mjs : casts it
