---
id: 2026-12-24-owed-choice-dropped-when-its-player-left
found: test
kind: hidden-timing-rule
status: fixed
reviewed: false
---
**Expected:** a choice that is owed, Karna's opening effect among them, waits for its player however long that takes.
**Actual:** asked for more than two minutes and then left by its player, it ended at once with no answer and no line.
**Cause:** `module/engine/ask.mjs:58 @ 248673d7` — the 120 s were counted down for an owed question as well, though it is asked with no
clock, and spent time ended it at the player's leaving.
**Fix:** `module/engine/ask.mjs:64 @ uncommitted` — an owed question is asked again whatever time has gone.
