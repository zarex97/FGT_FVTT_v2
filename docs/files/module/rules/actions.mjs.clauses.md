# File Clauses: module/rules/actions.mjs

- F1 @ `UNIT_ACTIONS` : These are the actions, and these bill one.
  - run `UNIT_ACTIONS.map((a) => a.id)` = `["attack", "move", "ridingAttack", "mark", "gather", "commandSpell", "masterEssence", "resurface", "carryMaster", "escape", "forestEscape", "useItem", "giveItem", "jump", "escapePlatform", "facing", "board"]`
  - run `UNIT_ACTIONS.filter((a) => a.kind).map((a) => a.id)` = `["attack", "move", "ridingAttack", "mark", "gather", "escapePlatform"]`
- F2 @ `availableActions` : A structure and a defeated Unit are offered nothing.
  - run ``[{ kind: "structure" }, { kind: "servant", defeated: true }].map((u) => availableActions({ id: "u", ...u }, { units: [] }).length)`` = `[0, 0]`
- F3 @ `availableActions` : A Master's Command Spells need a living Servant, and its own Turn.
  - run ``[["r", false], ["b", false], ["r", true]].map(([actingFactionId, defeated]) => availableActions({ id: "m", kind: "master", factionId: "r", commandSpells: 3 }, { actingFactionId, units: [{ id: "s", kind: "servant", masterId: "m", defeated }] }).some((a) => a.id === "commandSpell"))`` = `[true, false, false]`
