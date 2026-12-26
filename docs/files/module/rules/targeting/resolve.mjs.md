---
file: module/rules/targeting/resolve.mjs
sha: 5eacaa426f683052
runs: pure (layer rules)
---
# module/rules/targeting/resolve.mjs

Whom a declaration reaches. The preview and the engine both run it.

## Does

In eleven steps: anchor, shape, who stands there, then filters one after another (relation, compulsion, fields, levels, kind, attributes,
concealment, a Master's guard, facing, auras), then the chooser and the limits. Each Unit left out is kept with its reason. One
the user cannot see is marked `unseen`, so a refusal does not give it away; an area over nobody seen is a legal empty aim. An unknown anchor or chooser
throws. A platform's, a mount's or a partner's panels may stand for the user's when Range is measured.

## Holds

- `resolveTargets(spec, caster, board, placement)` : `{units, panels, anchor, warnings, errors, needsChoice, candidates, excluded, emptyAim}`.
- `validate(spec, caster, board, placement)` : `{ok, reasons, warnings, resolved}`; a single candidate is chosen by itself.
- `legalPlacements(spec, caster, board, {max})` : each one resolved. `pendingChoiceErrors(resolved)`, `unitsShown(resolved)`, `measuredReach(anchor, caster)`.

## Connects

- import module/rules/targeting/shapes.mjs, module/rules/targeting/facing.mjs, module/domain/geometry.mjs : panels, facing, a clear path
- import module/rules/predicate.mjs, module/rules/options.mjs, module/rules/count.mjs, module/domain/rank.mjs : filters by what a Unit is
- import module/rules/relations.mjs, module/rules/compulsion.mjs, module/rules/master-guard.mjs, module/rules/untouchable.mjs : sides, compulsions, guards, ghosts
- import module/rules/bounded-fields.mjs, module/rules/platforms.mjs : borders and levels
- import module/rules/delivery.mjs, module/rules/normal-attack.mjs, module/rules/identity.mjs : Ranged or not, and names
