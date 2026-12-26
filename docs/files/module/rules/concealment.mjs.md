---
file: module/rules/concealment.mjs
sha: 424d8038d97b0e01
runs: pure (layer rules)
---
# module/rules/concealment.mjs

Presence Concealment: who is hidden, from whom, on what numbers, and what the state forbids.

## Does

The state is an effect, not a flag. A Normal War has its own, smaller one: no direct Attack may target it, and nothing else of the full
state. The numbers come from the effect instance when it carries a Rank, else from the Skill with its shifts; the cooldown is the
unshifted Rank's. A concealed Attacker may not be Blocked or Countered unless the defender's AGI Rank is as high.

## Holds

- `CONCEALMENT`, `CONCEALMENT_SLUG`, `NORMAL_CONCEALMENT`, `CONCEALMENT_EFFECTS`, `DEACTIVATION_REASONS`.
- `isConcealed(unit)` : the full state. `veiledFromAttacks(unit)` : either one.
- `concealmentProfile(unit)` : `{rank, evade, discover, cooldown, granted}`. `aoeOutcome(coin)` : 1 is Heads, nothing lands.
- `hiddenFromViewer(unit, viewer, factions)` : is the token hidden. A feigned defeat hides from everyone but its owner.
- `reactionsRefused(attacker, defender)`, `reactionRefusedByAgility(attacker, defender)` : the second needs a strictly higher Rank to answer.
- `veiledSpec(spec, ability, caster)`, `canUseWhileConcealed(item, {targetsEnemy})`, `concealmentBreakChance(item)`.

## Connects

- import module/domain/rank.mjs, module/domain/tables.mjs : Ranks and the three tables
- import module/rules/elements.mjs : a Rank with its shifts
- import module/rules/factions.mjs : the viewer's side
