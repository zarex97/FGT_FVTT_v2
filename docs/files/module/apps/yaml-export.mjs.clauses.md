# File Clauses: module/apps/yaml-export.mjs

- F1 @ `toAuthoredSource` : A running clock stays behind.
  - run `toAuthoredSource({ name: "A", system: { contentId: "a", cooldown: { max: "3◈", remaining: 4 }, rank: "" } })` = `{ schema: 1, id: "a", name: "A", cooldown: { max: "3◈" } }`
