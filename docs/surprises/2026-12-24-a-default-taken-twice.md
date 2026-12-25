---
id: 2026-12-24-a-default-taken-twice
found: live press
kind: check-then-act-race
status: fixed
reviewed: false
---
**Expected:** an absent player's Luck Check is declined once, with one line.
**Actual:** two lines, "Declined for Saber: its player was offline for 5 minutes."
**Cause:** `module/engine/await-timeout.mjs:172 @ 940ed004` — the timer took itself off the list before the default was applied. A redraw of the card in between found no timer and a clock already run out, and started a second one at 0 ms.
**Fix:** `module/engine/await-timeout.mjs:166 @ uncommitted` — a card whose default is being taken is claimed, and its next question's clock starts after.
