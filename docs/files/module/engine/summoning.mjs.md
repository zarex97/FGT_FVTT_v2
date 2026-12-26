---
file: module/engine/summoning.mjs
sha: 7812672c0caf230b
runs: client (the GM's)
---
# module/engine/summoning.mjs

Puts summons on the board: how many, which, where, and with whose Stats.

## Does

Dice say how many and which, or the sheet names them. The owner picks the panels, or the nearest free ones are taken. A summon may take Stats and
passives from its summoner, be capped in number, end after some Turns, and stand on its platform. Summons that find no room are warned of, not hidden.

## Holds

- `summonPhase(phase, summoner, {choose})` : `{count, created, rolls, capped, cap}`. `freePanels(summoner, placement, needed, options)`, `placeSummons(contentIds, panels, summoner, scene, spec, stamps)`, `summonLevelFor(unit, token, stamps, board)`.
- `placeSummonsAround(summoner, panel, contentIds, {outlives})`, `summonAround(entry)`, `summonServantBeside(entry)`, `splitSummon(entry)`, `summonName(contentId)`. `scaledCooldown(cooldown, count, turnsPerRound)` : no code uses it.

## Connects

- import module/domain/geometry.mjs, module/domain/tick.mjs, module/rules/environment.mjs, module/rules/targeting/orthogonal.mjs : which panels, how long
- import module/engine/board.mjs, module/engine/war.mjs : who stands where
- late-import module/engine/{ask,board,summon}.mjs : asks, the Unit, a whole Servant
- late-import module/engine/{applier,intents,public-identity}.mjs : the writes and names
