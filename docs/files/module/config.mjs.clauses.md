# File Clauses: module/config.mjs

- F1 @ `FGT` : A Turn's budget is 4 Servant Moves, 3 Master Moves and 2 Servant Attacks.
  - run `FGT.budgets` = `{ servantMoves: 4, masterMoves: 3, servantAttacks: 2 }`
- F2 @ `FGT` : A Class's label is a language key made from its word.
  - run `[FGT.servantClasses.alterEgo, FGT.parameters.str]` = `["FGT.Class.AlterEgo", "FGT.Param.str"]`
- F3 @ `*` : `module/fgt.mjs` puts it on `CONFIG` at `init`.
  - asked `module/fgt.mjs` `import`
