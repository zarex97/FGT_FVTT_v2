---
id: 2026-12-25-question-was-on-the-teammates-screen
found: retraction
kind: claim-without-reading-the-path
status: wontfix
reviewed: false
---
**Expected:** I said that Vlad's opening choice "was never asked of its player", from Isa's screen alone.
**Actual:** the question stood on Eva's screen. The two share a side, and a Unit's question goes to one of them.
**Cause:** `module/engine/player-wait.mjs:54 @ 9bf68e11` — `playerOf` names one player for a Unit. I looked at one of the two screens before saying so.
**Fix:** nothing to change: with two players on a side, read both screens before calling a question unasked.
