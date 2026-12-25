# File Clauses: module/rules/authoring/contract.mjs

- F1 @ `descriptorProblems` : A descriptor with no hint is refused, and a select with no choices.
  - run `descriptorProblems({ id: "a", label: "l", fields: [{ key: "k", type: "select" }] }).length` = `2`
- F2 @ `describeTable` : An id may stand once.
  - run `describeTable([{ id: "a", label: "l", hint: "h" }, { id: "a", label: "l", hint: "h" }])` throws `Duplicate authoring descriptor id`
- F3 @ `casesIn` : It can be held to one function.
  - run `[...casesIn('function a() { case "x": }\nfunction b() { case "y": }', "a")]` = `["x"]`
