---
id: 2026-12-24-halve-noble-phantasm-on-a-normal-attack
found: live press
kind: qualifier-quoted-not-checked
status: fixed
reviewed: false
---
**Expected:** Halve Noble Phantasm, "−50% Total Damage from an enemy Noble Phantasm", is offered against a Noble Phantasm only.
**Actual:** it was on Ana's card for the Gigantic Horror's Normal Attack, for 2 Command Spells.
**Cause:** `packs/_source/command-spells/cs-halve-noble-phantasm.yml:9 @ 2ec0898e` — the command asked only that its Servant is in the ZON; the qualifier stood in its description and nowhere else.
**Fix:** `packs/_source/command-spells/cs-halve-noble-phantasm.yml:11 @ uncommitted` — it asks `attackIsNP`, and `test/unit/command-spells.test.mjs` tries the shipped command on both kinds of attack.
