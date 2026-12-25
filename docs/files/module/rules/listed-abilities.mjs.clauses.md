# File Clauses: module/rules/listed-abilities.mjs

- F1 @ `fieldsEndedBy` : Only an area the user stands in ends.
  - run `fieldsEndedBy({ abilities: ["a", "b"] }, { fields: ["a"] }, { fields: [{ id: "a" }, { id: "b" }] })` = `["a"]`
- F2 @ `struckAbilities` : A tag does not reach an ability that makes an area.
  - run `struckAbilities({ rows: [{ tags: ["t"] }] }, [{ system: { npTags: ["t"], field: {} } }, { system: { npTags: ["t"] } }]).length` = `1`
- F3 @ `causedBy` : Another bearer's instance is not touched.
  - has `if (instance.sourceUnitId !== bearerId) continue;`
