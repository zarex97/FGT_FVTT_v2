---
id: 2026-12-25-open-sidebar-over-end-turn
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** the action bar stands in the middle 60% of the window, clear of the sidebar.
**Actual:** in a window 1280 wide the open sidebar lay over 56 px of the bar, where End Turn is.
**Cause:** `styles/src/_apps.scss:1165 @ 45cf5785`: the chat's cards were made to give way to the bar on a narrow window, and the sidebar, 312 px wide whatever the window, was not asked.
**Fix:** `styles/src/_apps.scss:1167 @ uncommitted`: `#ui-bottom` keeps the difference free while the sidebar is open.
