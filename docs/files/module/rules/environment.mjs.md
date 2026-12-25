---
file: module/rules/environment.mjs
sha: 774e11c3e29618d4
runs: pure (layer rules)
---
# module/rules/environment.mjs

The field itself: Day and Night, Home Bases, the Holy Grail, the War's Region, Civilians, victory, the first Round.

## Does

The phase follows from the Round's number and one coin flip, so nothing is stored; an override holds for one Round, and a terrain may
set another phase for its panels. A Home Base is a zone of the Unit's own Faction, or a platform or a field that counts as one; inside a pocket
dimension there is none. Destruction of the Grail is asked before who holds it. Results are descriptions, never writes.

## Holds

- `phase(round, startedAtDay)`, `roundPhase(args)` : `day`, `night` or `none`. `phaseAt(panel, board)`, `darkModifiers(unit, current)`.
- `ownBaseOf(unit, board)`, `inOwnHomeBase(unit, board)`, `inPocketDimension(unit, board)`, `homeBaseModifiers(unit, board, ctx)`, `atHomeAgainst(attacker, defender, board)`.
- `homeBaseResidencyUpdates(units, board)`, `endOfRoundHomeBase(units, board)` : 100 Health and 1 Agility, and debuffs off after 3 Rounds.
- `GRAIL_AREA`, `grailState(opts)`, `registerDefeat(state, unit, cause)`, `grailPanelCandidates(board)`, `grailContest(state, units)`, `grailHeldBy(before, after)`, `grailDestructionChance(damage)`, `grailStrike(args)`.
- `REGION_ADJACENCY`, `NOT_A_WAR_REGION`, `regionBonusFor(unit, warRegion)`, `regionsAdjacent(a, b)`.
- `mayAttackCivilian(attacker, ctx)`, `civilianKill(attacker, civilian)`, `civiliansNeeded(units, difficulty)`, `checkVictory(board)`.
- `attacksPermitted(round, noAttackRound)`, `attackForbiddenThisRound(action, round, noAttackRound)`, `COUNTS_AS_ATTACK`, `FIRST_ROUND_EXEMPT`, `territoryCreationAmplified(owner, board)`.

## Connects

- import module/domain/geometry.mjs, module/domain/health.mjs : distance, who is alive
- import module/rules/terrain.mjs : the ground of a panel
- import module/rules/effect-instance.mjs : what is a debuff
