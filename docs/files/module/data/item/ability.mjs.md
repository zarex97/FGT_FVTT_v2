---
file: module/data/item/ability.mjs
sha: 0907b4fd7046624e
runs: browser; the test world
---
# module/data/item/ability.mjs

The models of everything a Unit holds: abilities and effect definitions, Noble Phantasms, Command Spells, Master Essences, Items.

## Does

A DataModel drops a field it does not declare, without a word, so every authored key must stand here. Rule elements,
phases, targeting and damage are untyped objects on purpose: the content validator checks them at build time, and a rigid
model would refuse what a module adds. `abilityCommon` is shared by the first two models.

## Holds

- `AbilityData` : a Skill, and also a document of the effects pack. `NoblePhantasmData` : `isNP`, tags, field, Round gate.
- `CommandSpellData` : cost, by Master Rank too, timing, requirements, effect.
- `MasterEssenceData` : a passive half read off the Servant's copy, and a half used once. `grantedBy` marks a copy.
- `EquipmentData` : an Item: quantity, who may be handed it, what it does while held.

What `abilityCommon` declares, by question:

| Question | Fields |
|---|---|
| what it is | `slug` (never the shown name), `rank`, `kind`, `category`, `passive`, `isMode`, `isSpell`, `notASkill` |
| a mode | `active`, `cannotDeactivate`, `cannotActivate`, `toggleLock`, `deactivation`, `endsAfter`, `tally`, `endedBy`, `onDeactivate`, `openingChoice` |
| may it be used | `timing`, `requirements`, `sameTurnExclusive`, `sameRoundExclusive`, `oncePerTurn`, `oncePerRound`, `maxUses`, `timesUsed`, `negatedBy`, `negatedWhile`, `usableWhileConcealed` |
| what it costs | `cooldown` (length, clock, branches, bonuses), `additionalCosts`, `itemCost`, `noMasterCost`, `freeServantCost`, `cooldownOverride`, `cooldownWaiver`, `legionCost` |
| what it counts as | `countsAsAttack`, `countsAsAct`, `freeAction`, `countsAsNormalAttack`, `alsoCountsAsAttackFor` |
| what it does | `phases`, `damage`, `rules`, `passiveRules`, `activeRules`, `aftermath`, `schedule`, `shield`, `cancelsNP`, `form`, `substitutes` |
| where it came from | `copiedFrom`, `grantedBy`, `taughtBy`, `inheritedFrom`, `stolenBy`, `stolenFrom` |

Only on `AbilityData`: `categorizedAsNP`, `replacesNormalAttack`, `weakPoint`, `expended`, and the fields of an effect
definition: `polarity`, `stacking`, `severity`, `periodic`, `terminal`, `onApply`, `onRemove`, `onExpire`, `blocks`, `replaces`, `absorbs`.

## Connects

- import module/data/fields.mjs : `RankField`, `TickField`
- import module/domain/enums.mjs : the reasons against a copy
