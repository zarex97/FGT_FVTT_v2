---
id: 2026-12-25-report-source-names-the-servant
found: live press
kind: two-readers-one-rule
status: fixed
reviewed: false
---
**Expected:** a card the whole table reads names a concealed Servant by its Class and its abilities by their tags.
**Actual:** the end of Round 1 read "Assassin: Construction 24 → 30 (Semiramis)" and "Caster: Bridal Chest Rounds 0 → 1 (Bridal Chest: A Maiden's Chastity)" on both sides' screens.
**Cause:** `module/engine/turn-report.mjs:315 @ 9bf68e11` — the Unit and the ability of a line went through `shownName` and `shownAbility`, and the `(source)` that closes the same line did not. The engine keeps a source as the name of the ability or the Servant.
**Fix:** `module/engine/public-ability.mjs:67 @ uncommitted` — `shownSource`, which the report asks for every source that is not an effect.
