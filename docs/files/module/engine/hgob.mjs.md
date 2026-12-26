---
file: module/engine/hgob.mjs
sha: 77e05ac9b5a6fdc7
runs: client (the War's GM)
---
# module/engine/hgob.mjs

Semiramis's Hanging Gardens of Babylon: raises them when the building is done, and undoes it when they fall.

## Does

It makes the platform, seats her in the middle and her chosen allies where she says, and gives her the buff, 2◈ more Sustainability and freedom from
ZON. When they fall she loses those two and her Construction is 0. Allies with no panel chosen sit nearest the middle.

## Holds

- `Hgob` : `attach()`. `activateHangingGardens(semiramisId, {allyIds, allyPanels})`, `riderPanelOptions(origin, footprint, taken)`, `seatingPlan(origin, footprint, riders, chosen)`, `restartedClock(sys, turnsPerRound)`.

## Connects

- hear @hook fgt.channelComplete, @hook fgtPlatformDestroyed : built, or fallen
- import module/domain/tick.mjs, module/engine/platforms.mjs, module/engine/io.mjs : the clock, the platform, the seats
- import module/engine/{applier,ask,board,intents,public-identity,war}.mjs : asks, writes, names
