# File Clauses: module/rules/public-ability.mjs

- F1 @ `publicTagOf` : The same ability has one tag in a War and another in the next.
  - run `(() => { const t = (warId) => publicTagOf({ system: { contentId: "x" } }, { warId, unitId: "u" }); return [t("a") === t("a"), t("a") === t("b"), /^SK-[2-9A-HJ-NP-Z]{5}$/.test(t("a"))]; })()` = `[true, false, true]`
- F2 @ `publicTagOf` : One Noble Phantasm on two clocks has one tag.
  - run `publicTagOf({ system: { contentId: "x-2", publicTagAs: "x" } }).slice(3) === publicTagOf({ system: { contentId: "x" } }).slice(3)` = `true`
- F3 @ `scrubbedText` : A name goes whole, and not inside another word.
  - run `scrubbedText("Arturia's sword. Arturian.", { names: ["Arturia"] })` = `"this Unit's sword. Arturian."`
