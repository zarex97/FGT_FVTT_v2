---
id: 2026-12-24-aiming-showed-the-dark
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** a player who aims sees nothing of the enemies their board keeps in the dark.
**Actual:** Isa's Saber, of Range 1, aimed a Normal Attack and a red panel lay under every enemy on the board, seven of them in the dark. Aimed with nobody in Range, the refusal named three of them.
**Cause:** `module/apps/canvas/targeting-layer.mjs:523 @ 2ec0898e` — the Unit picker painted every option, refused ones too, from the board's list and never asked what this viewer sees.
**Fix:** `module/apps/canvas/seen-here.mjs:28 @ uncommitted` — a refused Unit is painted, and explained on a click, only when this client shows its token. The refusal of an aim with no target reads the same list. A legal target is still offered.
