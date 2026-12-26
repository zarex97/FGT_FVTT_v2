---
file: module/engine/dimension.mjs
sha: 432a1e21925d7a7f
runs: client (the GM's)
---
# module/engine/dimension.mjs

The Storm Border: a room off the board that Nemo and others enter, and that comes up again somewhere else.

## Does

Allies near by may come, enemies may try with a die. All are seated on a 5x5 around him. The longer they stay the farther it may move. It comes up at
a Turn's end where he planned, or by force after 2 Rounds, turned any of eight ways, never on an enemy's base. A plan that no longer fits is called off with a card.

## Holds

- `manifestFor(spec, facts)`, `travelDistance(spec, {turnsInside, turnsPerRound})`, `placementIsLegal(spec, facts)`, `ORIENTATIONS`, `orient(offset, orientation)`, `entryPlacement(spec, facts)`, `landingPlan(spec, facts)`, `fallbackLanding(spec, facts)`, `landingOptions(dimension, board, clock)`, `onOwnerDefeat(spec, {succeeded, occupants})` : these write nothing.
- `enterDimension({ownerId, platformId, chosenAllyIds})`, `scheduleResurface({platformId, plan, by})`, `resurface({platformId, plan, forced, ownerPanel})`, `runDimensionClock(tick, war)`, `postDimensionCard(text)`. `interiorOf`, `withinInterior` : passed on.

## Connects

- emit @hook fgtDimensionEntered, @hook fgtDimensionSurfaced : in, and out
- import module/domain/geometry.mjs, module/domain/tick.mjs, module/rules/{movement,platforms,relations,roll-log}.mjs : who, where, how far
- import module/engine/{applier,ask,board,intents,io,platforms,public-identity,war}.mjs : asks, moves, writes
- late-import module/engine/scene-levels.mjs, module/engine/skill-use.mjs : takes the level away, finds the platform in the packs
