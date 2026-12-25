---
id: 2026-12-24-a-reopened-room-was-paused
found: live press
kind: assumed-shape
status: fixed
reviewed: false
---
**Expected:** a Room hosted again goes on where its War stopped.
**Actual:** the board came back paused, and no player could move a token until the GM Window unpaused it.
**Cause:** grail-tactics `layer/public/grail/js/board.mjs` build() @ c2c7052 — every world Upstream starts is paused, and the layer unpaused one only when it built a War.
**Fix:** grail-tactics `layer/public/grail/js/board.mjs` build() @ 3d89bd4 — with nothing to build and a War under way, the GM Window unpauses it. Reopened live the same day: not paused.
