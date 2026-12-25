---
file: module/rules/desync.mjs
sha: 7fd6f5f6cb7f1808
runs: pure (layer rules)
---
# module/rules/desync.mjs

A checksum of the board that every client must agree on, compared at each Round.

## Does

It covers positions, Health and effect ids, sorted, and nothing else: anything that may rightly differ between clients would
cry wolf. No broadcast counts as agreement, for a client that joined late.

## Holds

- `boardChecksum(board)` : eight hex digits. `compareChecksums(broadcast, local)` : `{agreed, shouldRefresh}`.

## Connects

- import module/domain/health.mjs : Health in either shape; null is not 0
