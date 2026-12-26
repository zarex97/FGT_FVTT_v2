# File Clauses: module/rules/derived.mjs

- F1 @ `applyStatDeltas` : Halving comes after adding, and rounds down.
  - run `applyStatDeltas({ mov: 4 }, [{ stat: "mov", factor: 0.5 }, { stat: "mov", value: 3 }]).changes` = `{ mov: 3 }`
- F2 @ `applyStatDeltas` : A named Rank never lowers.
  - run ``["A", "EX"].map((str) => applyStatDeltas({ parameters: { str } }, [{ stat: "parameters.str", rankTo: "A+" }]).changes["parameters.str"])`` = `["A+", "EX"]`
- F3 @ `applyStatDeltas` : A lower maximum pulls the current value down.
  - run `applyStatDeltas({ health: { value: 100, max: 100 } }, [{ stat: "health.max", value: -40 }]).changes` = `{ "health.max": 60, "health.value": 60 }`
- F4 @ `applyStatDeltas` : Detect is left alone.
  - run `applyStatDeltas({ detect: 2 }, [{ stat: "detect", value: 3 }]).changes` = `{}`
- F5 @ `restoreModifiable` : A value that is not stored is not put back.
  - run `restoreModifiable({ mov: 8, health: { max: 900 } }, { mov: 4, health: { max: null } })` = `{ mov: 4, health: { max: 900 } }`
