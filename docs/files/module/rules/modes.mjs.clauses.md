# File Clauses: module/rules/modes.mjs

- F1 @ `canToggleMode` : Off its own Turn it is refused, unless its sheet lets it end at any time.
  - run ``[{}, { deactivation: { window: "any" } }].map((system) => canToggleMode({ system }, {}, { active: false, ownTurn: false }).ok)`` = `[false, true]`
- F2 @ `canToggleMode` : The lock counts both ways, in Turns.
  - run ``[5, 6].map((tick) => canToggleMode({ system: { toggleLock: "2◈", toggledAt: 0 } }, {}, { active: true, tick }).ok)`` = `[false, true]`
- F3 @ `canToggleMode` : Bought off, it cannot be switched back on in that span.
  - run `canToggleMode({ system: { suspendedUntil: 9 } }, {}, { active: true, tick: 4 }).reason` = `"suspended"`
- F4 @ `pricedOnEntry` : A clock that starts at the end is no price.
  - run `[{ cooldown: { max: "3◈" } }, { cooldown: { max: "3◈", countFrom: "end" } }, { phases: [{}] }].map((system) => pricedOnEntry({ system }))` = `[true, false, true]`
- F5 @ `modeSwitchPatch` : Switching on starts the count again and forgets how it ended.
  - run `modeSwitchPatch(true, { tick: 3, endedBy: "x" })` = `{ "system.active": true, "system.toggledAt": 3, "system.endedBy": null, "system.tally": 0 }`
