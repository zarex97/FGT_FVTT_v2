---
id: 2026-12-24-gm-slot-waited-on-an-old-process
found: live press
kind: assumed-shape
status: fixed
reviewed: false
---
**Expected:** with no Unit in the Gigantic Horror's Range the GM's slot says so and ends at once.
**Actual:** the line came and the slot stayed, because a Luck Check of an earlier Turn still waited on an offline player.
**Cause:** `module/engine/gm-slot.mjs:46 @ 940ed004` — the slot asked for Processes stamped after `game.time.serverTime`, which counts milliseconds from the server's start, while a card's stamp counts from 1970. Every card ever posted was "after". The test set `serverTime` to 0 and hid it.
**Fix:** `module/engine/gm-slot.mjs:47 @ uncommitted` — the slot reads the newest card's own stamp.
