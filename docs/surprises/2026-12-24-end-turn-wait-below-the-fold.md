---
id: 2026-12-24-end-turn-wait-below-the-fold
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** the panel tells Eva and Isa "Eva ended the Turn. Waiting for Isa."
**Actual:** neither saw it: the line sat under the unit list and the Turn order, below what the panel shows without scrolling.
**Cause:** `templates/hud/turn.hbs:88 @ ecf6d23d` — the test read the line in the context. Nobody had looked at it on a board of 14 Units.
**Fix:** `templates/hud/turn.hbs:18 @ uncommitted` — the line stands under the header.
