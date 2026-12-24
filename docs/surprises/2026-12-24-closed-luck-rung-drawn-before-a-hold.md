---
id: 2026-12-24-closed-luck-rung-drawn-before-a-hold
found: live press
kind: two-readers-one-rule
status: open
reviewed: false
---
**Expected:** in an Intermediate War no card offers a Luck Check: `closeRung` drives through a closed Luck rung,
"never drawn" (#252).
**Actual:** Arturia's Instinct evaded Cú Chulainn's Normal Attack and his card read *"Contest with a Luck Check?
Contest (costs 1 Luck, have 3)"*. Pressed, it said *"No Luck Check: this War's difficulty removes it."* and took no
Luck. Seen twice in one War, on Foundry 14.371.
**Cause:** `module/engine/attack.mjs:5550 @ b4257f0c` — `awaitInterrupt` draws the rung it is about to hold for a
Command Spell, and it runs at `:2602`, before `runAutomaticStep` declines the closed rung.
**Fix:** open. It is older than the 14.371 change that found it, and the press refuses safely.
