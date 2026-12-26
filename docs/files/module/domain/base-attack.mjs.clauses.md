# File Clauses: module/domain/base-attack.mjs

- F1 @ `baseAttackFor` : The table wins over the authored figure.
  - run `baseAttackFor({ parameters: { str: "C", mag: "C" }, baseAttack: { str: 85, mag: 1 } })` = `{ str: 100, mag: 150 }`
- F2 @ `baseAttackFor` : Each + or - and each granted step is worth 10.
  - run `baseAttackFor({ parameters: { str: "A+", mag: "E" }, grantedSteps: { mag: 1 } })` = `{ str: 160, mag: 110 }`
- F3 @ `baseAttackFor` : With no parameter the authored figure stands.
  - run `baseAttackFor({ baseAttack: { str: 40, mag: 0 } })` = `{ str: 40, mag: 0 }`
- F4 @ `penalizedBaseAttack` : A penalty never takes it below zero.
  - run `penalizedBaseAttack({ str: 5, mag: 100 }, { str: 10, mag: 10 })` = `{ str: 0, mag: 90 }`
