# File Clauses: module/engine/opening-choice.mjs

- F1 @ `askOpeningChoices` : A second call while one runs gets the same promise.
  - before `if (running) return running` `asking.set(actorId, run)`
- F2 @ `applyChoice` : It records no use of the ability.
  - has `I.setMode(actor.id, item.id, active, "openingChoice")`
  - lacks `I.recordUse(`
