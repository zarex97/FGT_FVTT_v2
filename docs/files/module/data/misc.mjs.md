---
file: module/data/misc.mjs
sha: fd33fcd59b81f29c
runs: browser; the test world
---
# module/data/misc.mjs

The models of an effect on a Unit, of the War, and of a player in its turn order.

## Does

- **`EffectData`**: one subtype for all effects; `defId` names the definition. It keeps Foundry's own `changes` field, whose
  shape Foundry tests at start: a wrong one leaves a black page. F/GT never uses it. `expiry` and `appliedTick` are Ticks.
  What an instance belongs to says when it goes: `sourceFieldId`, `sourceTerrain`, `endsOn` an event.
- **`MatchData`**: the War: its clock (`globalTurn`, never reset), turn order, War Rules, slots, log, Grail.
  `baseOrder` is what the dice said and `turnOrder` what is played after Delay; one list would make Delay add up.
  `scheduleClaim` lets one connection of several run a boundary.
- **`PlayerCombatantData`**: a combatant is a faction with a budget, not a token. The GM's slot is a flag.

## Holds

- `EffectData`, `MatchData`, `PlayerCombatantData`.
- `warRuleFields` : a field for each War Rule. A War that never stored a rule reads its `legacy` value, so it plays on as it
  began.

## Connects

- import module/domain/war-rules.mjs : the War Rules' table
