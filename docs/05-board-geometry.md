# 05 — Board geometry: distance, shapes, reachability

## What it is

The system uses **three distance metrics**, and picking the wrong one is the single most common geometry bug. Each measures differently and each is correct for its use case.

The rulebook speaks of panels — grid squares, addressed as `{i, j}` offsets (row, column) — and three rules recur throughout: units measure distance from their owned panels, not from a single anchor; Chebyshev distance includes diagonals; and movement must respect obstacles, not assume a simple diamond. These rules are implemented as primitives in the `domain` layer and consumed across the rules and engine layers to produce accurate game mechanics without Foundry being present.

## Where it lives

| File | Role |
|---|---|
| `module/domain/geometry.mjs` | The three metrics, shape generation, reachability, and facing |
| `module/domain/token-place.mjs` | Where a token stands as saved. The document's own `x` and `y` follow its picture while it walks, and stop with it in a window nobody looks at |
| `module/rules/targeting/shapes.mjs` | Anchor → panel set expansion for ability targeting |
| `module/rules/targeting/orthogonal.mjs` | Orthogonal panel placement relative to a unit's facing |
| `module/rules/targeting/facing.mjs` | Facing-based targeting prerequisites (cone checks, line of sight) |
| Consumers | Auras, movement, bounded fields, ZON, summoning, all use these primitives |

## How it works

### The three metrics

**Chebyshev distance** — diagonals cost 1 — is the rulebook's default (`module/domain/geometry.mjs:48-50`). *"Within a 2 panel area"* is the 5×5 block centred on the unit; *"directly next to"* is Chebyshev 1, explicitly including diagonals. It generates circular zones: `chebyshevDisc(centre, r)` returns every panel in the `(2r+1)²` block (`module/domain/geometry.mjs:213-230`).

**Manhattan distance** — orthogonal steps only — governs movement (`module/domain/geometry.mjs:102-104`). Units cannot move diagonally; `reachablePanels` uses a breadth-first flood to find all panels reachable within `mov` steps while respecting obstacles, because the reachable set is *not* simply the Manhattan diamond once anything blocks a path (`module/domain/geometry.mjs:435-475`).

**Attack Range** is Chebyshev with a twist. The rule states: *"When Attacking, panels are counted diagonally also. However, when the Range is 3 panels or higher, the diagonal range is reduced by 1."* Formally, in range iff `d ≤ R`, **excluding** panels where `d = R` and `s ≥ 2`, where `d` is the Chebyshev distance and `s` is how far off-axis the panel sits. Only the outermost ring loses its corners; everything inside is untouched (`module/domain/geometry.mjs:106-134`).

### Multi-panel units

A multi-panel unit (e.g., a nine-panel platform) measures distance from **any panel it occupies**, not from a corner anchor alone (`module/domain/geometry.mjs:52-72`). *"Range=4 plus the area under the HGoB and the area of the HGoB"* was a real bug: measured from the top-left corner, Range 4 did not even cover its own deck. Found and fixed by testing against a live world (`module/domain/geometry.mjs:58-62`).

### Shape expansion

Targeting uses a two-axis system: Axis 1 resolves the anchor (caster, target, direction chosen), and Axis 2 expands the shape around it (`module/rules/targeting/shapes.mjs:1-10`). The `expand` function handles 13 shape kinds:

- `chebyshevRadius` unions multiple discs where needed — *"within a 2 panel area of Kiritsugu OR THE TARGET"* (Scapegoat) is one area, not two applications, so `normalize` dedupes the result (`module/rules/targeting/shapes.mjs:71-86`).
- `attackRange`, `rect`, `line`, and others delegate to domain primitives.
- Directional anchors project blocks outward: `orthogonalAdjacentRect` places an M×N area flush against the caster on one cardinal side, centred on the perpendicular axis. **The caster is not inside it.** Even dimensions bias toward negative offsets via the floor; the preview renders the player's actual target (`module/rules/targeting/shapes.mjs:173-211`).

