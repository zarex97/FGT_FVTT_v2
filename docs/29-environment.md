# 29 — Environment: day/night, Home Base and the Holy Grail

## What it is

The environment holds three systems that shape the board itself rather than any unit — the day/night cycle, each faction's Home Base zone, and the Holy Grail victory condition. Together with terrain and ZON (the Effective Servant Zone), they are facts about the *field* rather than about any unit, so a unit examined alone can never know them (`module/rules/environment.mjs:8-12`).

**Day/Night** is a pure function of the round number and an opening coin flip. Each round alternates, with no stored state to drift and no way a reconnect can lose the phase.

**Home Base** grants five effects: damage reduction, attack amplification, end-of-round healing, three-round debuff cure, and acts as an anchor for `CS: Escape` and the Grail's exclusion zone. It is also a membership boundary — a unit must stand in its own base to receive any of them.

**The Holy Grail** is the second victory condition. A certain number of Servants must be defeated for it to materialize on a random panel (excluding Home Bases). A unit then holds it for one full round at Chebyshev 1 to claim victory, resetting any contender if an enemy enters the Grail Area (Chebyshev 2). An AoE Noble Phantasm whose area covers the Grail and which dealt damage may **destroy** it: a d100 against damage ÷ 20 %, the damage being the most the NP dealt to any one Unit that phase (`rules/environment.mjs#grailStrike`, rolled at the end of the Combat Phase in `engine/attack.mjs#grailUnderNP`). A destroyed Grail leaves no winner. `grailDestroyed` was read by the victory check and written by nothing until #104, so a destroyed Grail always read as intact. The NP's area travels on the attack as `areaPanels`, which Fire-in-a-Forest's *"the whole attack area converts"* also reads and had never been given.

**ZON** — the Effective Servant Zone — is a Chebyshev disc around a Master. A Servant outside it takes a fixed 5d10 damage penalty and may not use Noble Phantasms. It is a property of the Master–Servant **pair**, not of either unit: one Master with three Servants has three different radii, one per Servant's class.

## Where it lives

| File | Role |
|---|---|
| `module/rules/environment.mjs` | Day/Night, Home Base, Holy Grail, Civilians |
| `module/rules/home-base.mjs` | Home Base zone placement by war shape |
| `module/rules/difficulty.mjs` | Difficulty levels and what they remove |
| `module/rules/zon.mjs` | ZON radius calculation and Servant zone status |
| `module/engine/board.mjs` | Board projection — grail state, phase |
| `module/engine/scheduler-hooks.mjs` | Grail contest and materialization per round |
| `module/engine/io.mjs` | Writing Grail counter and position to the match |

## How it works

### The Day/Night cycle

The phase is a property of the round. *"When the game starts, Flip a Coin. If Heads, the first Round is 'Day'. The next Round will be 'Night' and so on."* One flip, at the start — so the phase is a **pure function of the round number**, with no stored alternation to drift and nothing a reconnect can lose (`module/rules/environment.mjs:35-38`).

