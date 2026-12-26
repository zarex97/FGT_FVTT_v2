---
file: module/engine/declaration-window.mjs
sha: afd7009857f38f8b
runs: client (the GM's)
---
# module/engine/declaration-window.mjs

The card before an attack begins, where the attacker's Master may buy more damage for all its targets.

## Does

It is whispered to the GM and the Masters who could buy, and only when one could. It waits until they press Continue, nothing is left to buy, or the
time is up, looking three times a second. What was bought is then put on each Combat Process of the attack.

## Holds

- `DECLARATION_FLAG`, `declarationOffers(state)`, `openDeclarationWindow({attackerId, attack, abilityName})` : its last state, or null.
- `refreshDeclarationWindow(message)`, `carryDeclarationBoosts(state, window)`.

## Connects

- import module/rules/command-spells.mjs, module/engine/command-spells.mjs : what may be bought, and what reaches a whole attack
- import module/engine/combat-process.mjs, module/engine/board.mjs, module/engine/war.mjs : a state to hold it, the Units, the time allowed
