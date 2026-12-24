---
id: 2026-12-24-unique-draw-runs-out-unrefused
found: live press
kind: hidden-timing-rule
status: fixed
reviewed: false
---
**Expected:** a Normal War with the draw policy "each Servant once per war" is refused before anything is written: seven
Servants cannot fill fourteen slots.
**Actual:** Start answered "The build failed part-way. The Room was reset. Cannot summon "null"". The War was half built.
**Cause:** `module/rules/war-setup.mjs:255 @ 7ffe35c8` — `validateRoster` asked for each random slot's candidates with no
`taken`, so a slot the draw had left empty still had a candidate on paper. It asks after the draw, about the state before it.
**Fix:** `module/rules/war-setup.mjs:258 @ uncommitted` — a slot still empty is asked again with what the other slots
hold, and refused as `noneLeft`.
