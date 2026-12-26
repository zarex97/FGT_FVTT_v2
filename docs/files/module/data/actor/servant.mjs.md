---
file: module/data/actor/servant.mjs
sha: 2ef1d73e0a011c8f
runs: browser; the test world
---
# module/data/actor/servant.mjs

The model of a Servant: Class, contract, true name, stance, linked group, what the summon rolled, and derived Base Attack and Health.

## Does

`prepareBaseData` derives Base Attack from STR and MAG each time, then Max Health from END when none is stored. A Servant who
cannot be damaged gets null Health, after Base Attack, since he still attacks. A stored Health of 0 is a defeat and is kept.

## Holds

- `ServantData`. Fields only a Servant has:
  - who: `trueName`, `servantClasses`, `classContainer` (the slot, and the public name), `concealedIdentity`, `falseInformation`,
    `identityRevealed`, `alignment`, `region`
  - bonds: `contract`, `masterId`, `servantIds` and `commandSpellsPerServant` (as a Master), `zonExempt`, `zonPartnerIds`,
    `linkedGroup` (partners, leash, linked death, shared cooldowns, `legion`, `unitWeight`), `legionKey`, `legionNumber`
  - the summon: `summonVariant` and its result `variant`, `summonItems`, `summonGrants` and `summonGranted`, `npChoice`, `arrivedTick`
  - state: `stance`, `stanceSpec`, `footprint`, `summonAssignments`, `fieldSummonStats`, `glassGameSpent`, `glassGameClock`

## Connects

- import module/data/actor/_shared.mjs : the shared fields
- import module/data/fields.mjs : `RankField`
- import module/domain/base-attack.mjs, module/domain/health.mjs : the two derivations
- import module/domain/tables.mjs, module/domain/rank.mjs : handed to `maxHealthFor`
