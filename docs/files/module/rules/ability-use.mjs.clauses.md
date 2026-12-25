# File Clauses: module/rules/ability-use.mjs

- F1 @ `classifyAbility` : Damage makes an Attack; a block of fixed 0 does not.
  - run ``[{ damage: { multiplier: 2 } }, { damage: { fixed: true, fixedValue: 0 }, phases: [{ kind: "summon" }] }, { isMode: true }, {}].map((system) => classifyAbility({ system }).kind)`` = `["attack", "active", "mode", "passive"]`
- F2 @ `countsAsAttack` : A used Noble Phantasm always spends the Attack.
  - run ``[{ type: "noblePhantasm", system: { countsAsAttack: false } }, { system: { countsAsAttack: false, isSpell: true } }, { system: {} }].map(countsAsAttack)`` = `[true, false, false]`
- F3 @ `targetSpecFor` : With nothing declared, an Attack picks one enemy and anything else its user.
  - run ``[null, { system: {} }].map((item) => targetSpecFor(item, 2).selection.relations)`` = `[["enemy"], ["self"]]`
- F4 @ `needsTargeting` : One that reaches all around its user asks nothing.
  - run ``[{ relations: ["ally"], chooser: "all" }, { relations: ["ally"], count: 1 }].map((selection) => needsTargeting({ system: { phases: [{}], targeting: { anchor: { kind: "self" }, shape: { kind: "chebyshevRadius", r: 2 }, selection } } }))`` = `[false, true]`
