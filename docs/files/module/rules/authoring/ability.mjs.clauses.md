# File Clauses: module/rules/authoring/ability.mjs

- F1 @ `SECTIONS` : The sections, in this order.
  - run `SECTIONS.map((s) => s.id)` = `["whatItIs", "limits", "npScoping", "whenItFires", "requirements", "ruleElements", "whereItLands", "whatItDoes"]`
- F2 @ `RUNTIME_FIELDS` : No field the engine writes can be edited.
  - run `RUNTIME_FIELDS.filter((f) => EDITABLE_FIELDS.includes(f))` = `[]`
- F3 @ `ABILITY_KINDS` : An ability is one of three kinds.
  - run `ABILITY_KINDS` = `["classSkill", "skill", "noblePhantasm"]`
- F4 @ `fieldGroupsFor` : A Class Skill is not asked whether it is a Noble Phantasm.
  - run `fieldGroupsFor("classSkill").some((s) => s.id === "npScoping")` = `false`
