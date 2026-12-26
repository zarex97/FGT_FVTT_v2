# File Clauses: module/rules/summon-variant.mjs

- F1 @ `resolveSummonVariant` : A 1 is heads.
  - run `[1, 2].map((r) => resolveSummonVariant({ heads: { id: "dsc" }, tails: { id: "noDsc" } }, r).id)` = `["dsc", "noDsc"]`
- F2 @ `*` : Only a test imports it.
  - asked `test/**` `import`
  - read `node tools/atlas.mjs show module/rules/summon-variant.mjs`: no file of `module/` is there
