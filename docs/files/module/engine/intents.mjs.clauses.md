# File Clauses: module/engine/intents.mjs

- F1 @ `INTENT_TYPES` : There are 48, each once.
  - run `[INTENT_TYPES.length, new Set(INTENT_TYPES).size]` = `[48, 48]`
- F2 @ `order` : A heal goes before damage, but the heal of a revival after it.
  - run `order([{ t: "defeat" }, { t: "heal", revival: true }, { t: "damage" }, { t: "heal" }, { t: "log" }]).map((i) => i.t + (i.revival ? "!" : ""))` = `["log", "heal", "damage", "heal!", "defeat"]`
- F3 @ `validate` : Damage is never below nothing.
  - run `[validate([damage("u", 5)]).length, validate([damage("u", -5)]).length, validate([{ t: "nope", unitId: "u" }]).length]` = `[0, 1, 1]`
- F4 @ `setResource` : It writes the value itself, not a change.
  - run `setResource("u", "k", 3)` = `{ t: "resource", unitId: "u", key: "k", delta: 3, absolute: true }`
