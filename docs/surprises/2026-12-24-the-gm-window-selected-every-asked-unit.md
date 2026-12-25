---
id: 2026-12-24-the-gm-window-selected-every-asked-unit
found: live press
kind: role-keyed-on-type
status: fixed
reviewed: false
---
**Expected:** the GM Window watches the whole board while players answer their own Counters.
**Actual:** at each player's Counter the GM's page selected the asked Unit, and the board went dark but for what that Unit sees.
**Cause:** `module/apps/chat/cards.mjs:713 @ 2ec0898e` — the Counter armed the bar of whoever owns the Unit, and a GM owns every one.
**Fix:** `module/engine/player-wait.mjs:82 @ uncommitted` — `playerAnswersFor` says whether a player is waited for, and a GM's bar arms only when none is.
