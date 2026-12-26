---
file: module/engine/intents.mjs
sha: 2b09870a238a2498
runs: pure
---
# module/engine/intents.mjs

The words for every write the engine makes, their order, and a check of a batch before it is written.

## Does

The rules give back intents and never write. A batch is sorted by kind: losses before heals, heals before damage, damage before effects, a defeat near the
end, events last. A batch with an unknown kind, no Unit or a number that is none is refused. A `prompt` goes to its user, but no code makes one.

## Holds

- `INTENT_TYPES` : 48 kinds. `order(intents)`, `batch(intents)`, `validate(intents)` : problems. `summarize(intents)`, `eventSubject(intent, groupUnitId)`.
- Health and effects : `damage`, `heal`, `statDelta`, `bankSecret`, `applyEffect`, `removeEffect`, `extendEffect`, `decayEffect`, `consumeUse`, `setStage`, `shieldDelta`.
- The Unit : `move`, `setFacing`, `defeat`, `clearBody`, `dismissSummon`, `durationDelta`, `suppressRule`, `rewind`, `takeForm`, `leaveForm`, `formRange`, `setCamouflage`, `teaching`.
- Abilities : `cooldown`, `setMode`, `suspendSkill`, `setStance`, `tallyMode`, `recordUse`, `recordAttack`, `critMisses`, `expend`, `scheduleDelta`, `markGlassGameSpent`.
- Pools, Items, records : `resource`, `setResource`, `itemQuantity`, `itemGrant`, `moveItem`, `markTurn`, `markRoundState`, `markContract`, `spendCS`, `spendEssence`, `grantCommandSpells`, `prompt`, `event`, `log`.

## Connects

None.
