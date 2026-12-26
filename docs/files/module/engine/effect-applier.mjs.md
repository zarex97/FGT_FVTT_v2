---
file: module/engine/effect-applier.mjs
sha: 2a49a92e1d2c8910
runs: pure
---
# module/engine/effect-applier.mjs

Decides whether one effect lands on one Unit, and how it goes with what is there already.

## Does

In order: immunity, what blocks or is replaced, the chance, scales on its size, stacking, its end, the writes. Each step is noted in a trace. A counted immunity
spends a charge only on a debuff that would have landed. An effect that kills or empties Health gives that write at once. The die comes from the caller.

## Holds

- `applyEffect(spec)` : `{outcome, reason, chance, intents, trace}`, the outcome `applied`, `resisted`, `blocked` or `noop`.
- `mergeEmitted(flowIntent, emitted, {tick})`, `inflictBonusOf(attacker, def, options)`.

## Connects

- import module/domain/{enums,health,tick}.mjs, module/rules/{checks,elements,predicate,registry}.mjs : the end, the chance, conditions, names
- import module/engine/intents.mjs : the writes
