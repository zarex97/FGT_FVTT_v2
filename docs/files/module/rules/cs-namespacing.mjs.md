---
file: module/rules/cs-namespacing.mjs
sha: 1e514842dd1b686a
runs: pure (layer rules)
---
# module/rules/cs-namespacing.mjs

Command Spells by relationship: a Master's own, for any Servant, and those granted for one Servant only.

## Does

Spending takes the granted ones first, since they are worth less. Unbound is worked out, never stored: it is a Servant for
whom neither pool holds one.

## Holds

- `availableFor(master, servantId)`, `isUnbound(master, servantId)`.
- `spendPlan(master, servantId, count)` : `{ok, fromPerServant, fromOwn, pools}`.
- `poolsOf(master)` : one row for each Servant, also one whose contract ended but whose grant did not.

## Connects

None.
