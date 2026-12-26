# File Clauses: module/data/actor/servant.mjs

- F1 @ `ServantData.prepareBaseData` : Base Attack is derived before the way out for Servants who cannot be damaged.
  - before `this.baseAttack = baseAttackFor(this)` `if (this.undamageable)`
- F2 @ `ServantData.prepareBaseData` : Only null Health is filled; 0 is a defeat.
  - has `if (this.health.value === null) this.health.value = max`
- F3 @ `ServantData` : A linked group with an empty id is no group.
  - has `id: new fields.StringField({ required: false, blank: true, initial: "" })`
- F4 @ `ServantData` : The linked death must allow its own empty default, or no Servant loads.
  - has `required: false, blank: true, initial: "", choices: ["", "ignoresRevival", "ownChain"]`
- F5 @ `ServantData` : A contract has three states.
  - has `choices: ["contracted", "free", "unbound"]`
