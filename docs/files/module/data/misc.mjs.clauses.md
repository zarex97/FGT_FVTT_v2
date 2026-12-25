# File Clauses: module/data/misc.mjs

- F1 @ `EffectData` : Foundry's own fields come first and are not written out by hand.
  - has `...super.defineSchema(),`
- F2 @ `EffectData` : A landed effect keeps the polarity it landed with.
  - has `choices: ["buff", "debuff", "status"]`
- F3 @ `warRuleFields` : A number has no closed list here; the controls offer the choices.
  - has `initial: spec.legacy ?? spec.initial`
  - read the branch for `"number"`: it gives no `choices`
- F4 @ `MatchData` : The clock of the match only grows, so two ends never meet by accident.
  - has `globalTurn: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })`
- F5 @ `MatchData` : The log on the War is bounded; the rest is in a journal.
  - has `logJournalId`
- F6 @ `PlayerCombatantData` : The budget starts at 4, 3 and 2.
  - has `servantMoves: new fields.NumberField({ integer: true, initial: 4` `masterMoves: new fields.NumberField({ integer: true, initial: 3` `servantAttacks: new fields.NumberField({ integer: true, initial: 2`
