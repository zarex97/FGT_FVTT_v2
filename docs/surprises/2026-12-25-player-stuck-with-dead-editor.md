---
id: 2026-12-25-player-stuck-with-dead-editor
found: live press
kind: close-inside-own-render
status: fixed
reviewed: false
---
**Expected:** a player who opens an ability gets the read sheet; the editor closes itself in its first render and hands over.
**Actual:** the editor stood on the player's board, fully drawn, its Close button dead, and the read sheet never came.
**Cause:** `module/apps/ability-editor/editor.mjs:494 @ 679c32ff`: `_onFirstRender` awaited `this.close()`. A window runs its renders and closes one at a time, so the close waited for the render that was waiting for it.
**Fix:** `module/apps/ability-editor/editor.mjs:498 @ uncommitted`: `render` itself chooses, before anything is drawn.
