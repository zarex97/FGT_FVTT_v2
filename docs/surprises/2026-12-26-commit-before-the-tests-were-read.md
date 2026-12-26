---
id: 2026-12-26-commit-before-the-tests-were-read
found: test
kind: guards-span-the-suite
status: fixed
reviewed: false
---
**Expected:** the Atlas check alone says whether a folder of docs is ready to commit.
**Actual:** two commits in `grail-tactics` held a red test: a wrong check in one, a stale `SYSTEM.tsv` in the other.
**Cause:** `tools/atlas.mjs:1 @ 3cb01651` — the check does not cover the joined map, and I committed in the same command that ran the tests.
**Fix:** no code change. `grail-tactics` `docs/files/SYSTEM.tsv:1 @ fe9fa7e` repairs the second, its commit `7d64da4` the first. Tests are read before a commit is made.
