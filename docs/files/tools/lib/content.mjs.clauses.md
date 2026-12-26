# File Clauses: tools/lib/content.mjs

- F1 @ `documentId` : The same content id always gives the same sixteen letters.
  - run `[documentId("karna") === documentId("karna"), documentId("karna").length]` = `[true, 16]`
- F2 @ `compileCooldown` : An unknown key of a cooldown is dropped here, before the model check could see it.
  - run `Object.keys(compileDocument({ id: "a", name: "A", cooldown: { max: "2◈", noSuchKey: 1 } }, "abilities", new Map()).system.cooldown).includes("noSuchKey")` = `false`
- F3 @ `substitute` : Only a whole word is a slot.
  - run `substitute({ a: "@rank", b: "x @rank" }, { rank: "B" })` = `{ a: "B", b: "x @rank" }`
- F4 @ `validateAll` : A rule element nobody runs is an error.
  - run `validateAll([{ path: "p", dir: "abilities", doc: { schema: 1, id: "a", name: "A", passiveRules: [{ key: "NoSuch" }] } }]).problems.some((p) => p.includes('unknown rule element key "NoSuch"'))` = `true`
