---
file: module/engine/stolen-skills.mjs
sha: 049aa4a09050c6bf
runs: client (the GM's)
---
# module/engine/stolen-skills.mjs

Skills taken from their owner (Insect Eater) and Skills kept from one defeated (Sakura Eater).

## Does

A stolen Item stays with its owner, marked, and counts as not held; the thief gets a copy with its running clock. Given back, the clock goes home. One
roll for each defender of an Attack, after its last hit. The player picks from tags, not names, and may pass. A fourth makes the player give one back.

## Holds

- `stolenOn(thief)`, `stealSkill(thief, owner, item)`, `returnStolen(thief, clone)`, `discardAllStolen(thief)`.
- `rollSkillTheft(state)` : lines for the card. `offerObtainedSkill(killerId, victimId)`.

## Connects

- import module/rules/skill-theft.mjs, module/rules/snapshot.mjs, module/rules/options.mjs : what may be taken, the chance, is the ability in force
- import module/engine/ask.mjs, module/engine/public-ability.mjs, module/engine/public-identity.mjs : asks, tags, names
- import module/engine/board.mjs, module/engine/intents.mjs, module/engine/applier.mjs : the Units, the writes
- late-import module/rules/unit-groups.mjs : BB and the Sakura Five
