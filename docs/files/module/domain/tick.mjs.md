---
file: module/domain/tick.mjs
sha: a80b4eed6bb56047
runs: everywhere; pure (layer domain)
---
# module/domain/tick.mjs

Spans of time: reads `1◈+⅔◈`, `2 turns`, `this turn`, `3 times` or `until x`, and turns them into Turns.

## Does

◈ is one Round: 3, 8 or 15 Turns by the War. A fraction rounds down but never to nothing, so any span is at least 1 Turn. A
sum of spans is added first and rounded once (`roundsToTicks`). "This turn" has 0 Turns left; `permanent`, `until` and
`times` give Infinity, since something else ends them.

`expiryReached` is the one comparison for every clock that stores the Tick it ends at.

## Holds

- `parseTick(input)` : a `TickExpr`, or null for nothing; a number is Turns; anything unknown throws.
- `resolveTicks(expr, {turnsPerRound})`, `ticks(input, ctx)` : both at once. `formatTick(expr)` : back to text.
- `fractionTicks`, `roundsToTicks(rounds, turnsPerRound)` : keeps the sign apart, so a cut rounds as a growth does.
- `expiryReached(expiry, tick)` : no expiry is never reached.

## Connects

- import module/domain/enums.mjs : `INFINITE`
