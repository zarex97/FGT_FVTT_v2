---
id: 2026-12-25-two-sides-one-picture
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** a War with the Normal Servants is ready to play, for it had been pressed Clause by Clause.
**Actual:** two Lancers met and nothing told them apart. With no Unit selected nothing said whose Turn it was. Move was lit on the other side's Turn.
**Cause:** `module/apps/canvas/token.mjs:402 @ 33d201a1` — a Faction has a colour, and only the Home Base and the targeting tint read it. Audits stage two different Servants and select a Unit first, so none of the three showed.
**Fix:** `module/apps/canvas/token.mjs#refreshSide`, `module/apps/hud/turn-line.mjs`, `module/apps/hud/action-bar.mjs#offTurn @ uncommitted`.
