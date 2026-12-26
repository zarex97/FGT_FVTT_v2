---
file: module/engine/feigned-defeat.mjs
sha: f183299aa5f8388c
runs: client (the GM's)
---
# module/engine/feigned-defeat.mjs

Katō Danzō's Kirihanasu: offers a false defeat on a fatal hit, stages it, and ends it.

## Does

Her owner is asked before the damage is written. If taken, the others get the card of a real defeat and see a skulled body where she fell, while
her owners and the GM are told the truth. The body goes at the Turn's end. When she shows herself, she steps off a shared panel and her concealment gets a clock of 2◈.

## Holds

- `offerFeignedDefeat({state, defender, total})` : `{abilityId, fellAt}` or null. `stageFeignedDefeat({unitId, killerId, fellAt})`.
- `revealFeignedDefeat(unitId, {relocate})`, `clearDecoys({unitId, before})`, `decoyOf(tileDocument)`, `attachFeignedDefeat()`.

## Connects

- hear @hook updateCombat : clears the bodies
- emit @hook fgt.feignedDefeatRevealed : she is back
- import module/domain/health.mjs, module/rules/windows.mjs, module/rules/untouchable.mjs : is it fatal, may it be offered
- import module/engine/{ask,board,defeat-card,intents,war}.mjs : asks, the card, the Turn
- late-import module/domain/geometry.mjs, module/domain/tick.mjs : a free panel, the clock
- late-import module/engine/{applier,press-gate,public-identity,skill-use}.mjs : the writes, may it be used, the name, the use
