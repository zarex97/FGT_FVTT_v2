# File Clauses: module/engine/held-object.mjs

- F1 @ `destroyHeldObject` : It happens once.
  - has `(holder.effects ?? []).includes(spec.destroyedMark)) return`
- F2 @ `destroyHeldObject` : The card is posted before the form changes.
  - before `await ChatMessage.create(` `await transformUnit(holderId`
