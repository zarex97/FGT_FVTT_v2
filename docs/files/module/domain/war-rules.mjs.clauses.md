# File Clauses: module/domain/war-rules.mjs

- F1 @ `WAR_RULES` : There are 31 rules.
  - run `WAR_RULES.length` = `31`
- F2 @ `publishedValue` : A Round has 3 Turns by default, and the board is 13 wide.
  - run `[publishedValue("turnsPerRound"), publishedValue("boardSize"), publishedValue("npGateRound")]` = `[3, 13, 6]`
- F3 @ `warRuleProblem` : A word outside the choices is refused, and so is a number outside its range.
  - run `[warRuleProblem("ruleset", "odd"), warRuleProblem("discoverAttemptsPerFaction", 11), warRuleProblem("ruleset", "normal"), warRuleProblem("x", 1)]` = `["value", "value", null, "unknown"]`
- F4 @ `missingWarRules` : A rule stored as null is not missing.
  - run `Object.hasOwn(missingWarRules({ region: null }, {}), "region")` = `false`
- F5 @ `warRuleEditable` : A locked rule may change only before the War starts.
  - run `[warRuleEditable("ruleset", { started: true }), warRuleEditable("ruleset", { started: false }), warRuleEditable("closedInfo", { started: true })]` = `[false, true, true]`
- F6 @ `coerceWarRule` : A select's text becomes a number.
  - run `[coerceWarRule("turnsPerRound", "8"), coerceWarRule("region", "")]` = `[8, null]`
