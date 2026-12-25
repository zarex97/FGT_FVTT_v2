# File Clauses: module/engine/public-ability.mjs

- F1 @ `shownAbility` : A Master's ability has nothing to hide, and neither has one on no Unit.
  - run `[shownAbility({ name: "A", parent: { type: "master", system: {} } }), shownAbility({ name: "B" }), shownAbility(null)]` = `["A", "B", ""]`
- F2 @ `shownAbilityRank` : A hidden Servant's Rank is not said.
  - run ``[false, true].map((identityRevealed) => shownAbilityRank({ parent: { type: "servant", system: { identityRevealed } }, system: { rank: "A" } }))`` = `[null, "A"]`
