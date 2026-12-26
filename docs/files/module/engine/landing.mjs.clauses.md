# File Clauses: module/engine/landing.mjs

- F1 @ `landEffect` : The ward is asked before the Luck Check.
  - before `await offerWard(def, target)` `await offerPrevention(`
- F2 @ `otherwiseFires` : With nothing said, only a lost die counts as failure.
  - run `["resisted", "blocked", "applied"].map((o) => [otherwiseFires({}, o), otherwiseFires({ otherwiseOn: "failed" }, o)])` = `[[true, true], [false, true], [false, false]]`
- F3 @ `otherwiseFires` : A word it does not know throws.
  - run `otherwiseFires({ otherwiseOn: "never" }, "resisted")` throws `is not one of`
