---
id: 2026-12-25-chat-box-over-end-turn
found: live press
kind: claim-without-reading-the-path
status: fixed
reviewed: false
---
**Expected:** docs/34 says core's layout keeps the action bar clear of the players list, the hotbar and the chat input.
**Actual:** On a player's board with the sidebar open, "Enter message" lay over the right third of End Turn. The bar ends at 1920px and the chat box starts at 1736px, on a window 2400px wide.
**Cause:** `styles/src/_apps.scss:1159 @ f3f91548` — the bar fills `#ui-middle`, 60% of the window, but `#ui-right` is laid out on its own and grows toward the middle by the sidebar's 300px. The sentence was true with the sidebar closed on a wide window only.
**Fix:** `styles/src/_apps.scss:1161 @ uncommitted` — while the bar is up, the chat box sits above it when the sidebar is open or the window is narrower than 1860px.
