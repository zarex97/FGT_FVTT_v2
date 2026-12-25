# File Clauses: module/engine/aura-grants.mjs

- F1 @ `scheduleAuraGrants` : A change during a run is not lost.
  - has `if (running) {` `again = true` `if (again) {`
- F2 @ `sayGrants` : The card names what was planned, also where an Immunity refused it.
  - has `...plan.add.map((a) =>`
