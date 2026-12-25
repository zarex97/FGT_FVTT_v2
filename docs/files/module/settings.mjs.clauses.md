# File Clauses: module/settings.mjs

- F1 @ `registerSettings` : The War Rules' settings are not shown among the settings.
  - has `name: spec.name, hint: spec.hint, config: false`
- F2 @ `registerSettings` : A rule whose default is null is stored as an empty text.
  - has `default: spec.initial ?? ""`
- F3 @ `registerSettings` : Questions of a Unit with no player wait for the GM unless the world says `clock`.
  - has `type: String, default: "ask"`
- F4 @ `*` : `activeSkillBudget` is registered and read by nothing, which a test knows.
  - has `s("activeSkillBudget"`
  - test `test/unit/settings-are-read.test.mjs` `activeSkillBudget`
