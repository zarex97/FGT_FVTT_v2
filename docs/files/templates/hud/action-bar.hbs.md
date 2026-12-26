---
file: templates/hud/action-bar.hbs
sha: bc7d0756b97d2164
runs: client
---
# templates/hud/action-bar.hbs

The action bar in Nocturne's look.

## Does

A medal with the face, the effects, the bars, the rows of slots, and the Turn's panel. With no War on it says so in the panel's place.

## Holds

Buttons `useSlot`, with `data-row` and `data-slot`, `openIntel`, `warRules`. Gauges by `data-gauge`.

## Connects

- partial templates/hud/turn.hbs : the Turn
