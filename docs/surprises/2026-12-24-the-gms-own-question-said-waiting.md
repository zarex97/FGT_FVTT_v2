---
id: 2026-12-24-the-gms-own-question-said-waiting
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** the pending panel is titled *Awaiting you* for whoever has to answer.
**Actual:** the Horror, which only the GM answers for, was asked its reaction and the GM Window's panel said *Waiting*.
**Cause:** `module/apps/hud/pending-present.mjs:67 @ 2ec0898e` — no row was ever the GM's, because the GM's list is the whole table's.
**Fix:** `module/apps/hud/pending-present.mjs:68 @ uncommitted` — a row is the GM's when no player answers for its Unit, and so is a question on the GM's own screen.
