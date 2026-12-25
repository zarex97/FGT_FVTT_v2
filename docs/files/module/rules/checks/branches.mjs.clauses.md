# File Clauses: module/rules/checks/branches.mjs

- F1 @ `selectBranch` : The first that fits wins, and with no catch-all nothing may.
  - run `[selectBranch({ branches: [{ when: ["a"], n: 1 }, { n: 2 }] }, new Set(["a"])).n, selectBranch({ branches: [{ when: ["a"] }] }, new Set())]` = `[1, null]`
- F2 @ `isNestedCheck` : A branch with a check of its own rolls again.
  - run `[isNestedCheck({ check: "luck" }), isNestedCheck({ effects: [] }), isNestedCheck(null)]` = `[true, false, false]`
