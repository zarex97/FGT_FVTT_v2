# File Clauses: module/engine/substitution.mjs

- F1 @ `substituteIntoAttack` : It leaves its panel before the summons are placed.
  - before `I.move(ownerId, [to])` `await placeSummonsAround(doc, from, contentIds)`
- F2 @ `substituteIntoAttack` : The new defender has no reaction.
  - has `forbiddenReactions: [...NO_REACTION]` `defenderInert: true`
