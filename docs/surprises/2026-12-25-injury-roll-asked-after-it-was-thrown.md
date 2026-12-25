---
id: 2026-12-25-injury-roll-asked-after-it-was-thrown
found: live press
kind: producer-without-consumer
status: fixed
reviewed: false
---
**Expected:** the card tells the player what the Injury Roll cost.
**Actual:** it said *"Injury Roll required"* and no control followed: the engine had thrown the die and taken the Agility.
**Cause:** `templates/chat/attack.hbs @ 33d201a1` printed the threshold flag; the roll `applyInjury` stored on the Process had no reader.
**Fix:** `module/rules/explain.mjs#injuryOf`, `module/engine/attack.mjs#applyInjury` and both attack templates @ uncommitted — *"Injury Roll 3: Agility reduced by 3"*.
