---
file: module/rules/damage/riders.mjs
sha: 13570d3ba93f9240
runs: pure (layer rules)
---
# module/rules/damage/riders.mjs

Whether a hit delivers its on-hit effects, whether it was a successful Attack, and which effects an attack inflicts.

## Does

A Unit hit for 0 was still hit, so the riders land. They do not when the damage was suppressed, when Anti-Purge or Substitution
negated the attack whole, or when a veil says so. A hit whose damage an Instakill skipped counts as a successful Attack all the
same.

## Holds

- `ridersFire({skipped, result})`, `successfullyAttacked({skipped, result})`.
- `inflictedEffectIds(ability)` : from its phases and roll tables, but for what lands on the user.

## Connects

None.
