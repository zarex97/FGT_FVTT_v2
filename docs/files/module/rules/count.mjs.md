---
file: module/rules/count.mjs
sha: 399d25ea2660ee12
runs: pure (layer rules); used by the tools
---
# module/rules/count.mjs

Every "how many" a sheet asks, from fifteen sources.

## Does

`countOf` gives a whole number, never negative. An unknown source throws: the build and the use gate refuse it first. `countedValue`
makes an amount: a base, plus so much per step, cut to a maximum. The older spellings are turned into this one. An effect with stages
counts its stage, one with charges its charges, any other one; a suppressed one counts nothing.

## Holds

- `COUNT_KINDS`, `BOARD_COUNT_KINDS`, `REQUIRED_KEYS`, `UnknownCountKind`.
- `countOf(spec, ctx)`, `countedValue(value, ctx)`, `multiplierOf(block, ctx)`, `stacksHeld(holder)`.
- `criteriaMet(criteria, {targets, self})`, `declarationCriteria(criteria, targets, self, board)`, `parametersCounted(spec, self, target)`.
- `isOwnSummon(unit, self)`, `unitDistance(a, b)` : nearest panel to nearest.
- `countScaleOf(spec)`, `fromPerStack(perStack)`, `fromCountTargets(spec)`, `fromCountMatching(spec)`.
- `countSpecsIn(node, path)`, `countProblems(spec)`, `unknownCountKindsIn(node)` : for the build and the gate.

## Connects

- import module/rules/predicate.mjs, module/rules/options.mjs, module/rules/relations.mjs : whom to count
- import module/rules/checks.mjs : a Crit chance
- import module/domain/geometry.mjs, module/domain/health.mjs, module/domain/rank.mjs : distance, Health, Parameters
