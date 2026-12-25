---
file: module/data/actor/simple.mjs
sha: 3eafe1ea402b1972
runs: browser; the test world
---
# module/data/actor/simple.mjs

The models of civilians, summons, platforms and structures.

## Does

Summons, platforms and structures state their Health outright: `prepareBaseData` fills it from `baseHealth` when none is
stored. A summon that cannot be damaged gets null.

- **`SummonData`**: a combatant that belongs to a summoner. Stats may be stated by the summoner's (`inherit`). It says with
  what it leaves: its summoner, a mode, a field or a platform. It does not count toward the budget unless it says so.
- **`PlatformData`**: a hull with a Scene Level of its own. It states how one gets aboard (`boarding`), may not leave
  (`lockAboard`), falls (`knockOff`, `collapse`), what reaches across Levels (`crossLevel`), what it costs (`upkeep`), when it
  ends, and whether it is a pocket dimension (`dimension`). No fall and no collapse unless its sheet states one.
- **`StructureData`**: a thing on one panel: a Bloodmark, a dropped Item. It says who may destroy it and how near one must be
  to see it.

## Holds

- `CivilianData`, `SummonData`, `PlatformData`, `StructureData`.

## Connects

- import module/data/actor/_shared.mjs : the shared fields
- import module/domain/base-attack.mjs : a summon's permanent penalty
