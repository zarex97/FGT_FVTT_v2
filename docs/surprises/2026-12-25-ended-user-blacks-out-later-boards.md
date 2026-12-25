---
id: 2026-12-25-ended-user-blacks-out-later-boards
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** After the Host turns watching off and on again, a newcomer enters and sees the board.
**Actual:** Every board loaded after it stayed black: "Cannot set properties of undefined (setting 'active')", a member's as well as a Watcher's.
**Cause:** `grail-tactics layer/server/members.mjs:43 @ e31320b` — ending a User deletes the document, but the server's own list of who is active keeps its id, since its heartbeat walks only the Users that exist. A loading board looks up every id of that list and stops at the first it cannot find.
**Fix:** `grail-tactics layer/server/members.mjs:45 @ uncommitted` — ending a User takes it off that list too. `test/server/board.test.mjs` holds it.
