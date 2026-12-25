---
id: 2026-12-25-grail-won-in-silence
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** when the Grail appears, both players see where it stands and hear who is about to win it.
**Actual:** only the outline of its Area was drawn, no cup; the card stood on Foundry's parchment; and the Round's end that starts a Faction's count said nothing, so the War would have been won without a warning.
**Cause:** `module/apps/canvas/overlay-layer.mjs:174 @ 33d201a1` drew the Area alone. `module/engine/scheduler-hooks.mjs:907 @ 33d201a1` stored the contest and posted nothing; the store also merged, so a Unit that left the Grail kept its count.
**Fix:** `module/apps/canvas/overlay-layer.mjs#cup`, `module/engine/scheduler-hooks.mjs#sayGrailHeld` and `module/rules/environment.mjs#grailHeldBy` @ uncommitted — a cup on the panel, a line when the Faction beside it changes, and the Unit that left deleted from the store.
