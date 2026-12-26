# File Clauses: module/rules/snapshot.mjs

- F1 @ `snapshotUnit` : A Unit without a Master is Free, whatever its sheet stores.
  - run ``[null, "m"].map((masterId) => snapshotUnit({ id: "s", type: "servant", items: [], effects: [], system: { masterId, contract: "contracted" } }, { panel: { i: 0, j: 0 } }).contract)`` = `["free", "contracted"]`
- F2 @ `turnStateAt` : A record from an earlier Turn is empty.
  - run ``[4, 5].map((tick) => turnStateAt({ tick: 4, attacked: true }, tick).attacked)`` = `[true, false]`
- F3 @ `resolveRuleValues` : A rule may carry its effect's magnitude, or its negative.
  - run ``[resolveRuleValues({ value: "@magnitude" }, 30).value, resolveRuleValues({ value: "-@magnitude" }, 30).value]`` = `[30, -30]`
- F4 @ `applyRegionBonus` : It is given once only.
  - run ``((u) => [applyRegionBonus(u, "japan").baseAttack.str, applyRegionBonus(u, "japan").baseAttack.str])({ kind: "servant", region: ["japan"], parameters: {}, baseAttack: { str: 100, mag: 100 } })`` = `[110, 110]`
- F5 @ `recollectForTerrain` : A pursuing summon loses its forced target when it stands in any terrain.
  - run ``[[], [{ type: "forest", panels: [{ i: 0, j: 0 }] }]].map((areas) => { const actor = { id: "k", type: "summon", items: [], effects: [], system: { pursuitTargetId: "p" } }; return snapshotBoard({ scene: null, actors: [{ actor, snapshot: snapshotUnit(actor, { panel: { i: 0, j: 0 } }) }], settings: { terrain: { areas } } }).units[0].suppressions.length; })`` = `[1, 0]`
