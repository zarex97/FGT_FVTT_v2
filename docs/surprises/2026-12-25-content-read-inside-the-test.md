---
id: 2026-12-25-content-read-inside-the-test
found: test
kind: guards-span-the-suite
status: fixed
reviewed: false
---
**Expected:** the suite passes on a change to four notes, as it did an hour before.
**Actual:** `use-record-paths.test.mjs` failed: *"Test timed out in 5000ms"*. Alone it passed three times of three.
**Cause:** `test/unit/use-record-paths.test.mjs:19 @ ca7345bf`: each test read all of `packs/_source`, some twice, inside its own five seconds. It took 2.4 to 3.9 s alone, so a busy machine put it over.
**Fix:** `test/unit/use-record-paths.test.mjs:12 @ uncommitted`: the content is read once, before the tests. Two of them now take under half a second.
