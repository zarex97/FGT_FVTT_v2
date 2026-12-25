# File Clauses: module/rules/effects/families.mjs

- F1 @ `holdsFamily` : The effect of the name and any member of the family both count.
  - run `[{ effects: ["invuln"] }, { effectFamilies: ["invuln"] }, {}].map((u) => holdsFamily(u, "invuln"))` = `[true, true, false]`
- F2 @ `spentFirstOf` : An instance with no uses is never spent.
  - run `spentFirstOf([{ id: "a", defId: "invuln" }, { id: "b", defId: "invuln", uses: 1 }], "invuln", new Map())` = `{ id: "b", defId: "invuln", uses: 1 }`
