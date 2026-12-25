---
id: 2026-12-24-card-clock-lost-when-the-gm-page-loads
found: live press
kind: hidden-timing-rule
status: fixed
reviewed: false
---
**Expected:** when the GM Window comes back, a Reaction that waited has its whole time again and is taken at its end.
**Actual:** the card stood at 0:00 on every screen for a minute and nothing took it, until its player pressed.
**Cause:** `module/engine/await-timeout.mjs:254 @ ecf6d23d` — a clock starts when a card is drawn or updated, and the log is drawn before the `ready` step that listens. The unit test called `armTimeout` through an update, so it never saw a load.
**Fix:** `module/engine/await-timeout.mjs:270 @ uncommitted` — under `clock`, attaching starts the clock of every card of this scene that waits.