**Which phase a Round is in is asked of one deriver, `roundPhase({round, opening, cycle, override})`** (#314). The opening coin flip is `MatchData.phase`. Nothing wrote it before #314, so every War opened on Day. `engine/war-setup.mjs#flipOpeningPhase` now flips it with `1d2` when `commitWar` sets the War up, and says so on a card. The War Rule `dayNightCycle`, editable, switches the cycle off: `roundPhase` then reads `none`, and the setup card says *"This War plays without Day or Night Rounds"*. A `setRoundPhase` Phase (Kuonji Alice's NP, Tamamo Goth's) writes `MatchData.phaseOverride {phase, round}` through `io.setRoundPhase`, for **the Round in progress only**. Alice's sheet reads *"next Round will still be Night as usual"*, and Tamamo Goth's reads *"Day-Night progression is unaffected"*. So every later Round is the flip's. `engine/board.mjs#currentRoundPhase` asks the deriver for the live War, and `annotateEnvironment` asks it for the board.

**Every Round's start says its phase** on a card (`scheduler-hooks.mjs#announceRoundPhase`, *"Round 4 begins at Night."*). **`phaseChanged` fires** when the new Round's phase differs from the one the last Round ended in. An ability's change fires it too (`engine/round-phase.mjs#announcePhaseChange`, ruled 2026-10-22). The payload `{from, to, round}` is the event a handler's `eventFilter` reads: *"Whenever the game state changes from a Day Round to a Night Round"* is `eventFilter: {to: night}`. Alice's Night followed by a Night Round fires nothing, because nothing changed. Vlad III (Berserker)'s `dracula` is the first effect to listen (#333 ruling 9): `eventFilter: {to: day}` and a `RemoveEffect` of itself, so any Night-to-Day change, a new Round's or another Unit's mid-Round one, takes it off.

**An ability that exists only in one kind of War** carries `availableWhen` (#287). Gawain: *"If playing without Day or Night Rounds, the effect of this Skill is (Active) Used on your Turn"*. It is authored as two abilities, `availableWhen: ["war:phase:none"]` and `["not:war:phase:none"]`. In a War where one fails, its rules are not collected (`collectContributions`), and the use gate refuses it with `notInThisWar` (`rules/costs.mjs#availableInThisWar`). The bar and the sheet hide it, asking the gate. Ruled 2026-10-22: in a War without the cycle, the alternative *is* the ability.

Individual panels may override the round's phase through terrain: *"Applies the 'Sol' buff to herself ... The 5x5 panel area around Quetz is 'Day', even if it is during a Night Round."* Indoors has priority — *"there is no Day or Night when Indoors"* — because it is an absence rather than a value and must beat both overrides (`module/rules/environment.mjs:68-74`).

**A rule reads the phase where the Unit that originates it stands** (ruled 2026-10-05, #185, for every rule). A Night-only ability is usable by a Unit in the dark on a Unit standing in a daylight zone, and that target's own Day-only reduction still applies. Every reader already took the Unit's panel (`phaseAt`, `u.phase`) except the pre-emptive strike's Luck Check, which read the board's clock on purpose; it reads the pre-empter's phase now, and with no Day-Night cycle it charges nothing. Pressed live 2026-10-19 (#134): a Night Round with Jack in sunlight charged the Luck Check, a Day Round with Jack in darkness charged none. **The pre-emption posts a card** (`engine/attack.mjs#postPreemptionCard`): who Attacks first instead of whom and by which clause, then the phase at the pre-empter's panel and the Luck Check it cost, its roll and the Luck before and after, or *"no Luck Check"*. Both reached the game log alone, and its prompt named the attacker by its true name; it uses public names now.

A Dark unit takes symmetric modifiers: *"During a Day Round, all damage received by Units with the 'Dark' Attribute is increased by 25% including NP, while all damage dealt ... is reduced by 25%. Vice versa during a Night Round."* The phrase *Including NP* is load-bearing — an `npValue` here would silently halve it, which is the difference between the rule as written and a rule that looks similar (`module/rules/environment.mjs:93-102`).

### The Region graph

`REGION_ADJACENCY` (`module/rules/environment.mjs`) is the curated list of which Regions border which: *"directly next to"* is geography the source does not tabulate. It is **symmetric** (a test enforces it, so Semiramis's Construction counter cannot depend on the order two Regions are compared in), `moon` has an entry with no neighbours so "no entry" and "no neighbours" stay distinguishable, and its keys are the Regions the summon dialog offers (Ch. 31) and the ids a Servant's `region` may name. It now holds `centralAmerica` and `southAmerica` (bordering each other) and `russia` (bordering `europe`); none touches the Middle East, so Semiramis's counter is unchanged. Any other border is data the author can edit (#121). `china` joined it for Yan Qing (#253), bordering `india`, `farEast` and `russia`; Zhang Jue's sheet names it too.

### Home Base zones and effects

Home Base panels are placed by war shape. For a Great Holy Grail War, the top 3 rows belong to one faction and the bottom 3 to the other; for a Holy Grail War, the perimeter band is divided into N contiguous blocks, one per faction (`module/rules/home-base.mjs:98-134`). The setup wizard creates Region objects with a `homeBase` behavior pinning each base to a faction (`module/engine/war-setup.mjs`).

A Servant also counts an allied platform as its Home Base if `countsAsHomeBase` is true — for Semiramis, whose Hanging Gardens move with her. Because the base moves, it cannot be a static Region; standing on the platform is the membership test (`module/rules/environment.mjs:139-142`). A field may be a Home Base for exactly two units by role — typically the owner and their Master — because *"The Complex functions as a second Home Base for Ozymandias and his Master only"* (`module/rules/environment.mjs:158-169`).

A Unit in its own Home Base carries `homeBase` in its `zones` (`annotateEnvironment`), which Escape's *"pair not already in the Home Base"* reads.

Five effects depend on Home Base membership:

1. **E3** — "All damage taken by a Unit in its Home Base is reduced by 10% including NP" (`module/rules/environment.mjs:206-208`).
2. **E4** — *"if both Units have to be in the Home Base"* — when both attacker and defender are inside, damage dealt is increased by 20%; if NP, 10% (`module/rules/environment.mjs:210-216`). The board's own pass knows no opponent, so a Combat Process asks for it with the defender, `atHomeAgainst`: the Damage Step, the targeting preview and the counterfactual. Nothing did until 2026-12-20, and no Attack at home was ever raised.
3. **E1** — At round end, 100 Health and +1 Agility heal, unless the unit fought combat here (`module/rules/environment.mjs:248-252`). A Master an Attack was aimed at fought here though a guard or Teleport Servant took the hit (`engine/attack.mjs#fireCombatPhaseEnd`, found live 2026-10-25). The Round's end runs after `combat.round` has moved on, so the board it reads projects every unit at the Round that ENDED (`engine/board.mjs#currentBoard` passes its `round` to `unitSnapshot`); read at the live Round, `combatInBaseThisRound` was stale and the exception never held (#199, Ch. 46 §46.4-KU). The heal runs inside `endRound`, before `fields.runUpkeep` reads any `closeWhen … at: roundEnd` threshold. Ruled 2026-10-02 as intended (#65, ruling 23; #175): while the Quetzalcoatl's Master stands in his Home Base, the heal can lift him past the mount's "25 or less" before it is read. A Unit aboard a platform's Level above its Home Base counts as inside it (ruled 2026-10-03, #177): membership measures (i, j) only, and terrain's `onLevel` rule (#151) does not apply to it. A pocket dimension is the exception. The Storm Border's Imaginary Numbers Space is somewhere else, not a deck above the board, so a Unit aboard a platform that authors a `dimension` block is in no Home Base whatever panel it stands on: `ownBaseOf` and Caster Detect's `inOwnHomeBase` both ask `inPocketDimension`. It reads the Scene Level the Unit's token stands on (`levelId`) against `board.dimensionLevels`, which `engine/board.mjs` lists off the platform actors that author a `dimension` block. The Level, not the platform: the Storm Border has no ground footprint and so no token, and its passengers are never stamped with its `platformId` (pressed live: Nemo inside it still read `inHomeBase: true` until this). A platform's projected `isDimension` is the second route, for a dimension that does have a token.
4. **E2** — Three consecutive rounds in base cure every removable debuff (`module/rules/environment.mjs:254-261`). *Removable* and *debuff* are both real conditions: the sweep skips an instance that is `unremovable` and anything whose `polarity` is not `debuff`. Both are read off the **projected** effect instance, and neither was projected until 2026-09-18 — so the cure took every effect a resident carried, buffs and unremovable statuses included (§46.4-BC). `rules/removal.mjs` and `rules/effect-flow.mjs` ask the same two questions of the same projection.
5. **E5** — Territory Creation's damage bonus applies *"even to attacks out of the base"*, keyed to the owner's own panel, not the target's (`module/rules/environment.mjs:590-593`).

### The Holy Grail

The Grail starts unmaterialized with a `threshold` (default 9) and a `defeatedCount`. When a Servant is defeated or disappears, the count advances; Erase does not count (`module/rules/environment.mjs:298-304`). Once `defeatedCount >= threshold`, the Grail materializes. On the next round, a random panel is chosen from all non-Home-Base panels (`module/rules/environment.mjs:325-340`). A unit standing Chebyshev 1 away claims it after one full round held unopposed, from one Round's end to the next: the end it is first seen there starts its count at 0 (ruled 2026-12-20; until then it won at that first end, the one the Grail appeared at included) (`module/rules/environment.mjs:358-381`). An enemy anywhere in Chebyshev 2 (the Grail Area) resets every contender — turning a footrace into a standoff when two factions are present.

The Grail's destruction is probabilistic: *"The chance is X%, where X = the amount of damage dealt by the NP divided by 20."* A 2,000-damage NP is a guaranteed loss for everyone (`module/rules/environment.mjs:394-396`).

The board projection carries the grail object with `threshold, defeatedCount, materialized, destroyed, position, contest` fields, read from the combat's MatchData (`module/engine/board.mjs:358-365`). At round end, `advanceGrail` rolls for a position if needed, advances the contest, and checks for victory (`module/engine/scheduler-hooks.mjs:466-502`).

**Whose the Grail is about to be is a line** (2026-12-25). A Faction wins at the second Round's end it stands by the Grail, and
nothing said the first. `grailHeldBy` compares the contest before and after a Round's end, and `advanceGrail` posts *"Red Faction
stands by the Holy Grail…"* or *"… no longer stands by"* when the Faction changes. The contest names each Unit's Faction, so the line
holds after the Unit has left the board, and a Unit that left the Grail is deleted from the stored contest: an update merges an
object, so it stayed there with its count.

### Difficulty levels

Beginner removes both damage modifiers (the `5d10` Attack+/Attack−) and Luck Checks. Intermediate removes only Luck Checks. Expert removes nothing. Lunatic removes nothing but grants a 2-Civilian spawn invariant (`module/rules/difficulty.mjs:22-26`). An unknown level reads as **Expert**, not Beginner, so a corrupt setting fails towards the full rules rather than silently switching two of them off (`module/rules/difficulty.mjs:12-14`). A Combat Process's Luck rungs read it through `engine/attack.mjs#closedLuckRung`, so the card never offers a Luck Check the level removed, and says so (#252, Ch. 21). A Luck Check an ability imposes is the ability's and is rolled on every level (#339 ruling 34): *"Luck Check removed"* names the rulebook's own, the Contest, Lucky Evasion and Prevention.

### ZON — the Effective Servant Zone

ZON is the Chebyshev radius around a Master where a Servant retains its damage and Noble Phantasm. A Servant outside it takes a fixed −5d10 damage penalty and may not use NP; Skills, Spells, movement and defence are untouched (`module/rules/zon.mjs:12-15`).

The radius is: base (by class) + max(class bonus, Independent Action) + Mad Enhancement (stacks) + High Rank Master bonus (stacks), or the Master's stated ZON, whichever is larger (`module/rules/zon.mjs:66-121`). The base is 2 for most classes, 3 for Caster. Assassin and Caster receive a +2 bonus that does not stack with Independent Action. A Servant with no Master, an off-board Master, or the `zonExempt` flag (Semiramis on the Hanging Gardens) has no ZON penalty (`module/rules/zon.mjs:135-157`).

`annotateZon` runs once per board snapshot rather than per query, storing each unit's ZON status and whether it is outside (`module/rules/zon.mjs:189-216`). `masterDistance` holds the Chebyshev distance from Servant to Master, independent of the ZON question, for predicates like Raikou's Mad Enhancement that key on proximity alone (`module/rules/zon.mjs:210-213`).

### Italy and Austria (#351)

Karl de Große is from *"France, Italy, Germany, Austria"*. Italy and Austria border Europe alone, as France and
Germany do, and touch no Middle East edge, so Semiramis's Construction counter is unchanged.

## Invariants & edge cases

1. **Day/Night alternates by round number only.** No stored alternation and no state to drift (`module/rules/environment.mjs#phase`). The round is the source of truth. One flip is stored, the opening, and one override per Round, which names its Round and lapses with it (`roundPhase`).

2. **Indoors suppresses Day/Night overrides.** A unit in an Indoor panel receives neither its Day+Night modifiers nor terrain overrides (`module/rules/environment.mjs:70`).

3. **A panel-local override beats the round's phase.** Quetz's Sol buff makes a 5×5 area Day regardless of the round, and Ozymandias's Pyramid Drop can do the same (`module/rules/environment.mjs:71-72`).

4. **Home Base is faction-scoped for regions, unit-scoped for fields.** The Hanging Gardens belongs to Semiramis's faction; the Complex belongs to Ozymandias and their Master only (`module/rules/environment.mjs:116-117`, `module/rules/environment.mjs:163-166`).

5. **The Grail excludes Home Bases.** It cannot materialize inside any faction's base (`module/rules/environment.mjs:310-330`). Every zone is excluded, not only the enemy's.

6. **Grail claimants reset on ANY faction in the Area.** Two adjacent units from rival factions become a standoff, neither advancing (`module/rules/environment.mjs:371-378`).

7. **ZON is a pair property, not a unit property.** One Master with three Servants has three different zones (`module/rules/zon.mjs:8-10`). The Dioscuri test is `any`, not `all` — one partner inside resets the penalty for both (`module/rules/zon.mjs:149-156`).

8. **Dark modifiers apply to both attack and defence.** A Dark unit struck during the Day takes +25% and deals −25%, symmetrically (`module/rules/environment.mjs:99-101`).

## Traps and anti-patterns

**Grail position materialized but never written.** `MatchData.grailPosition` has been declared and read since the schema was written and **written by nothing**, so `grailContest` short-circuited on `!state.position` for the whole of every match and the Grail could not be obtained (`module/rules/environment.mjs:313-317`). The blocker was the clause itself: a board with no home bases cannot evaluate "excluding Home Bases", and until the setup wizard existed nothing had ever created one. **Call `worldIO().setGrailPosition(panel)` whenever the Grail materializes, and roll for a panel outside Home Bases** (`module/engine/scheduler-hooks.mjs:481`).

**Grail counter incremented nowhere.** `grailCounter` sat on `MatchData` since it was declared, with nothing incrementing it, which meant the Grail could never appear (`module/engine/scheduler-hooks.mjs:244`). Registering defeats is a layer-2 function (`registerDefeat`); writing the result is a layer-3 job. **Create `countTowardsGrail` in the write layer and call it when a unit is defeated, passing the cause** (`module/engine/io.mjs:1182-1205`).

**Difficulty setting consulted by nothing.** The `fgt.difficulty` control was registered but never read by any rule, so changing it silently had no effect (`module/engine/board.mjs:357`). **Read the setting at the board level and pass it to every rule that consumes it**, keyed on the level names ("beginner", "intermediate", "expert", "lunatic") (`module/rules/difficulty.mjs:33-44`, `module/engine/attack.mjs:2430`, `module/rules/damage/pipeline.mjs:302`).

**The war's Region kept in two places, written in one.** A war fought in no Region is a legitimate war, and it is the case the two records cannot agree on: the match stores `null`, `currentWarRegion()` is `match || setting`, and `null` is falsy — so it falls through to the world setting, which `commitSummon` has made sticky since it was written. The wizard wrote only the match, so a neutral war set up after a Greece one played on Greece ground: every Servant a rank up on every parameter, +10 Base Attack per step, and an END step baked into the rolled Max Health for good, with the wizard's own record saying the Region was none (Ch. 46 §46.4-AO). **`commitWar` writes both, before anything is summoned** — a precedence fix alone would not have done, because `prepareSummon` reads the setting too and would have kept granting the wrong Ranks while the board reported the right ones (`module/engine/war-setup.mjs`).

**Semiramis's Hanging Gardens not counted as Home Base.** `HomeBaseBehavior.isSecondary` was declared for this clause and nothing ever created such a Region, so the clause did nothing. **Instead, check `unit.platformId` against platforms where `countsAsHomeBase` is true** — because the base moves, it cannot be a static Region, and standing on the platform is the membership test (`module/rules/environment.mjs:140`).

## Open questions

- **Resolved: there is nothing to survive, because the phase is derived rather than cached.**
  `phase(round, startedAtDay)` is a pure two-line function of the Round number and one boolean
  (`module/rules/environment.mjs:35-38`). Verified live across Rounds 1-5: it alternates
  day/night/day/night from a day start and the mirror from a night start, and repeated calls agree.
  A reconnecting client recomputes it from the Round it already has, so no state crosses the wire and
  none can be lost. (The match also stores a `phase` field; the derivation is what makes it
  reconstructible if that field is ever absent.)

- **What happens to Home Base E1 and E2 when a unit moves in?** A unit that enters its base at the start of a round should it immediately reset `consecutiveRounds` to 1, or accumulate? The tracking is `unit.homeBase.consecutiveRounds`, but the reset logic is unwritten.

- **Confirmed: the two distances are real and different.** `grailContest` filters twice --
  `inArea` at `chebyshev(u.panel, state.position) <= GRAIL_AREA` and `adjacent` at `<= 1`
  (`module/rules/environment.mjs:363-364`) -- and `GRAIL_AREA` is the constant `2`
  (`module/rules/environment.mjs:272`). So a claimant must be *next to* the Grail at Chebyshev 1
  while a blocker need only be *within the Grail Area* at Chebyshev 2, exactly as the two clauses
  read. They are not the same test and the code does not treat them as one.

**Scotland and Fairy Britain** (#359 ruling 3). Summer Habetrot's *"Fairy Country: Britain; Scotland"* is two
Regions: Scotland borders England, and Fairy Britain, a Britain apart from England, borders nothing, as the Moon.
