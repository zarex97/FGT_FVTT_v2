---
id: 2026-12-24-ask-policy-claimed-from-the-wrong-question
found: retraction
kind: claim-without-reading-the-path
status: fixed
reviewed: false
---
**Expected:** I told the user the `ask` policy was shown live: the GM answered an absent player's Luck Check with no clock.
**Actual:** the question with no clock was Karna's opening choice. The Luck Check beside it was a card's rung, whose clock runs on
under `ask`, and that clock had declined it.
**Cause:** `module/engine/await-timeout.mjs:75 @ 248673d7` holds a card's clock and `module/engine/ask.mjs:33 @ 248673d7` a window's. I
read the outcome of one off the row of the other.
**Fix:** pressed again with an Overpower Luck Check, a window's question, which stood 139 s and took the GM's answer. The
Clause now says which questions wait.
