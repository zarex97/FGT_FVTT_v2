# File Clauses: module/rules/elements.mjs

- F1 @ `EXECUTORS` : There are 91.
  - run `handledKeys().length` = `91`
- F2 @ `collectContributions` : A failed predicate gives nothing, and one about the target travels on.
  - run ``["self:no", "target:type:master"].map((p) => collectContributions([{ id: "a", rules: [{ key: "DamageModifier", value: 10, predicate: [p] }] }]).modifiers.map((m) => m.predicate))`` = `[[], [["target:type:master"]]]`
- F3 @ `collectContributions` : An unknown key is noted, not thrown.
  - run `collectContributions([{ id: "a", name: "A", rules: [{ key: "NoSuch" }] }]).unhandled` = `[{ key: "NoSuch", source: "A" }]`
- F4 @ `collectContributions` : Active rules count only while the ability is on.
  - run ``[false, true].map((active) => collectContributions([{ id: "a", active, activeRules: [{ key: "MovDelta", value: 2 }] }]).statDeltas.length)`` = `[0, 1]`
- F5 @ `resolveValue` : An `@` path may be multiplied, and `max` caps it.
  - run ``[undefined, 12].map((max) => resolveValue({ value: "5 * @self.mov", max }, null, { refs: { self: { mov: 3 } } }))`` = `[15, 12]`
- F6 @ `rankWithShifts` : A shift to a named Rank never lowers.
  - run ``["B", "EX"].map((rank) => String(rankWithShifts({ slug: "s", rank }, [{ ability: "s", to: "A" }])))`` = `["A", "EX"]`
