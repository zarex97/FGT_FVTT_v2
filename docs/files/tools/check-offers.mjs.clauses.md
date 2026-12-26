# File Clauses: tools/check-offers.mjs

- F1 @ `abilityOffers` : A list with no gate is found, and one through `offerable` is not.
  - run ``["actor.items.filter(f)", "await offerable(actor.items)"].map((list) => abilityOffers(`function f() {\n  const c = ${list};\n  askOwner({ options: c.map((x) => x) });\n}\n`).length)`` = `[1, 0]`
