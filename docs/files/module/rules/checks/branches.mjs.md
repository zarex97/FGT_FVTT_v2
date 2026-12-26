---
file: module/rules/checks/branches.mjs
sha: d06f55b80321a3f8
runs: pure (layer rules)
---
# module/rules/checks/branches.mjs

Picks the branch of a check phase by what the target is, and says whether a branch holds another check.

## Does

Branches are tried in the order they are written, so a Human's comes before the MAG ones. An empty `when` catches the rest.
A phase with no branches is its own branch.

## Holds

- `selectBranch(phase, options)` : the branch, or null when none fits. `isNestedCheck(branch)`.
- `MAX_CHECK_DEPTH` : 3 checks in a chain.

## Connects

- import module/rules/predicate.mjs : tests each `when`
