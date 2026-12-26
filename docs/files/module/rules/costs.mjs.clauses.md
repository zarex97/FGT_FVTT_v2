# File Clauses: module/rules/costs.mjs

- F1 @ `canUseAbility` : A cooldown is said before the Round, and with no War nothing may be used.
  - run ``[{}, { cooldown: { remaining: 3 } }].map((x) => canUseAbility({ ability: { isNP: true, rank: "B", ...x }, unit: { contract: "contracted" }, master: { health: 999 }, round: 1 }).reason)`` = `["round", "cooldown"]`
  - run `canUseAbility({ ability: {}, unit: {}, clockRunning: false }).reason` = `"noMatch"`
- F2 @ `canUseAbility` : An ability for its own Turn is refused in another's.
  - run ``["r", "b"].map((actingFactionId) => canUseAbility({ ability: { timing: { window: "ownTurn" } }, unit: { factionId: "r" }, actingFactionId }).ok)`` = `[true, false]`
- F3 @ `resolveCosts` : A cost that names another takes its place.
  - run `resolveCosts([{ id: "npCost", kind: "masterHealth", amount: 50 }, { id: "x", kind: "masterHealth", amount: 20, supersedes: ["npCost"] }]).charged.map((c) => c.id)` = `["x"]`
- F4 @ `cannotPay` : A price equal to the Master's Health cannot be paid.
  - run ``[20, 21].map((health) => canUseAbility({ ability: { additionalCosts: [{ kind: "masterHealth", amount: 20 }] }, unit: {}, master: { id: "m", health } }).ok)`` = `[false, true]`
- F5 @ `useClassesOf` : No ability is a Normal Attack, and a Skill that is an NP by category answers to an NP Seal.
  - run `[null, {}, { categorizedAsNP: true }, { category: "spell" }].map(useClassesOf)` = `[["attack"], ["skill"], ["np"], ["spell"]]`
