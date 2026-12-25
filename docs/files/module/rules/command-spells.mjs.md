---
file: module/rules/command-spells.mjs
sha: 80d78b544f448573
runs: pure (layer rules); used by the tools
---
# module/rules/command-spells.mjs

Command Spells: which may be spent, when, at what price, and what they do.

## Does

A command that cannot be used is never offered. A spell is for the Master's own living Servant. Refusals come in order: no Servant, a form
the GM controls, not its own Turn, the price, the command's requirements, a sealed field, a moment that blocks it. A requirement it does not
know refuses. A Master Essence's one use runs on the same path and costs no spell. Effects are given as data.

## Holds

- `WINDOWS`, `REQUIREMENT_KINDS` : fourteen. `costOf(command, master, settings)`, `canSpend(command, ctx)` : `{ok, reason, cost}`.
- `essenceCommand(item)`, `canUseEssence(command, ctx)`, `availableCommands(catalogue, ctx)`, `effectsOf(command, ctx)`.
- `suspendableSkills(skills, unit)`, `processRoleOf(command)`, `reachesDeclaration(command)`, `servantsForProcess(command, state, masterId, servants)`.
- `teleportMovers(effect, ctx)`, `teleportPanels(effect, ctx)`, `teleportLandings(effect, ctx, destination)`.

## Connects

- import module/rules/cs-namespacing.mjs, module/rules/master-rank.mjs : the pool, and which price
- import module/rules/bounded-fields.mjs, module/domain/geometry.mjs : fields that stop it, and distance
- import module/rules/damage/pipeline.mjs, module/rules/np-gate.mjs : is it a Noble Phantasm, and is the gate open
- import module/rules/predicate.mjs, module/rules/options.mjs, module/domain/health.mjs : a Servant's condition, its Health
