# File Clauses: module/rules/command-spells.mjs

- F1 @ `canSpend` : A requirement it does not know refuses by name.
  - run ``canSpend({ requirements: [{ kind: "noSuch" }] }, { master: { commandSpells: 3 }, servant: { id: "s" } })`` = `{ ok: false, reason: "noSuch", cost: 1 }`
- F2 @ `canSpend` : No spells left, no Servant, or the enemy's Turn refuse.
  - run ``[{ master: { commandSpells: 0 }, servant: { id: "s" } }, { master: { commandSpells: 3 } }, { master: { commandSpells: 3, factionId: "r" }, servant: { id: "s" }, window: "ownTurn", board: { actingFactionId: "b" } }].map((ctx) => canSpend({}, ctx).reason)`` = `["cost", "noServant", "notOwnTurn"]`
- F3 @ `hasRevivalAvailable` : It reads the old `Revive` handlers, not `unit.revivals`, so a Servant with Guts left is offered Survive Kill.
  - run ``canSpend({ requirements: [{ kind: "noOtherRevival" }] }, { master: { commandSpells: 3 }, servant: { id: "s", revivals: [{ id: "guts", priority: 200, charges: 1 }] } }).ok`` = `true`
- F4 @ `processRoleOf` : A command is placed by what it does.
  - run ``[{ kind: "modifyDamage", side: "attacker" }, { kind: "survive" }, { kind: "statChange" }].map((e) => processRoleOf({ effect: [e] }))`` = `["attacker", "defender", null]`
- F5 @ `teleportPanels` : Only free panels in reach of the Master are offered.
  - run ``teleportPanels({ kind: "teleport", anchor: "master", withinPanels: 1, unitId: "s" }, { master: { id: "m", panel: { i: 0, j: 0 } }, board: { bounds: { iMin: 0, jMin: 0, iMax: 1, jMax: 1 }, units: [{ id: "x", panel: { i: 0, j: 1 } }] } })`` = `[{ i: 1, j: 0 }, { i: 1, j: 1 }]`
