# File Clauses: module/rules/control.mjs

- F1 @ `controllerOf` : A chain of charms goes to the last charmer's owner.
  - test `test/unit/control.test.mjs` `follows a chain of charms to whoever actually holds the charmer`
- F2 @ `actingFactionOf` : With the charmer gone, control goes to the GM and the Turn stays with the Unit's own Faction.
  - run ``((u) => [controllerOf(u, { units: [] }), actingFactionOf(u, { units: [] })])({ id: "u", ownerUserId: "p", factionId: "red", effectInstances: [{ defId: "charm", sourceUnitId: "gone" }] })`` = `[null, "red"]`
- F3 @ `charmSource` : A suppressed charm holds nothing.
  - run `charmSource({ effectInstances: [{ defId: "charm", sourceUnitId: "x", suppressed: true }] })` = `null`
- F4 @ `gmControlled` : What a GM's Unit summoned is the GM's too.
  - run `gmControlled({ id: "h", summonerId: "g" }, { units: [{ id: "g", formController: "gm" }] })` = `true`
