---
id: 2026-12-24-the-slots-3x3-hit-one-unit
found: live press
kind: passes-for-the-wrong-reason
status: fixed
reviewed: false
---
**Expected:** in the GM's slot the Gigantic Horror's 3x3 hits every Unit in it but himself.
**Actual:** Rider and Scáthach stood side by side and only Rider was hit. With that mended, a test showed the Horror hitting himself.
**Cause:** `module/engine/gm-slot.mjs:77 @ 2ec0898e` — the slot passed `chosenIds: [target]`, which spares whoever it leaves out. `module/rules/ability-use.mjs:462 @ 2ec0898e` — relations that name `ally` include the caster, and the area never said otherwise. The test of 11g passed `chosenIds` too, so it proved neither half.
**Fix:** `module/engine/gm-slot.mjs:75 @ uncommitted` — an area is aimed by its panel alone. `module/rules/ability-use.mjs:467 @ uncommitted` — a shaped Normal Attack never includes its attacker. `test/unit/gm-slot.test.mjs` runs the slot with two Units in the area and one out.
