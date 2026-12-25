---
id: 2026-12-24-escape-while-aiming-opened-the-menu
found: live press
kind: assumed-shape
status: fixed
reviewed: false
---
**Expected:** Escape while aiming cancels the aim and nothing else.
**Actual:** the aim was cancelled and Foundry's main menu opened over the board.
**Cause:** `module/apps/canvas/targeting-layer.mjs:655 @ 2ec0898e` — the session heard the key in the capture phase and let it go on. Foundry listens on the same window, and its Escape opens the menu when it finds nothing to close.
**Fix:** `module/apps/canvas/session-keys.mjs:20 @ uncommitted` — the session keeps its keys to itself, and takes none while the player types.
