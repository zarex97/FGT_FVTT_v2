---
file: module/rules/game-log.mjs
sha: a66e9bcb863238a3
runs: pure (layer rules)
---
# module/rules/game-log.mjs

The game's own record: its entries, a GM's override, when to move old ones out, and the export.

## Does

A kind outside the list throws, since no filter would ever show it. Numbers are never given anew, because an override points at one.
An override needs a reason and never replaces: the first entry stays, marked with `overriddenBy`.

## Holds

- `LOG_KINDS` : eleven. `LOG_CAP` : 200. `FLUSH_BATCH` : 100.
- `entry(args)`, `appendEntry(log, fields)`, `overrideEntry(log, seq, args)`, `isOverride(e)`.
- `splitForFlush(log, {cap, batch})` : `{keep, flush}`. `filterLog(log, filter)` : `actorId` matches anyone in the entry.
- `summarizeLog(log)`, `exportPayload(args)` : format 1; `exportedAt` is left null for the engine to fill.

## Connects

None.
