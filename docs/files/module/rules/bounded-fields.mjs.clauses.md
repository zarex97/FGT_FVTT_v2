# File Clauses: module/rules/bounded-fields.mjs

- F1 @ `panelsOf` : A field that may not cut into an enemy Home Base leaves those panels out.
  - run ``panelsOf({ ownerFaction: "r", geometry: { kind: "fixedArea", anchor: { i: 1, j: 1 }, shape: { size: 3 }, cannotIntersect: "enemyHomeBase" } }, { zones: { h: { faction: "b", panels: [{ i: 0, j: 0 }] } } }).length`` = `8`
- F2 @ `membershipVerdict` : A policy that is not free refuses by its own name; an escaped Unit passes.
  - run ``[[], ["u"]].map((mayExit) => membershipVerdict({ ownerFaction: "r", membership: { enemyExit: "rollRequired" }, state: { mayExit } }, { id: "u", faction: "b" }, "exit", {}))`` = `[{ ok: false, reason: "rollRequired" }, { ok: true, reason: "escaped" }]`
- F3 @ `canAttemptEscape` : Each failure adds to the chance.
  - run ``canAttemptEscape({ membership: { escape: { baseChance: 20, chanceIncreasePerFailure: 5 } }, state: { escapeHistory: { u: { failures: 3 } } } }, { id: "u" }).chance`` = `35`
- F4 @ `isolationBlocks` : Both inside, the border says nothing; across it, it stops the attack.
  - run ``((f, b) => [[0, 0], [9, 0], [0, 9]].map(([a, t]) => isolationBlocks(f, { panel: { i: 0, j: a } }, { panel: { i: 0, j: t } }, b).blocked))({ geometry: { kind: "freeform" }, panels: [{ i: 0, j: 0 }], isolation: { outsideCanTargetInside: false, insideCanTargetOutside: false } }, {})`` = `[false, true, true]`
- F5 @ `legalRepaint` : Only a freeform field may be drawn again, up to its number of panels.
  - run ``[["fixedArea", 1], ["freeform", 2], ["freeform", 1]].map(([kind, n]) => legalRepaint({ geometry: { kind, maxPanels: 1 } }, Array(n).fill({ i: 0, j: 0 })).reason ?? "ok")`` = `["notFreeform", "tooManyPanels", "ok"]`
