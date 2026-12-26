# File Clauses: module/data/actor/master.mjs

- F1 @ `MasterData.prepareBaseData` : A Master has 250 Health, and one at 0 stays at 0.
  - has `this.health.max = 250` `if (this.health.value === null) this.health.value = 250`
- F2 @ `MasterData` : A Rank outside A to D is refused.
  - has `choices: ["", "A", "B", "C", "D"]`
- F3 @ `MasterData` : A Master starts with three Command Spells.
  - has `commandSpells: new fields.NumberField({ required: true, integer: true, initial: 3, min: 0 })`
