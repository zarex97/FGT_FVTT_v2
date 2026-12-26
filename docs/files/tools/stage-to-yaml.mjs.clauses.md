# File Clauses: tools/stage-to-yaml.mjs

- F1 @ `destinationFor` : A Servant and a summon have their own folders; the rest are abilities.
  - run `[{ kind: "servant" }, { kind: "summon" }, { kind: "skill" }].map(destinationFor)` = `["servants", "summons", "abilities"]`
