# File Clauses: module/rules/cs-registry.mjs

- F1 @ `CommandSpellRegistry` : A document with no timing is no command, and one with no cost costs 1.
  - run `(() => { const n = CommandSpellRegistry.load([{ name: "A", system: { contentId: "a", timing: { window: "anyTime" } } }, { name: "B", system: { contentId: "b" } }]); return [n, CommandSpellRegistry.get("a").cost, CommandSpellRegistry.get("b")]; })()` = `[1, 1, null]`
