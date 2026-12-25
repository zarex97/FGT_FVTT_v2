# File Clauses: module/rules/registry.mjs

- F1 @ `load(documents)` : A document without a polarity is not registered.
  - run ``(() => { const n = EffectRegistry.load([{ name: "Burn", system: { contentId: "burn", polarity: "debuff" } }, { name: "Riding", system: { contentId: "riding" } }]); const out = [n, EffectRegistry.has("riding"), EffectRegistry.nameOf("burn"), EffectRegistry.nameOf("a trap")]; EffectRegistry._reset(); return out; })()`` = `[1, false, "Burn", "a trap"]`
- F2 @ `load(documents)` : Defaults: chance 100, `nonVolatile`, `noneNoRefresh`.
  - run ``(() => { EffectRegistry.load([{ name: "x", system: { contentId: "x", polarity: "buff" } }]); const d = EffectRegistry.get("x"); EffectRegistry._reset(); return [d.baseChance, d.volatility, d.stacking]; })()`` = `[100, "nonVolatile", "noneNoRefresh"]`
- F3 @ `validate()` : A name that is not held is an error.
  - run ``(() => { EffectRegistry.load([{ name: "x", system: { contentId: "x", polarity: "buff", blocks: ["gone"] } }]); const v = EffectRegistry.validate(); EffectRegistry._reset(); return v.errors; })()`` = `['x: blocks references unknown effect "gone"']`
