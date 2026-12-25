---
id: 2026-12-25-rivals-cursor-on-my-board
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** in a closed-information War a side sees only what its Units see.
**Actual:** at the start of a War Isa's cursor stood on Ana's board with its name. Foundry sends the ruler, the pings, the targets and the path of a dragged token the same way.
**Cause:** `../grail-tactics/upstream/client/documents/collections/users.mjs @ 14.371` draws every user's activity on every board, and nothing in the System asked whose it was.
**Fix:** `module/apps/canvas/rival-hand.mjs` @ uncommitted — a rival's activity is refused where Foundry hands it to the board.
