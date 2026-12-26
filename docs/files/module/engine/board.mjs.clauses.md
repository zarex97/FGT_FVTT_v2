# File Clauses: module/engine/board.mjs

- F1 @ `unitOf` : A forgotten board is an error, not a guess.
  - run `unitOf({ id: "u" })` throws `unitOf needs a board`
- F2 @ `unitOf` : The board's Unit is the one given back.
  - run `unitOf("u", { units: [{ id: "u", hp: 5 }] })` = `{ id: "u", hp: 5 }`
- F3 @ `turnKeyOf` : A Turn is named by War, Round, place and combatant.
  - run `turnKeyOf({ id: "w", round: 2, turn: 1, combatant: { id: "c" } })` = `"w|2|1|c"`
- F4 @ `legionPoolsOf` : Pools are keyed by legion and name who holds them.
  - run `legionPoolsOf([{ id: "m", system: { legions: { k: { size: 100 } } } }])` = `{ k: { size: 100, holderId: "m" } }`
