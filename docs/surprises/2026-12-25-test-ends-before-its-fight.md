---
id: 2026-12-25-test-ends-before-its-fight
found: test
kind: passes-for-the-wrong-reason
status: fixed
reviewed: false
---
**Expected:** CI passes once it can read `grail-tactics`: 501 test files had passed on the PC.
**Actual:** all 8,626 tests passed and the run failed: *"ReferenceError: Roll is not defined"*, from `card-clock-away.test.mjs`. On the PC a slow Injury step showed the same.
**Cause:** `test/unit/card-clock-away.test.mjs:114 @ 40d05035`: two tests ended while the Attack they had started was still running, and two let the old page's clocks take the cards of the new one, so a run outlived its world. The guard against a clock taken early looked 200 ms after it and stayed green with the bug put back.
**Fix:** `test/unit/card-clock-away.test.mjs:39 @ uncommitted`: a test waits until its Process is done, the old page's listeners are dropped before the next page loads, and the guard looks 1.2 s later and goes red with the bug.
