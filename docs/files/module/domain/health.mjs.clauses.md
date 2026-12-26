# File Clauses: module/domain/health.mjs

- F1 @ `currentHealth` : It reads a document and a snapshot alike.
  - run `[currentHealth({ health: { value: 7, max: 9 } }), currentHealth({ health: 7 }), currentHealth(null)]` = `[7, 7, 0]`
- F2 @ `isUndamageable` : Null Health is not zero Health.
  - run `[isUndamageable({ health: null }), isUndamageable({ health: 0 }), isUndamageable({})]` = `[true, false, false]`
- F3 @ `clampToMax` : A wounded Unit is not healed on the way down, and a full one stays full.
  - run `[clampToMax({ value: 1000, max: 1000 }, -25), clampToMax({ value: 400, max: 1000 }, -25)]` = `[{ value: 975, max: 975 }, { value: 400, max: 975 }]`
- F4 @ `watermarkKey` : The key holds no dot.
  - run `[watermarkKey(0.5), watermarkKey(0.25)]` = `["50", "25"]`
- F5 @ `maxHealthFor` : The authored figure is used only when no END gives one.
  - run `maxHealthFor({ baseHealth: 300 }, () => 0, { parseOrNull: () => null })` = `300`
