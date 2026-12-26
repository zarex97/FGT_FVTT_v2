# File Clauses: module/engine/player-wait.mjs

- F1 @ `playerOf` : It is who last acted with it, not its first owner.
  - test `test/unit/player-wait.test.mjs` `belongs to whoever last acted with the Unit, not to its first owner`
- F2 @ `whileAsking` : A question is taken off the list also when its work fails.
  - has `} finally {` `questions.delete(question.id)`
