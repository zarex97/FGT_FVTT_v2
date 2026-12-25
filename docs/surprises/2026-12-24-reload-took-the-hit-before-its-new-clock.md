---
id: 2026-12-24-reload-took-the-hit-before-its-new-clock
found: test
kind: write-before-store
status: fixed
reviewed: false
---
**Expected:** when the GM's page loads again, every card that waits has its whole time again.
**Actual:** a card older than its clock was over at once: its timer was set by the stored clock, and the new clock was on its way to
the server. The unit test passed, since its flag write lands at once.
**Cause:** `module/engine/await-timeout.mjs:172 @ 248673d7` — the timer was armed first and the clock written after.
**Fix:** `module/engine/await-timeout.mjs:172 @ uncommitted` — the timer is armed by the clock about to be written, and the test
holds the write back as a server does.
