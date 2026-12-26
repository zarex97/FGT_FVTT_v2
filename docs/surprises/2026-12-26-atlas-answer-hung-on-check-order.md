---
id: 2026-12-26-atlas-answer-hung-on-check-order
found: test
kind: passes-for-the-wrong-reason
status: fixed
reviewed: false
---
**Expected:** a `run` check of the Atlas passes or fails by its own file.
**Actual:** `almostEqual is not a function`, or no error, by which check had run before it.
**Cause:** `tools/lib/atlas/docs.mjs:85 @ a16bef76` — every checked file is loaded into one process, and Foundry's files change `Math` and the globals when they load.
**Fix:** `tools/lib/atlas/repo.mjs:13 @ 3cb01651` — `FIRST` names the files the program itself loads first, and they are loaded before any `run`.
