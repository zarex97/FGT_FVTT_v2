---
id: 2026-12-24-must-attack-a-unit-out-of-range
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** the GM's slot either Attacks the nearest Unit or says none is in reach.
**Actual:** "Caster must Attack the nearest Unit (Rider)", then "Caster could not Attack. Illegal attack: Rider is out of Range (4)."
**Cause:** `module/engine/form-range.mjs:36 @ 940ed004` — "in reach" was the plain diagonal count, while an Attack's Range loses its corners from 3 panels up. The nearest Unit itself was measured from anchor panels, not footprints.
**Fix:** `module/engine/form-range.mjs:37 @ uncommitted` — reach is `inAttackRangeBetween`, footprint to footprint; `module/rules/compulsion.mjs:90 @ uncommitted` — of Units as near as each other, one in Range is taken first.
