---
id: 2026-12-25-bar-covers-its-own-unit
found: live press
kind: claim-without-reading-the-path
status: fixed
reviewed: false
---
**Expected:** the board fits the screen, and the action bar sits in the foot of the page beside core's own controls.
**Actual:** Ana, Blue, pressed the Assassin in their Home Base and the bar opened over it and the whole row. Audits were driven on the GM's page or in mid-board, so nobody had started a War from the bottom side on a player's screen.
**Cause:** `module/apps/hud/action-bar.mjs:748 @ e88ddeef` — the bar is 248px tall over an 855px window that shows the whole 13 rows, and nothing moved the board.
**Fix:** `module/apps/hud/action-bar.mjs#showUnit @ uncommitted` — the board slides up when the bar opens over its own Unit.
