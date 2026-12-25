---
id: 2026-12-25-refusals-stacked-over-the-board
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** a press that finds no target says why, once, and the board stays in view.
**Actual:** five notices stood over the board until each was closed by hand, all the same: *"No legal targets for this ability. Refused: Master of Saber of Red Faction is out of Range (3). Refused: Master of Archer of Red Faction is out of Range (3). …"*. The three reasons named the caster's own Masters.
**Cause:** `module/apps/canvas/targeting-layer.mjs:794 @ 73347ef1` — the notice was permanent and nothing took the last one down; its reasons were read in board order.
**Fix:** `module/apps/canvas/targeting-layer.mjs:794 @ uncommitted` — one notice at a time, which leaves by itself, with the nearest rivals' reasons first (`seen-here.mjs`, `nearestFirst`).
