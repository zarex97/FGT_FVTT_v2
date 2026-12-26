# File Clauses: module/data/actor/_shared.mjs

- F1 @ `unitCommon` : Health starts as null, which means never given, so a Unit at 0 is not filled up again.
  - has `health: resourceField(null)`
- F2 @ `unitCommon` : A Unit names the War it was built into, since two Wars may both have a "faction-1".
  - has `warId: new fields.StringField(`
- F3 @ `combatantCommon` : What is left of Sustainability is a number apart from the authored span.
  - has `sustainability: new TickField()` `sustainabilityRemaining: new fields.NumberField(`
- F4 @ `combatantCommon` : `canAct` null leaves it to the rules; false overrides them.
  - has `canAct: new fields.BooleanField({ required: false, nullable: true, initial: null })`
- F5 @ `turnStateField` : A test holds it to the Turn Record's own list.
  - test `test/unit/master-data.test.mjs` `TURN_RECORD`
- F6 @ `normalAttackField` : An element may cover only a part of the swing.
  - has `elementFraction: new fields.NumberField({ required: false, nullable: true, initial: null })`
