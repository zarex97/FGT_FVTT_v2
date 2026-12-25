# File Clauses: module/data/actor/simple.mjs

- F1 @ `SummonData` : A summon counts toward no budget by default.
  - has `countsTowardBudget: new fields.BooleanField({ initial: false })`
- F2 @ `PlatformData` : A platform may Move or Attack once a Turn by default.
  - has `actsOncePerTurn: new fields.BooleanField({ initial: true })`
- F3 @ `PlatformData` : A pocket dimension has no footprint on the board, so the field may be null.
  - has `}, { required: false, nullable: true, initial: { w: 3, h: 3 } })`
- F4 @ `PlatformData` : `level` is the order of the Level and `levelId` its Foundry document.
  - has `level: new fields.NumberField({ required: true` `levelId: new fields.StringField(`
- F5 @ `PlatformData` : With nothing said, everybody aboard and below may be targeted.
  - has `initial: "free", choices: ["forbidden", "rangedOnly", "free"]`
- F6 @ `StructureData` : Its panel is stored, since the token may not be found yet when a rule asks.
  - has `panel: new fields.SchemaField({`
- F7 @ `*` : A Unit at 0 Health is never filled again.
  - count 3 `if (this.health.value === null) this.health.value = this.baseHealth`
