# File Clauses: module/engine/skill-use.mjs

- F1 @ `useSkill` : The gate, then the phases, then the price.
  - before `const gate = pressGate(` `await runPhases(ability, actor, targets.units, board`
  - before `await runPhases(ability, actor, targets.units, board` `...charged.flatMap(`
- F2 @ `resourceLine` : A pool that stayed full says so.
  - run `[resourceLine("nope", null, 1), checkLine("", "Agility Check", { total: 3, target: 18, success: true })]` = `[null, "Agility Check 3 vs 18: success"]`
- F3 @ `runPhases` : A phase kind with no case is warned of and does nothing.
  - has `is not supported on a Skill; it did nothing.`
- F4 @ `CASTER_PHASES` : A cooldown phase of an Attack is not run here, or it would count twice.
  - run `[CASTER_PHASES.has("cooldown"), CASTER_PHASES.has("resource")]` = `[false, true]`
