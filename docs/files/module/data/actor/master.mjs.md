---
file: module/data/actor/master.mjs
sha: 82a0905f440ba85a
runs: browser; the test world
---
# module/data/actor/master.mjs

The model of a Master: Rank, Command Spells, ZON, and just enough of a combatant to move, attack and be recorded.

## Does

From `combatantCommon` it takes only the two Records, Base Attack and its penalty. Max Health is 250 when none is stored. The
forest's permanent penalty is taken off Base Attack at each preparation; the stored figure stays.

## Holds

- `MasterData` : `rank` (A to D, or empty for Rankless), `commandSpells`, `commandSpellsPerServant`, `zon`, `servantIds`, `legions`.

## Connects

- import module/data/actor/_shared.mjs : the shared fields
- import module/domain/base-attack.mjs : the penalty
