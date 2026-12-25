# File Clauses: module/rules/cooldown-riders.mjs

- F1 @ `splitCooldownRider` : A change that names nobody is the caster's.
  - run `splitCooldownRider({ changes: [{ unit: "target", a: 1 }, { a: 2 }] })` = `{ perDefender: [{ unit: "target", a: 1 }], oncePerPhase: [{ a: 2 }] }`
