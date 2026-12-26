# File Clauses: module/rules/np-strength.mjs

- F1 @ `expectedDamage` : Three hits count three times.
  - run ``((a) => expectedDamage({ system: { damage: { component: "str", multiplier: 1, repeat: 3 } } }, a) === 3 * expectedDamage({ system: { damage: { component: "str", multiplier: 1 } } }, a))({ id: "a", baseAttack: { str: 100, mag: 200 }, modifiers: [], effects: [] })`` = `true`
- F2 @ `expectedDamage` : `instances` change nothing in the figure.
  - run ``((a) => expectedDamage({ system: { damage: { component: "str", multiplier: 1, instances: [{}, { component: "mag", multiplier: 3.5 }] } } }, a) === expectedDamage({ system: { damage: { component: "str", multiplier: 1 } } }, a))({ id: "a", baseAttack: { str: 100, mag: 200 }, modifiers: [], effects: [] })`` = `true`
- F3 @ `harmlessToSelf` : Fixed damage of 0 is harmless; a damage phase is not.
  - run `[harmlessToSelf({ system: { damage: { fixed: true, fixedValue: 0 } } }), harmlessToSelf({ system: { phases: [{ kind: "damage" }] } })]` = `[true, false]`
