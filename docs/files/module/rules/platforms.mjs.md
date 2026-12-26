---
file: module/rules/platforms.mjs
sha: 50aaa8919d38e3eb
runs: pure (layer rules)
---
# module/rules/platforms.mjs

Platforms: who is aboard, what crosses the level, boarding, jumping, falling, mounts, upkeep, and how one comes apart.

## Does

Who stands on a platform's level is aboard; a platform on the ground carries nobody. Between levels an Attack asks the platform of the target
and that of the attacker, each by its own data; a pocket dimension lets nothing through. An area may reach passengers in part. A mount may take
over its rider's Move and Normal Attack. A toll is due by Turn, by Round or after a span, and a floor on the payer's Health ends the thing.
Results are verdicts and descriptions; the engine writes them.

## Holds

- `OPEN_PLATFORM`, `platformsOn(board)`, `passengersOf(platform, board)`, `platformUnderUnit(unit, board)`, `luckOwnerOf(platform, units)`, `passengerContributions(unit, platform, units, board)`.
- `platformsSummonedBy(ability)`, `standingPlatformOf(ability, unit, board)`, `summonAnchor(panel, footprint, bounds)`, `adjacentAnchor(panel, footprint, bounds, taken)`.
- `interiorOf(spec, centre)`, `withinInterior(interior, panel)`, `dimensionOf(unit, board)` : pocket dimensions.
- `crossLevelLegal(attacker, target, board, opts)` : `{ok, reason, factor, platform}`. `platformTierModifiers(attack, defender)`, `platformFactorsOf(targets)`, `aoePassengerFactor(unit, platform)`, `rangedMinimumRange`.
- `movePlatform(platform, delta, board)`, `withinFootprint(panel, platform)`, `nextToFootprint(panel, platform)`, `isEdgePanel(panel, platform)`, `platformCentre(platform)`, `withinPlatformCentre(unit, platform, radius)`.
- `boardablePlatform(unit, board)`, `boardingTarget(unit, ctx)`, `boardingLanding(unit, platform, board, reserved)`, `seatVerdict(unit, platform, board)`, `entryVerdict(unit, boarding, remaining)`, `masterSeat(summoner, master, mount)`, `mayBringMaster(unit, master, radius)`, `attackedByReliefApplies(attackedBy, platform)`.
- `JUMPING_KINDS`, `jumpVerdict(unit, platform, remaining)`, `jumpLandings(unit, platform, board, remaining)`, `canUnboard(unit, platform)`, `escapeVerdict(unit, platform, board)`, `escapeLanding(unit, platform, board)`.
- `canFallFrom(platform)`, `fallOff(unit, platform, opts)`, `fallFormula(formula)`, `rescuerFor(master, board)`, `nearestFreePlatformPanel(unit, platform, board)`.
- `actionSourceFor(unit, board)`, `attackSourceOf(unit, board)`, `attackRangeOf(unit, board)`, `turnPartnersOf(unit, board, action)`.
- `upkeepDue(upkeep, opts)`, `forcedEndDue(upkeep, opts)`, `upkeepPlan(upkeep, opts)`, `deactivatedBy(platforms, unitId, defId)`, `deactivationVerdict(spec, opts)`, `platformDeactivation(platform, unitId, opts)`, `deactivatablePlatforms(unit, board, ctx)`.
- `platformsDestroyedBy(defeatedId, board)`, `destructionSaves(passengers, results)`, `scatterPanels(passengers, platform, board, rand)`, `destructionSequence(platform, board, opts)`.

## Connects

- reexport module/rules/delivery.mjs : `rangedMinimumRange`
- import module/rules/delivery.mjs, module/rules/relations.mjs : is it Ranged, and who is an enemy
- import module/domain/rank.mjs, module/domain/geometry.mjs, module/domain/tick.mjs : relief by Rank, distance, spans
- import module/rules/predicate.mjs, module/rules/options.mjs, module/rules/elements.mjs, module/rules/budget.mjs : conditions, what it gives passengers, who cannot Move
