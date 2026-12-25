# File Clauses: module/rules/summon-grants.mjs

- F1 @ `rollsAgain` : A double rolls again, but the choosing face never does.
  - run `[rollsAgain({ rerollDoubles: true, choose: 6 }, [3], 3), rollsAgain({ rerollDoubles: true, choose: 6 }, [6], 6)]` = `[true, false]`
- F2 @ `grantOutcome` : A choosing face is a pick owed, not a key.
  - run `(({ keys, picks }) => [keys, picks])(grantOutcome({ choose: 6, faces: [{ face: 1, key: "a" }] }, { coin: 1, dice: [1, 6] }))` = `[["a"], 1]`
- F3 @ `grantHeld` : A stolen Skill is not held, and one that names no roll is.
  - run `[grantHeld({}, { system: { stolenBy: "x" } }), grantHeld({}, { system: {} }), grantHeld({}, { system: { summonGrant: "a" } })]` = `[false, true, false]`
