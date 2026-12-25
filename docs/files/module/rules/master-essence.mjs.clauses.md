# File Clauses: module/rules/master-essence.mjs

- F1 @ `fitsLimits` : Three B fit an A slot and two B slots; two A never fit one A slot.
  - run `[fitsLimits(["B", "B", "B"], ESSENCE_LIMITS), fitsLimits(["A", "A"], ESSENCE_LIMITS)]` = `[{ ok: true }, { ok: false, rank: "A" }]`
- F2 @ `limitsFor` : Only a custom War changes them.
  - run `[limitsFor("greatHolyGrailWar", { A: 9 }).A, limitsFor("custom", { A: 9 }).A]` = `[1, 9]`
- F3 @ `*` : The Lobby of the Edition gets the limits through the manifest.
  - asked `tools/lib/lobby-manifest.mjs` `import`
