# File Clauses: module/rules/unit-groups.mjs

- F1 @ `groupsOf` : A Servant is found by True Name, and no other kind of Unit is in a group.
  - run `[groupsOf({ kind: "servant", trueName: "Meltryllis" }), groupsOf({ kind: "master", trueName: "Meltryllis" })]` = `[["sakuraFive"], []]`
