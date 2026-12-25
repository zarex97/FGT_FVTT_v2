---
id: 2026-12-25-icon-list-missed-four
found: test
kind: claim-without-reading-the-path
status: fixed
reviewed: false
---
**Expected:** my list of 340 icon names held every icon the edition and the System ask for.
**Actual:** the new unit test named four more: `fa-left-right`, and the characters `f6d9`, `f6e3` and `f1e2`. Each would have shown as an empty box.
**Cause:** grail-tactics `upstream/public/scripts/foundry.mjs:42723 @ 2778897` and `upstream/public/css/foundry2.css:8745 @ 2778897` — my scan read only names written as `fa-…`. One name is an argument of `createFontAwesomeIcon`, and three icons are bare characters in the stylesheet.
**Fix:** grail-tactics `tools/lib/icons.mjs:24 @ 12ec665` and `test/unit/icons.test.mjs:31 @ 12ec665` — the guard reads all three ways an icon is written, and the four have drawings.
