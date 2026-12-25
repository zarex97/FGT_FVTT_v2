---
id: 2026-12-24-a-held-rung-was-on-no-panel
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** the pending panel names every wait on a person.
**Actual:** an Attack stood still for 45 seconds at its damage step, and the attacker's player, whose Master was asked for a Command Spell, had nothing on screen but a chat card that had faded. I took it for a stuck Process.
**Cause:** `module/apps/hud/pending-panel.mjs:108 @ 940ed004` — the panel listed only rungs with a prompt of their own; a rung held for a Command Spell has none.
**Fix:** `module/engine/attack.mjs:5563 @ uncommitted` — a held rung is written on its card with its end, and the panel lists it for each Master not yet passed.
