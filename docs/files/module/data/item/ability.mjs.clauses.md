# File Clauses: module/data/item/ability.mjs

- F1 @ `abilityCommon` : Whether it counts as an attack or an act may be left unsaid, and then the phases decide.
  - has `countsAsAttack: new fields.BooleanField({ required: false, nullable: true, initial: null })` `countsAsAct: new fields.BooleanField({ required: false, nullable: true, initial: null })`
- F2 @ `abilityCommon` : A copy names its source by content id and holds no phases, so a mended source reaches it.
  - has `copiedFrom: new fields.StringField(`
- F3 @ `abilityCommon` : Uses are counted for the whole match, and no ceiling is null.
  - has `timesUsed: new fields.NumberField({ required: true, integer: true, initial: 0, min: 0 })` `maxUses: new fields.NumberField({ required: false, nullable: true`
- F4 @ `AbilityData` : A severity orders Instakill, Death and Erase above other effects.
  - has `choices: ["normal", "instakill", "death", "erase"]`
- F5 @ `AbilityData` : A Skill may open a bounded field, not only a Noble Phantasm.
  - has `field: new fields.ObjectField(`
- F6 @ `EquipmentData` : An Item cannot be passed on unless it says so.
  - has `transferable: new fields.BooleanField({ initial: false })`
- F7 @ `*` : Each of the four models apart from the shared fields declares `contentVersion`, or the sync would rewrite its documents at every load.
  - count 4 `contentVersion: new fields.NumberField(`
- F8 @ `*` : These five are the Item types.
  - exports `AbilityData` `NoblePhantasmData` `CommandSpellData` `MasterEssenceData` `EquipmentData`
