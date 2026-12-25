---
file: module/rules/np-gate.mjs
sha: cc3b28073bf30659
runs: pure (layer rules)
---
# module/rules/np-gate.mjs

From which Round and Turn a Noble Phantasm may be used.

## Does

Round 6, or 4 for an Assassin, by the War's own gates. With several Classes the earliest counts. A Master Essence may open it
sooner, the largest shift, never before Round 1. A cooldown raised while the gate was shut is added after it: the two do not run at
the same time. What is only categorised as an NP is gated too, unless its sheet frees it.

## Holds

- `isGated(ability)`, `baseGateRound(unit, gates)`, `essenceShift(unit)`, `gateRoundFor(unit, master, gates)`.
- `gateTurnFor(unit, master, ctx)`, `npAvailableTurn(unit, ability, master, ctx)` : absolute Turns. `NP_GATE`, `EARLY_CLASSES`.

## Connects

None.
