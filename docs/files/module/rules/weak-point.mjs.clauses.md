# File Clauses: module/rules/weak-point.mjs

- F1 @ `weakPointChance` : The stamped side is read, and the total does not go below 0.
  - run ``["back", "front"].map((cone) => weakPointChance({ baseChanceBySide: { front: 0, back: 10 }, aoePenalty: -10 }, { defender: {}, attacker: {}, state: { cone, isAoE: cone === "front" } }).chance)`` = `[10, 0]`
- F2 @ `weakPointChance` : An unknown Agility earns no bonus.
  - run ``[{}, { agility: 14 }].map((attacker) => weakPointChance({ baseChanceBySide: {}, agilityBonus: 5 }, { defender: { agility: { value: 14 } }, attacker, state: {} }).chance)`` = `[0, 5]`
- F3 @ `isAvailable` : Only `self:stance:…` is tested; any other condition is taken as met.
  - run ``weakPointChance({ baseChanceBySide: {}, availableWhen: ["self:noSuch:x"] }, { defender: {}, attacker: {}, state: {} }).available`` = `true`
- F4 @ `objectAimable` : A Unit with no AGI Rank may not aim at an object that asks for one.
  - run ``["B", null].map((agi) => objectAimable({ kind: "object", aimRequires: { agiRankAtLeast: "C" } }, { defender: {}, attacker: { parameters: { agi } } }))`` = `[true, false]`
