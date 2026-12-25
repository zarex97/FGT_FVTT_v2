# File Clauses: module/rules/damage/riders.mjs

- F1 @ `ridersFire` : A hit for nothing still delivers them, and a whole negation does not.
  - run `[{ result: { total: 0 } }, { skipped: "instakill" }, { result: { flags: { negatedBy: "Anti-Purge" } } }].map(ridersFire)` = `[true, false, false]`
- F2 @ `successfullyAttacked` : An Instakill was a successful Attack.
  - run `successfullyAttacked({ skipped: "instakill" })` = `true`
- F3 @ `inflictedEffectIds` : What lands on the user is not inflicted.
  - run `inflictedEffectIds({ system: { phases: [{ kind: "applyEffects", effects: [{ id: "burn" }] }, { kind: "applyEffects", target: "self", effects: [{ id: "atkUp" }] }] } })` = `["burn"]`
