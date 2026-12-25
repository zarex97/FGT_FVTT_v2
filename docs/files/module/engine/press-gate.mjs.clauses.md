# File Clauses: module/engine/press-gate.mjs

- F1 @ `abilityKind` : A Noble Phantasm comes first, then an Attack Skill, then a Spell.
  - run ``[{ type: "noblePhantasm", system: { isSpell: true } }, { system: { isAttackSkill: true } }, { system: { isSpell: true } }, { system: {} }].map(abilityKind)`` = `["np", "attackSkill", "damageSpell", "skill"]`
- F2 @ `pressesAsAttack` : No Item, or a damage phase.
  - run `[pressesAsAttack(null), pressesAsAttack({ system: { phases: [{ kind: "damage" }] } }), pressesAsAttack({ system: { damage: {} } })]` = `[true, true, false]`
