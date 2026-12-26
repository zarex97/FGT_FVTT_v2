# File Clauses: module/domain/tables.mjs

- F1 @ `lookup` : A scaled table moves by its step.
  - run `await load("module/domain/rank.mjs").then(({ Rank }) => ["B+", "E-", "A"].map((r) => lookup("divinity", Rank.parse(r))))` = `[45, 5, 50]`
- F2 @ `*` : Mad Enhancement's defence at A+ is written out, because stepping the pair would give 30 where the sheet says 25.
  - has `"A+": [55, 25]`
- F3 @ `lookup` : An unknown table is an error, never undefined.
  - run `lookup("noSuchTable", null)` throws `Unknown table`
- F4 @ `lookup` : An unranked Unit gets the fallback.
  - run `[lookup("knockbackCollisionByEnd", null), lookup("andreiasAmarantosByAttackerDivinity", null), lookup("divinity", null)]` = `["5d10", 0, undefined]`
- F5 @ `lookupNumber` : A value that is no number is an error.
  - run `lookupNumber("knockbackCollisionByEnd", null)` throws `is not a number`
- F6 @ `andreiasAmarantosByAttackerDivinity` : It reads the grade alone, so E- counts as E.
  - has `byGrade: true`
- F7 @ `avenger` : These four Avenger ladders rest on one sheet, Castor's.
  - has `B: 80`
  - read the comment above it
