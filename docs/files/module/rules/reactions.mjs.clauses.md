# File Clauses: module/rules/reactions.mjs

- F1 @ `abilitiesAtWindow` : A cooldown, or a limit of once a Turn that is used, takes it off the list.
  - run ``((sys, used = []) => abilitiesAtWindow({ turnState: { abilitiesUsed: used }, items: [{ id: "a", system: { timing: { window: "whenAttacked" }, ...sys } }] }, "whenAttacked").length)({ cooldown: { remaining: 1 } })`` = `0`
  - run ``[[], ["a"]].map((used) => abilitiesAtWindow({ turnState: { abilitiesUsed: used }, items: [{ id: "a", system: { oncePerTurn: true, timing: { window: ["ownTurn", "whenAttacked"] } } }] }, "whenAttacked").length)`` = `[1, 0]`
- F2 @ `allyReactions` : One that answers Noble Phantasms is not offered against another attack.
  - run ``["np", "normal"].map((kind) => allyReactions({ defender: { id: "d", panel: { i: 0, j: 0 } }, attack: { kind }, board: { units: [{ id: "d", panel: { i: 0, j: 0 } }] }, actorFor: () => ({ items: [{ id: "r", system: { timing: { window: "whenAllyAttacked", radius: 3, againstKind: "np" } } }] }) }).length)`` = `[1, 0]`
- F3 @ `abilityFromOption` : Any other option gives null.
  - run `[abilityFromOption("ability:x"), abilityFromOption("evade")]` = `["x", null]`
