# File Clauses: module/apps/actor-sheet/context.mjs

- F1 @ `abilityCard` : A passive is neither refused nor billed.
  - has `state: use.kind === "passive" ? null : abilityState(` `cost: use.kind === "passive" ? null : abilityCost(`
- F2 @ `headerContext` : A Servant not revealed shows its public face to all but its owner and the GM.
  - has `!system.identityRevealed` `!game.user.isGM && !actor.isOwner`
