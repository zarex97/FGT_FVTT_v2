# File Clauses: module/engine/teaching.mjs

- F1 @ `teachableCopies` : Nobody teaches himself, and only a Servant learns.
  - run `teachableCopies({ id: "a", items: [] }, { id: "b", type: "master", items: [] })` = `{ ok: false, reason: "notAServant" }`
- F2 @ `teachableCopies` : A Skill the learner has already is not offered.
  - run `teachableCopies({ id: "a", items: [{ system: { copiedFrom: "x" } }] }, { id: "b", type: "servant", items: [{ system: { contentId: "x" } }] })` = `{ ok: false, reason: "nothingToTeach" }`
- F3 @ `cancelTeachingOnHit` : A Process with no Damage Step does not end it, and neither does an ally's.
  - has `h.state === "damage"` `!== "enemy") return false`
