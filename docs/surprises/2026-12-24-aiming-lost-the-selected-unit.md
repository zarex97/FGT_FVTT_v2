---
id: 2026-12-24-aiming-lost-the-selected-unit
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** after an Attack the player's Unit is still selected, with its bar and End Turn.
**Actual:** every Attack ended with no Unit selected, so the bar and End Turn were gone until the token was clicked again.
**Cause:** `module/apps/canvas/targeting-layer.mjs:703 @ 2ec0898e` — opening the targeting layer lets go of the controlled tokens, and handing the canvas back never took them again.
**Fix:** `module/apps/canvas/targeting-layer.mjs:720 @ uncommitted` — the layer keeps the ids it found selected and selects them when it hands the canvas back.
