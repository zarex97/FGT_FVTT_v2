---
id: 2026-12-24-teammate-still-offered-the-absent-players-buttons
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** while Eva is offline nobody else is asked for her.
**Actual:** Isa's card still showed Do nothing, Block and Evade, under a panel titled "Awaiting you". The press was refused.
**Cause:** `module/apps/chat/cards.mjs:189 @ ecf6d23d` — the gate asked for the absent player and the card asked only who owns the Unit.
**Fix:** `module/apps/chat/cards.mjs:190 @ uncommitted` — the card asks the clock too, and the panel is titled by whether a row is the viewer's.
