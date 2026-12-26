---
file: module/rules/effect-duration.mjs
sha: 596415b39390da58
runs: pure (layer rules)
---
# module/rules/effect-duration.mjs

Sets or lengthens the time left on named effects a Unit holds.

## Does

`set` puts the end that far from now, even when more was left. `extend` adds to the end. An effect with no end has none to
move, and one that would not move is left out.

## Holds

- `durationChanges(phase, held, {tick, turnsPerRound})` : `{defId, instanceId, delta, before, after}`, the last two in Turns left.

## Connects

- import module/domain/tick.mjs : reads the span
