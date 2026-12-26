---
file: .claude/hooks/surprise-lib.mjs
sha: 36f11d8a8db1347a
runs: Claude Code's hooks
---
# .claude/hooks/surprise-lib.mjs

Where the Surprises are, and which are not yet reviewed.

## Does

A record counts while its head says `reviewed: false`. No folder means none.

## Holds

- `REVIEW_AT`, `surprisesDir(root)`, `unreviewed(root)`.

## Connects

- blind `readFileSync(join(surprisesDir(root), n), "utf8")` : each record of `docs/surprises/`
