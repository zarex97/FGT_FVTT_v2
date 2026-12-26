# File Clauses: module/rules/concealment.mjs

- F1 @ `concealmentProfile` : With no Rank it is found at once, and gives 4 to Evade.
  - run ``((p) => [p.rank, p.evade, p.discover])(concealmentProfile({}))`` = `[null, 4, 100]`
- F2 @ `reactionsRefused` : An equal AGI Rank may answer the first; the second wants a higher one.
  - run ``["B", "A", "EX"].map((agi) => { const a = { effects: ["presenceConcealment"], parameters: { agi: "A" } }; const d = { parameters: { agi } }; return [reactionsRefused(a, d).length, reactionRefusedByAgility(a, d).length]; })`` = `[[2, 3], [0, 3], [0, 0]]`
- F3 @ `hiddenFromViewer` : Hidden from enemies, not from its own side.
  - run ``["red", "blue"].map((id) => hiddenFromViewer({ factionId: "red", effects: ["presenceConcealment"] }, { userId: id }, [{ id: "red", userIds: ["red"], allies: [] }, { id: "blue", userIds: ["blue"], allies: [] }]))`` = `[false, true]`
- F4 @ `canUseWhileConcealed` : A Skill aimed at enemies is refused, one that deals damage is not.
  - run ``[{}, { damage: {} }, { usableWhileConcealed: true }].map((x) => canUseWhileConcealed({ system: { targeting: { selection: { relations: ["enemy"] } }, ...x } }).ok)`` = `[false, true, true]`
