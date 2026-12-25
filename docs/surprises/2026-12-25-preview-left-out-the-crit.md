---
id: 2026-12-25-preview-left-out-the-crit
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** *"Expected damage before reactions: 25 – 115"* holds the damage the Attack deals.
**Actual:** the Attack dealt 133. In one War, 0 – 62 met 93, 0 – 90 met 101 and 150 – 195 met 221.
**Cause:** `module/rules/preview.mjs:150 @ 33d201a1` — `damageRange` computed the Crit's range and `formatRange` printed only the plain one, though half of all Attacks Crit.
**Fix:** `module/rules/preview.mjs#formatRange` and `module/engine/attack.mjs#previewContext` @ uncommitted — *"25 – 115 (Crit 105 – 150)"*, by the reader the coin is flipped against.
