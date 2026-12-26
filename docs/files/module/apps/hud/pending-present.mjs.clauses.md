# File Clauses: module/apps/hud/pending-present.mjs

- F1 @ `pendingRowsFor` : Another's question is not shown, unless one may spend a Command Spell on it.
  - run `[0, 1].map((commandSpells) => pendingRowsFor([{ messageId: "m", kind: "reaction", owned: false, commandSpells }], { isGM: false }).map((r) => r.kind))` = `[[], ["commandSpell"]]`
- F2 @ `soonestFirst` : What has no clock is last.
  - run `soonestFirst([{ id: 1 }, { id: 2, countdown: { ms: 9 } }, { id: 3, countdown: { ms: 5 } }]).map((r) => r.id)` = `[3, 2, 1]`
