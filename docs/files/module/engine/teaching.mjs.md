---
file: module/engine/teaching.mjs
sha: 6ca5f4817b5db103
runs: client (the GM's)
---
# module/engine/teaching.mjs

Chiron's teaching: gives a copied Skill to a Servant next to him after some Turns.

## Does

He picks a copy, the learner's player agrees unless one player holds both, and neither can Act until it ends. A hit from an enemy, a defeat or
moving apart ends it early, with a line. Only its own lock is lifted. Its lines print the Skill's name to the table.

## Holds

- `TEACH_REASONS`, `TEACH_CANCEL_CAUSES`, `teachableCopies(teacher, learner)`, `startTeaching({teacher, learnerId, phase})`, `runTeachings(tick)`.
- `cancelTeaching(record, cause)`, `cancelTeachingOnHit(state)`, `cancelTeachingOf(unitId)`, `cancelTeachingsApart()`, `attachTeaching()`.

## Connects

- hear @hook updateToken : they may have moved apart
- import module/domain/geometry.mjs, module/domain/tick.mjs, module/rules/relations.mjs : how far, how long, is it an enemy
- import module/engine/{board,intents,applier,war,public-identity}.mjs : the Units, the writes, names
- late-import module/engine/ask.mjs, module/engine/copy.mjs : asks, and makes the copy
