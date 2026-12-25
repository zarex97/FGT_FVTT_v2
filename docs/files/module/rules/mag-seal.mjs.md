---
file: module/rules/mag-seal.mjs
sha: 091e6ad1bee23dbe
runs: pure (layer rules)
---
# module/rules/mag-seal.mjs

Mythos's MAG seal: attacks made of BA(MAG) alone are refused, and a combined one keeps only its STR part.

## Does

The seal is a suppression of the scope `magAttack` on the attacker.

## Holds

- `magSealOf(unit)` : the seal or null. `usesMagOnly(spec)` : whether every component is MAG.
- `strPartUnderSeal(base, unit)` : the base without its MAG sources, marked `strPartOnly`, when it had STR ones too.

## Connects

None.
