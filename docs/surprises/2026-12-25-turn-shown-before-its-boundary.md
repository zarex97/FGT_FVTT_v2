---
id: 2026-12-25-turn-shown-before-its-boundary
found: live press
kind: hidden-timing-rule
status: fixed
reviewed: false
---
**Expected:** "It is your Turn" is said when the Turn can be played.
**Actual:** at the end of Round 2 Red read *"It is your Turn. Turn 1 of 3 — Round 3"* and moved a Lancer, and two seconds later the new order gave that Turn to Blue. Within a Round, the first presses of a Turn were refused with the last Turn's pool: *"Servant moves exhausted (4/4)"*.
**Cause:** `module/engine/scheduler-hooks.mjs:400 @ 33d201a1` — Foundry moves the Turn first and the GM's client runs the boundary after, so for a second or more every client shows a Turn whose order is not rolled and whose pools are not filled. Nothing said so, and no gate asked.
**Fix:** `module/engine/turn-opening.mjs`, `module/documents/combat.mjs#_preUpdate`, `module/engine/budget.mjs#affordable`, `module/engine/end-turn.mjs`, `module/apps/hud/turn-line.mjs @ uncommitted` — the update that moves the Turn marks the War as opening, and the boundary takes the mark off when it fills the pools.
