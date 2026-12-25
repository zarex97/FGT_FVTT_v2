# File Clauses: module/rules/budget.mjs

- F1 @ `emptyBudget` : These are the pools.
  - run `Object.entries(DEFAULT_MAXIMA)` = `[["servantMove", 4], ["masterMove", 3], ["servantAttack", 2], ["masterAttack", Infinity]]`
- F2 @ `consume` : A Skill after a Move costs nothing more, and a third Servant may not Attack.
  - run ``((b) => { for (const a of ["move", "skill"]) b = consume(b, { id: "a", kind: "servant" }, a).budget; return b.pools.servantMove.used; })(emptyBudget())`` = `1`
  - run ``((b) => { for (const id of ["a", "b"]) b = consume(b, { id, kind: "servant" }, "attack").budget; return canConsume(b, { id: "c", kind: "servant" }, "attack").reason; })(emptyBudget())`` = `"Servant attacks exhausted (2/2)"`
- F3 @ `consume` : Two twins cost one.
  - run ``((b) => { for (const id of ["a", "b"]) b = consume(b, { id, kind: "servant", linkedGroup: { unitWeight: 0.5 } }, "attack").budget; return b.pools.servantAttack.used; })(emptyBudget())`` = `1`
- F4 @ `preventedBy` : Seal spares Spells, and Silence stops them alone.
  - run ``["seal", "silence"].map((e) => ["skill", "spell", "np"].map((a) => preventedBy({ effects: [e] }, a).prevented))`` = `[[true, false, true], [false, true, false]]`
- F5 @ `pursuitBreach` : Whoever pursues is told of Hatred of Achilles, Vlad's Legend of Dracula too.
  - has `(Hatred of Achilles)`
