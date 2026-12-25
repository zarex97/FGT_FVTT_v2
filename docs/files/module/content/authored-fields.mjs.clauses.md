# File Clauses: module/content/authored-fields.mjs

- F1 @ `ownedByWorld` : What nobody authors is the world's, and so is what is only seeded.
  - run `[ownedByWorld("actor", "health"), ownedByWorld("actor", "luck"), ownedByWorld("actor", "mov"), ownedByWorld("item", "active")]` = `[true, true, false, true]`
- F2 @ `ownedByWorld` : A Master's rolled Rank is kept; a Servant's follows the pack.
  - run `[ownedByWorld("actor", "rank", "master"), ownedByWorld("actor", "rank", "servant")]` = `[true, false]`
- F3 @ `COOLDOWN_OWNED_BY_WORLD` : A cooldown's clock is the match's, its length the pack's.
  - run `COOLDOWN_OWNED_BY_WORLD` = `["remaining", "regen", "gatedDelay"]`
- F4 @ `*` : A test holds the lists to what the corpus compiles and the models declare.
  - asked `test/unit/authored-fields.test.mjs` `import`