### Facing and cones

Facing is stored as one of eight compass directions but only ever *read* as one of four cones — front/side/back — because every rule that cares (Evade modifiers, Achilles' Heel) is expressed that way (`module/domain/geometry.mjs#coneOf`). `coneOf(facing, self, other)` classifies an attacker by its bearing.

**Of the eight panels around a Unit, 3 are front, 2 are sides, 3 are back** (ruled 2026-10-04, #184 reading 10, for every facing rule). The front cone is the 90° around the facing with both edges in, the back the same behind, and the sides are what lies strictly between, so a diagonal is always front or back. It had been a half-open quadrant: the front-left diagonal read front and the front-right one side, the same attack two ways by mirror image. Medusa's *"facing the targeted Unit"* reads the same front cone, so it is three panels wide.

**Read at the declaration.** `rules/targeting/facing.mjs#attackCone` is stamped on each Combat Process as `state.cone` when it is declared; the Evade and the Heel both read the stamp. An attack with no direction (no attacker on the board, or one on the defender's panel) is from the front. After a single-target attack the defender turns to face the attacker, to the **nearest of the eight** (`facingToward`; it had been four), and that turn comes after the damage, so it never changes the cone of the attack that caused it. Moving does not turn a Unit; the player turns it on its own Turn.

Four-directional placement — Raikou's clones on front/back/left/right — is derived from the facing by rotation, not tabulated, because four of the eight facings are diagonals. `orthogonalPanels` finds one free panel per direction, displaced outward where blocked (`module/rules/targeting/orthogonal.mjs:45-94`).

### Targeting prerequisites

Two opt-in prerequisites guard abilities. **Facing check:** `facingAllows` returns true only if the target is in the caster's front quadrant, or if the caster targets itself (`module/rules/targeting/facing.mjs:36-40`). **Path clear:** `pathClear` walks the panels between caster and target and returns false if any Servant or summon stands in the way. Civilians and defeated units do not obstruct (`module/rules/targeting/facing.mjs:63-75`).

### Riding Attack

*"Can Attack all Units in its path while Moving in a straight line as its Normal Attack."* A ride is a Move that is also an Attack, and "straight" means the eight lines a grid has: a shared row, a shared column or an exact diagonal (`module/rules/movement.mjs#ridingAttackPath`, measured Chebyshev). The eight lines are the default; a GM may hold a ride to rows and columns with the `ridingAttackLines` world setting (ruled 2026-10-02, #65, ruling 18). `engine/board.mjs` carries it on `board.rules`, where `ridesDiagonally` reads it, and absent reads as the eight lines. A diagonal under the setting is refused as `notStraight`, and `ridingDestinations` offers the four axes only. The allowance is MOV minus the panels already Moved this Turn, or the ability's own reach when it states one — Troias Tragōidia's `ridingAttack.distance: 13`.

**A body is passed through, not stopped on** (ruled 2026-10-02, #65, ruling 25). `canPassThrough` blocks a step only on a living enemy Unit; a defeated one lying there until it leaves the board (Ch. 25) does not block, so a drag or a ride crosses it. `canStopOn` still counts it as an occupant, so no Unit ends a Move on it. Before this a defeated Nemo still blocked a drag through (13,5).

**What a ride is held to (#114).** One ride, judged by the rules a drag and an attack already have, and not by a copy of them. The line must stay on the board (`offBoard`); every panel it covers must pass `canPassThrough` — an enemy Master's zone, a bounded field's exit — with the one exemption that is the point of the clause: an enemy standing in the line, but not on the destination, is not in the way, it is hit (`canPassThrough(…, { throughEnemies: true })`, `blocked`). The destination must pass `canStopOn`, so an enemy or an ally standing on it, a platform's held edge and a linked partner's leash refuse it (`cannotStop`). The Kagome Spirit's pursuit and Decoy's pull are asked of the ride as of a drag, and Immobilize prevents a ride because `ridingAttack` is in its row of `PREVENTS` (it is a Move). A rider whose mount replaces her Move (`actionSourceFor(...).movesAsPlatform`, Quetzalcoatl aboard the Quetzalcoatlus) is refused with `mounted` until the author rules what a Riding Attack is then; the ride moved only her token and left her mount behind. Who is hit is chosen from the rider's own Level and kept to Units (a platform or a Structure is terrain a ride crosses), a multi-panel Unit is caught by any panel of its footprint, and the candidates then go through `resolveTargets` with a `movementPath` anchor and a `path` shape, so a field's isolation, the targetability aura and every other survivor filter apply to this attack as to any other (Ch. 20). **Every hit of a ride is at Range 1** (#197 Q3): she strikes each Unit as she passes it, so `engine/attack.mjs#attackFacts` gives a ride's hit `range: 1` rather than measuring from where the ride ended. Mannanán's Holder Mode bands her Normal Attack by Range, and Medea, struck one panel into a ride that ended three panels from her, took the Range-3 BA(MAG) band.

**A Noble Phantasm ridden onto an empty line still pays its price** (#184). `performRidingAttack` ran the NP's self-phases for a ride that reached nobody, but only `resolveAttack` paid the use record, the Master's NP cost and the cooldown, and it was never called: Troias Tragōidia ridden one panel restored Agility and applied Atk Up for free, every Turn. The empty branch now calls `payAbilityPrice` and posts a card. **A ride's gates are asked once, before it moves** (#184): `performRidingAttack` hands its preflight to `resolveAttack` (`preflighted`), which used to ask again on the moved board — Troias carried Achilles out of his Master's ZON and the second asking refused the NP after the ride was spent.

**One rule, two readers.** `ridingDestinations(unit, board, { distanceOverride })` lists every panel a ride may end on, and it offers a candidate only if `ridingAttackPath` accepts it, so the overlay a player picks from and the engine that judges the ride cannot disagree (two readers of one rule drift, §46.3). A line stops where the board does. The destination is picked on the canvas with `pickDestination` (Ch. 36, mode F) and performed by `performAction("ridingAttack", { destination })` (Ch. 34). The Move button, by contrast, names no destination: dragging the token is the Move, so the button says so (`dragToMove`) instead of raising a hook nobody listens for (#113).

### Passenger Seat

*"The Servant's Master can Move together with its Servant; after Moving, both must be in the same relative position as before. Counts as only Moving one Unit."* One carry, `carryMasterAlong({ servantId, from, to })` in `module/engine/passenger-seat.mjs`, which takes two panels rather than a movement operation and has two callers: a voluntary drag (`movement-hooks.mjs#carryMaster`, a thin wrapper that reads the movement's origin and destination, on the `moveToken` hook) and a Riding Attack (`performRidingAttack`, right after its displacement, with `from` the rider's panel and `to` the destination). The drag's bookkeeping (the move spent, the record, the carry) runs on **the active GM**, and on the owner only when no GM is connected (#206): `moveToken` fires on every client, and the owner ran it beside the GM, so the player read *"User Player1 lacks permission to update Combat"* and both clients carried the Master. The sheets say the ride "can be combined with Passenger Seat", and until #115 it could not be: the hook returns for any forced move before it reaches the carry, a ride is a forced displacement, and nothing else called it.

Both callers ask the same things: the `passengerSeat` grant, the Servant's own `carriesMaster` switch (on by default; the action bar's Carry Master, Ch. 34), a living Master with a panel, and a landing on the board and on a free panel. The Master is displaced (`displaceToken`, forced), by exactly the Servant's delta; spends no pool (*"counts as only Moving one Unit"*); and leaves one `passengerSeat` entry in the log. A carry that cannot happen is reported, never dropped.

**The landing is judged after her move (#118).** `passengerLanding(servant, master, origin, destination, board)` in `rules/movement.mjs` is the one judge, and it treats the Servant as already standing on `destination` (her footprint translated to it) before it asks who holds the landing. At `moveToken` Foundry still reports her at her origin until the animation ends (§46.4-BZ recorded the same timing for knockback), so the board still stands her there, and a Master exactly one move behind her, which includes the ordinary 1-panel follow, lands on that very panel: the old `occupantAt` found her and the carry refused with "the landing panel is occupied". A board that has already caught up, as after a ride, gives the same answer. Off the board and a panel held by somebody else still refuse.

**Kingprotea shoves along one line** (#198 readings 6 and 7, `rules/movement.mjs#clearFootprintPlan`). A Unit on a panel she lands on is pushed away from her along her last step, until it is off her; one in the way is pushed on by one panel, and so on down the line; one whose line runs off the board goes instead to the nearest free panel off her. Allies too, no damage, and not a Move by anyone pushed. Huge Scale says so with `Knockback { direction: arrival }`. Her growth uses the same plan: her owner picks the corner she grows from (`engine/token-footprint.mjs#growthPlacement`), a Unit she grows into is pushed away across the side she grew past, and against a wall or the edge she grows the other way. Shrinking keeps her top-left. A Servant whose `footprint.grows` is `cornerPick` grows as she does and shrinks onto one of the panels she covered, her owner's pick (`pickedShrink`): Summer Habetrot leaving her Shisarot Form (#359 ruling 26; it kept her top-left, found live). A Servant whose `footprint.grows` is `centre` grows and shrinks about its middle panel instead, its occupants pushed straight away from it: Sieg's Fafnir is 3×3 around the panel he stood on, and ends on its middle (#345 rulings 19, 23); at a board edge with no room, its owner picks a corner. One resize runs at a time per actor (`syncFootprint`): a stock arrives as an effect and as a Health write, and each used to ask the owner for a corner.

**A prevention stops every Move (#230).** The move hook asks `preventedBy(unit, "move")` of each Move before the
budget, because the budget is skipped for a Unit that has Moved already this Turn: a lock that lands after the
first Move (Avalon's Item Rite, a Stun) stopped nothing. The refusal names the effect: *"Arturia cannot Move: Item
Rite."*

**A mover that lands on a Unit pushes it along its own travel when it says so** (#247 reading 10). The default push fans out from the mover's centre, so a 1×1 mover landing on a Unit sends it to the first free panel of up, down, left, right: the Jabberwock moving right onto Heracles sent him up. A statblock that names `Knockback` with `direction: arrival` (Kingprotea's push) shoves on along its last step instead, a Unit in the way pushed on, one at the edge to the nearest free panel; the Jabberwock carries it (`movement-hooks.mjs#knockBackOccupants`, `rules/movement.mjs#clearFootprintPlan`).

**A swap with a larger Unit** (#249 reading 38, `rules/swap.mjs#swapPlan`). One panel for one panel is a plain
trade. A larger partner is placed so its footprint covers the user's one panel, the placement keeping the most of
its old footprint and staying on the board; the user takes the freed panel of its old footprint nearest where she
stood, and anybody else under the new footprint is knocked back (`knockbackPlan`).

## Invariants & edge cases

1. **Panels are always measured from the whole footprint, not the anchor alone.** `occupiedPanels(unit)` is a Unit's panels, from its `footprint` when its token has not been resized yet; `chebyshevBetween` is footprint to footprint. An Attack's distance (`engine/attack.mjs#attackDistance`, which picks a Normal Attack's band), the targeting delivery and Decoy's reach ask them: a 2×2 Summer Habetrot struck the Unit beside her far half with BA(MAG), read at Range 2 from her anchor corner (#359, found live). `chebyshevFromAny` and `inAttackRangeFromAny` check all panels a unit occupies and return the minimum distance or a boolean (`module/domain/geometry.mjs:68-89`). Single-panel units still use these; they are correct whether the unit occupies one panel or nine.

2. **Even-dimensioned self-centred shapes are unspecified.** `centredRect` throws rather than silently picking a corner, because Ch. 41 Q27 gives no ruling and content never uses one (`module/domain/geometry.mjs:289-298`).

3. **A line stops at the board edge.** `line` breaks the loop when a panel goes out of bounds; it does not skip across and continue (`module/domain/geometry.mjs:363-379`).

4. **`panelsBetween` only works on shared axes.** Panels that are off-axis (not on the same row, column, or exact diagonal) return `[]` — the conservative reading of what "between" means on a grid with no line of sight (`module/domain/geometry.mjs:381-408`).

5. **Board-size-dependent shapes read `bounds` rather than a setting.** No content uses `bidirectional: unlessLargeBoard` now: the sheets' *"Hits in both directions (Front and back) … one direction (Front) on the Large Board"* note was set aside for every character for now (ruled 2026-10-05, #184 reading 16), so Troias Tragōidia and Bellerophon are one line in the chosen direction on any board. The vocabulary stays for the day it returns. A bidirectional line that switches to one-way on the Large Board reads the scene's actual board size from the bounds object, not a flag (`module/rules/targeting/shapes.mjs:100-113`).

6. **Placement search ends at the board edge, not past it.** `orthogonalPanels` breaks when a panel goes out of bounds instead of skipping to the next direction. There is nothing further out (`module/rules/targeting/orthogonal.mjs:67-80`).

## Open questions

- **`chebyshevFromAny` uses `Math.min` over all panels.** For multi-panel units measuring from a disc (ZON), the minimum distance to any panel of the target is correct for determining if the target is "in" the zone, but the source never explicitly says so. It is correct by reading but worth an ADR.

- **`inAttackRangeFromAny` uses `some`, not `min`.** Two panels at different distances to a single target have different Range values. The code uses `some`, which asks "does any panel of the attacker reach the target?", not "what is the closest panel?". This is correct (a multi-panel unit reaches further), but the reasoning is not stated (`module/domain/geometry.mjs:75-89`).

- **Confirmed live.** A unit always faces itself for targeting. `facingAllows` was called against a
  live board: caster-as-target returns `true`, a unit directly behind a north-facing caster returns `false`,
  and one in front returns `true` (`module/rules/targeting/facing.mjs:36-40`). A self-targeting ability is
  never refused by a facing rule.

- **Confirmed live, and the formula above was wrong.** Even-width blocks do bias toward the negative
  axis, but via `Math.floor(across / 2)` (`module/rules/targeting/shapes.mjs:197`), not `Math.floor((w-1)/2)`
  — the latter would bias the *other* way. Measured on a 13×13 board from `{i:5, j:5}` facing north:
  w=3 → columns 4,5,6 (1 either side); **w=4 → 3,4,5,6 (two negative, one positive)**; w=5 → 3–7 (2 and 2);
  **w=6 → 2–7 (three negative, two positive)**. Odd widths are symmetric; even widths take the extra panel
  on the negative side. The block never contains the caster's own panel.

### A refusal names its rule (#209 §46.4-MZ, NF)

`rules/movement.mjs#validatePath` says why a panel is refused in the rule's own words. A leash break reads *"Castor must
stay within 2 panels of Pollux."* (`leashBreakAt`, the one reader `canStopOn` shares). A step beside a guarded enemy
Master reads *"Step N is beside an enemy Master, and its Servant guards that panel."* (`guardedMasterBeside`). "The
destination panel is occupied." is said only when the step itself was allowed, so an empty panel never reads occupied.

**Passing Units without stopping on them** (#232). Proto Gil's Levitation, *"he can Move through obstacles
(e.g. enemy Units) but still cannot enter the area around an enemy Master"*, is the grant `passesThroughUnits`
(`rules/granted.mjs`): `canPassThrough` lets the mover past an enemy's panel, and nothing else changes: an enemy
Master's area, a field's walls and `canStopOn`'s refusal of an occupied panel all hold (reading 9). Narrower than
`ignoresOccupancy`, which knocks the occupant aside. NP Seal takes the grant with the rest of Levitation.
