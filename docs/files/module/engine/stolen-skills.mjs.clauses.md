# File Clauses: module/engine/stolen-skills.mjs

- F1 @ `stolenOn` : A copied Skill that was not stolen is not counted.
  - run `stolenOn({ items: [{ id: "a", system: { stolenFrom: { unitId: "x" } } }, { id: "b", system: { grantedBy: "y" } }] }).map((i) => i.id)` = `["a"]`
- F2 @ `stealSkill` : The owner's Mode goes off before the copy is made.
  - before `I.setMode(owner.id` `thief.createEmbeddedDocuments("Item"`
