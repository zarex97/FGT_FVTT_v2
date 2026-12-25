---
id: 2026-12-24-host-ctrl-c-not-heard
found: live press
kind: assumed-shape
status: fixed
reviewed: false
---
**Expected:** when `tools/host.ps1` of `zarex97/grail-tactics` ends because its tunnel failed, the Ctrl+C it sends makes
the server close its world.
**Actual:** the run took 36 s, not a few. The server never heard it, was killed after the 30 s wait, and
`Config/options.json.lock` stayed behind.
**Cause:** `grail-tactics: tools/host.ps1:54 @ ab80964` — Windows lets a process switch Ctrl+C off, and every process it
starts inherits that. The environment a program runs in is a shape too, and I assumed it was the default one.
**Fix:** `grail-tactics: tools/host.ps1:48 @ 94b077d` — the script switches Ctrl+C on before it starts the server. The
same run then ended in 5 s, with "Shutting down" in the log and no lock left.
