# File Clauses: module/documents/index.mjs

- F1 @ `FGTActor.prepareBaseData` : The stored values are put back before anything derives from them.
  - before `restoreModifiable(this.system, this._source?.system)` `super.prepareBaseData()`
- F2 @ `FGTActor._preCreate` : An explicit choice about linking is kept.
  - has `data.prototypeToken?.actorLink === undefined`
- F3 @ `FGTActor.ruleElements` : A Master's own Essence works through the Servant's copy, not through the Master.
  - has `if (item.type === "masterEssence" && !sys.grantedBy) continue;`
- F4 @ `FGTScene.prepareBaseData` : Only a Watcher's client changes, by the User's flag.
  - has `game.user?.getFlag("fgt", "watcher")`
- F5 @ `FGTEffect.isSuppressed` : A held Unit's effects are paused.
  - has `Boolean(this.parent?.system?.heldIn) || super.isSuppressed`
