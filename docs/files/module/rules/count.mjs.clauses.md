# File Clauses: module/rules/count.mjs

- F1 @ `countOf` : An unknown source throws.
  - run `countOf({ of: "stars" })` throws `Unknown count kind`
- F2 @ `countedValue` : Whole steps, then the maximum; `zeroPaysNothing` drops the base too.
  - run ``[5, 9, 0].map((n) => countedValue({ count: { of: "stacks", effect: "e" }, each: 2, per: 10, base: 5, max: 40, zeroPaysNothing: true }, { stacks: { e: n } }))`` = `[25, 40, 0]`
- F3 @ `stacksHeld` : A Stage 7 effect counts seven, and a suppressed one none.
  - run `stacksHeld({ effectInstances: [{ defId: "curse", stage: 7 }, { defId: "a" }, { defId: "a" }, { defId: "b", suppressed: true }] })` = `{ curse: 7, a: 2 }`
- F4 @ `criteriaMet` : With one target, "at least three" is met by that one; with none, nothing is.
  - run ``[1, 0].map((n) => criteriaMet([{ targets: [], atLeast: 3 }], { targets: Array(n).fill({}) }).met)`` = `[1, 0]`
- F5 @ `COUNT_KINDS` : These are the sources.
  - run `[...COUNT_KINDS].sort()` = `["antiAttributeEffects", "board", "classes", "critChance", "criteria", "effects", "healthMissing", "maxHealth", "npsHeld", "parameters", "resource", "stacks", "tally", "targets", "use"]`
