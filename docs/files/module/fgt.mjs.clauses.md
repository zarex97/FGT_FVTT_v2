# File Clauses: module/fgt.mjs

- F1 @ `Hooks.once("init"` : Foundry's own effect, combat and region types are kept.
  - has `...CONFIG.ActiveEffect.dataModels, fgtEffect` `...CONFIG.RegionBehavior.dataModels,`
- F2 @ `Hooks.once("ready"` : The Turn boundaries are bound before the migration is awaited.
  - before `Scheduler.attachBoundaries()` `await migrateOnReady()` `attachEngineListeners()`
- F3 @ `Hooks.once("ready"` : `fgt.api` is set last, so whoever finds it finds a started engine.
  - before `attachAwaitTimeouts()` `resumeStalledProcesses()` `fgt.api = buildPublicAPI()`
- F4 @ `Hooks.once("setup"` : Units are prepared again after the registries are filled.
  - before `EffectRegistry.load(documents)` `CommandSpellRegistry.load(csDocs)` `reprepareUnits()`
- F5 @ `Hooks.once("init"` : There is no initiative.
  - has `CONFIG.Combat.initiative = { formula: "0", decimals: 0 }`
- F6 @ `reprepareUnits` : A token whose Actor is its own is prepared too; a linked one shares the Actor's.
  - has `if (token.actorLink) continue;`
- F7 @ `buildPublicAPI` : The Edition builds a War through `warSetup.buildFromDraft`.
  - has `warSetup: { buildFromDraft }`
