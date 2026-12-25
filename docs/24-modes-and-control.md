# 24 — Modes, stances, compulsion and control

## What it is

Four mechanisms—modes, stances, compulsion, and control—all share one shape: something other than the owner deciding what a unit does. A **mode** is an ability that is switched rather than used, toggled on and off with rules about *when* it may toggle. A **stance** is a per-action declaration, free but constrained to certain moments. A **compulsion** forces a unit to attack a particular target (or forces a mode on). **Control** is who acts with a unit on the board—Charm transfers control without changing faction or Foundry ownership.

These four are grouped because they all answer the question "who decides what this unit does right now?" They do not share code, but they share intent: they describe constraints and transfers rather than choices.

## Where it lives

| File | Role |
|---|---|
| `module/rules/modes.mjs` | Can a mode toggle? Refuses by cannotDeactivate, toggleLock, compulsion, or ForceMode; whether switching on pays an entry price (`pricedOnEntry`) and which modes end with the Turn (`endsWithTurn`, `modesEndedByTurn`) |
| `module/engine/modes.mjs` | Reconcile forced modes—switch on every mode a compulsion forces; the Turn-end switch-off (`turnEndModeIntents`) |
| `module/rules/stance.mjs` | A stance's current state, constraints, and forced defaults |
| `module/rules/compulsion.mjs` | Compute every unit's forced targets and Decoy pull |
| `module/rules/control.mjs` | Who controls a unit (resolve Charm chains) and who acts on whose Turn |
| `module/engine/faction-ownership.mjs` | Keep Foundry actor ownership in sync with faction assignments |

## How it works

### Modes and their refusals

A mode toggles on and off. `canToggleMode` (`module/rules/modes.mjs:59-146`) first asks **whose Turn** it is: every mode in the corpus is *"(Active) Used during your Turn"*, so with `ownTurn: false` it refuses (`notOwnTurn`), unless the switch is OFF and the mode's `deactivation.window` is `any`. That is Raikou's Tenmōkaikai, *"Raikou can deactivate this NP during her Turn and at the start or end of any Turn or Round"*, whose window was declared, stored and read by nobody until #101. Switched off during somebody else's Turn, the GM's slot included, it is not switched off there and then: `toggleMode` asks the GM to queue it (`queueModeEnd`), and the Mode goes off at that Turn's end (ruled 2026-10-02, #65, ruling 19; the queue is Ch. 28's). `deactivation.byOwner: false` refuses the owner's switch-off. The caller passes `ownTurn` only when a faction's Turn is running; out of a match, or on the GM's own slot, it asks nothing. The sheet and the action bar both switch a mode through `FGTActorSheet.toggleMode`: the bar used to write `system.active` bare and skipped every gate below. Then five refusals, in order:

1. **No clock.** If `clockRunning` is false and the mode carries a `toggleLock`, refuse. A lockout needs a tick to measure against (`module/rules/modes.mjs:72-74`).
2. **Suspended.** A Command Spell buys a deactivation span; only switching *on* while suspended bites (`module/rules/modes.mjs:86-89`).
3. **Never.** `cannotDeactivate` on the mode forbids switching off—Heracles cannot deactivate Mad Enhancement (`module/rules/modes.mjs:91-92`). It holds against every forced end too: the Master's-Health end, and Revised Mad Enhancement's clause 7, whose Skill Seal leaves Heracles's mode Active with a line (`engine/seal-ends.mjs#sealVerdicts`, #260 reading 3k, ruled 2026-10-21). A Command Spell's Suspend Skill is the one way out his sheet prints.
4. **Held on.** Two sources hold a mode on: `compelledOn` (a compulsion targeting this skill) and `forcedOn` (a `ForceMode` rule whose condition is true) (`module/rules/modes.mjs:97-101`).
5. **Negated.** A mode whose `negatedBy` names an effect on its bearer refuses `negated`, *"{name} is negated and cannot be switched"* (#206): Uncrowned Arms Mastership under Skill Seal lost its crit modifiers and still switched, because only the rules collection and the window offer read `negatedBy`.

The last two are positional: they re-answer every time they are asked, not frozen into the snapshot.

**An entry price, and a Turn's end.** Two rules belong to a mode that states a duration and a cooldown, which only Riding's Active does (*"Increases MOV by 6 panels for this Turn. Cooldown: 3◈ Turns"*, #116). Riding has `activeRules` and no phases, so it classifies as a mode, and the toggle used to be a bare flag flip: nothing started the 3◈ clock, and the `MovDelta`'s `duration: "this turn"` was copied into `statDeltas` and stopped there (`rules/derived.mjs`: a delta's duration is its *source's* business, and the source is `system.active`).

1. **Cooldown on entry.** `pricedOnEntry(item)` is true for a mode with phases or with a cooldown that has no `countFrom`; the sheet's toggle (and so the action bar's) then runs `useSkill`, which gates the cooldown, bills the move pool, starts the clock **and writes the switch** with the price (`I.setMode`, one writer); the sheet writes `system.active` itself only for an unpriced switch or a switch off. Before #336 the sheet wrote it after the relay, so a `useSkill` request for Riding's Active from anywhere else announced "Switched on", started its clock and switched nothing (found live). A clock counted *from deactivation* is not an entry price, and switching off never is. `useSkill`'s card says "Switched on." for a mode with nothing to list.
2. **"This Turn" ends with the Turn.** `endsWithTurn(item)` reads `duration: "this turn"` off the mode's `activeRules`. At every Turn's end, before `globalTurn` advances, `scheduler-hooks.mjs` asks `engine/modes.mjs#turnEndModeIntents`, which emits `setMode(…, false)` for each active mode that ends with the Turn and whose `toggledAt` is this Turn or an earlier one (`rules/modes.mjs#modesEndedByTurn`). It is a forced switch-off, so it is not held off by `toggleLock`, and it does not touch the cooldown.

3. **Ends after a count.** `endsAfter: {event, when, count}` (#288, #319): Saitou's Chikai no Haori *"forcefully ended after he performs a successful seventh Attack"* is `{event: attackLanded, count: 7}`, Shinpachi's five Crits add `when: [attack:crit]`. `rules/modes.mjs#tallyHandler` makes an `OnEvent` handler that the collection adds to the Mode's **active** rules, so a Mode that is off hears nothing. Each event it hears is `scheduler.mjs` `TallyMode`: an intent `tallyMode` that `io.tallyMode` writes as `system.tally + 1`, and at the count a `setMode(…, false, "tally")`. `io.setMode` resets the Tally to 0 whenever the Mode goes on, since the count is *"for the duration of that activation"*. The applier says each step ("Chikai no Haori 4/7") and the end ("ends: 7 reached"); the bar slot and the sheet's toggle show the Tally while the Mode is on. The Tally is also a Count (`{of: tally}`, `rules/count.mjs`). The build refuses an `endsAfter` with no event or a count that is not a whole number of 1 or more.

**The Normal Mad Enhancement** (#419, reproduced live: the Master kept 300/300). Its drain is `amount: 15` at
`actedTurnEnd`, with no floor (ruled 2026-11-16: the sheet prints none, as Asterios's and Castor's do not). The
forced end is asked after the drain and at every other Turn's end (`anyTurnEnd`), gated `lte: 15` and `gte: 1`: a
Master the drain fells is not "left with 15 Health", and its death locks the Mode on (the lock wins). The Turn's end
shares one pending-Health tally across its handlers (`scheduler.mjs#endTurn`, `boundaryPending`), so the second gate
reads what the drain left. `activeSustainability: "1◈"` is the bearer's Sustainability while the Mode is on (the
snapshot), and `onMasterDefeated` charges no Advanced clause 5 for a Mode that states it. The build refuses a
`StatDelta` action with no figure (`percent`, `amount`, `delta` or `table`): the drain was authored `value: 15`.

### Forced modes and compulsions

When a compulsion's condition becomes true or a `ForceMode` rule's condition triggers, the modes they name must switch on. `reconcileForcedModes` (`module/engine/modes.mjs:60-107`) watches for these moments and writes the intents. Both sources are checked: `forcedModes` filters the unit's items for ones held by either a compulsion *or* a ForceMode rule (`module/rules/modes.mjs:212-230`). A third source is a mode that never comes off (`cannotDeactivate`) that a Command Spell's Suspend Skill switched off: once its span has passed, `rules/modes.mjs#lapsedConstantModes` re-arms it, with a card. Heracles's *"Constantly Active … it will reactivate"*; without it his Mad Enhancement stayed off for good (#256 reading 2, §46.4-RY).

The write bypasses `canToggleMode`—the sheet says *"immediately activated regardless of Cooldown or any other factors"* (`module/engine/modes.mjs:91-94`). The reverse is absent: when the condition lifts, nothing switches the mode off, freeing the player rather than moving their hand.

**Mad Enhancement's forced deactivation wins** (ruled 2026-10-06, #190 readings 11 to 13). *"When its Master's Health is 30 or less, ME is forcibly deactivated"* holds at any moment, not only at the end of a Turn it Acts: `reconcileForcedModes` switches an active mode off the moment `rules/modes.mjs#forcedOffNow` holds -- read off the mode's own authored `SetMode` (`active: false`, `whenValue`), so the table and Castor's partner factor are the Turn-end check's -- and posts *"Mad Enhancement forcibly deactivated on …"*. It runs on a `board` invalidation too, which a Master's Health changing raises. While it holds, neither Hatred nor a `ForceMode` switches the mode on (`forcedModes` asks it). The floor *"while the Skill does not meet the condition to be deactivated"* holds while the mode is held on **or** inside its 2◈ lockout: the projection stamps `locked` on a mode within `toggleLock` of `toggledAt`, and `rules/options.mjs` emits `self:modeLocked:<slug>`; Penthesilea's and Raikou's `drainFloorWhen` take either.

### Stances: declarations and constraints

A **stance** is not a mode. It has no duration, cooldown, or toggle lock, and a compulsion cannot force one on. What it has instead is a set of windows—moments at which switching is allowed—and a default it is forced into when it is not the unit's own Turn (`module/rules/stance.mjs:1-28`).

Achilles is the only bearer. `mayChangeStance` (`module/rules/stance.mjs:73-99`) allows changes only at the `declare` window (when Achilles acts) on his own Turn, or at transition windows named in `spec.transitions` (e.g., `combatPhaseStart`). `forcedStanceFor` (`module/rules/stance.mjs:116-121`) returns the stance Achilles must be dragged into outside his Turn—Dismounted always—or `null` if he is already there.

The window constraint is advisory; the sheet prevents Dismounting mid-Combat while Mounted unless that transition is declared.

### Compulsions and decoys

A compulsion forces a unit to attack a particular target. One that `pursues` (Hatred of Achilles) keeps only the **nearest** target, every one at that distance when two tie (ruled 2026-10-06, #190 reading 2), and its targets are Greek Male **Servants** only (reading 1). `spareAlliesInGrandOrder` drops an allied target when `board.grandOrder` is set, the Grand Order setting carried onto the board. `annotateCompulsions` (`module/rules/compulsion.mjs:30-55`) computes every unit's compulsions every time the board is projected, checking distance and predicate against every other unit. A compulsion is **positional**—it holds while somebody is nearby and lifts the moment they are not.

`compelledTargetsOf` (`module/rules/compulsion.mjs:134-138`) returns the targets a unit *must* attack, narrowing the targeting resolver's legal set.

**Karna's Fated Rivals binds otherwise** (ruled 2026-10-14, #206 reading 2). `within: range` is his Range as it is now, not a frozen number (`reachOf`). `attacksOnly` binds Attacks and leaves his Skills free; `restrictsOnly` says who he may Attack and never makes him Attack, so `unmetCompulsions` skips it; `areaMustInclude` lets an area Attack go when it catches Arjuna, every other Unit in it still hit. `compulsionNarrowing` returns the two lists the resolver reads, `narrow` and `include`. `suspendWhileBound` makes Suspend Skill name the Skill only while it binds (Ch. 33). Arjuna's side is Arjuna's own sheet: the passive binds Karna alone. Decoy (`module/rules/compulsion.mjs:104-122`) reverses the direction: a unit with a Decoy suppression pulls enemies toward it, constraining *their* movement (via `rules/movement.mjs`) and read by the overlay layer.

### Control and Charm

Charm transfers control without moving ownership or faction. `controllerOf` (`module/rules/control.mjs:71-82`) resolves a unit's controller, **following the chain**: if A charms B and B charms C, C answers to A's controller, not B's owner. A cycle is guarded; a charm whose source has left the board falls back to the **GM**, not to the victim's owner—a dead charmer's charm must not become a no-op.

`annotateControl` (`module/rules/control.mjs:154-160`) stamps every unit with who controls it and on whose Turn it acts. The same unit appears in the charmer's action budget but leaves its owner's, and its token keeps its original faction colour (`module/rules/control.mjs:99-107`).

**A charmed Unit changes sides for the Charm's duration** (ruled 2026-10-04, #180). *"The Unit is controlled by the inflicter's Faction for the duration"*: it is the charmer's **ally** and its own Faction's **enemy**, for every rule at once. `rules/relations.mjs#sideOf` answers the Unit's `actingFactionId` (the charm chain above) before its `faction`, and every relation reads it: `relationOf`, `guardsOf`, the field relations in `rules/bounded-fields.mjs`, movement's and identity's enemy checks, and the scheduler's radius clauses. So Contagion and Innocent World skip a Unit Pale Rider has charmed, a Kagome Spirit's chase lifts off it, Doomsday Come lets it out, it guards nobody, and its own side may attack it. Its own Turn is its charmer's for every trigger: `unitIdsOfTurn`, the scheduler's `turnEnd` handlers, periodic ticks and the stance drop read its side. Its own Master may still spend Command Spells on it: a contract is not a side. A GM may still move it on any Turn, as the movement gate exempts the GM everywhere. Test: `test/unit/charm-sides.test.mjs`.

### Faction ownership

Foundry's own permission system is not altered by faction assignment or Charm, so the charmer's client cannot write to a charmed unit (`module/rules/control.mjs:14-17`). Instead, all writes route through the GM proxy (Ch. 26).

Foundry **ownership** must be kept in sync with faction assignment for a player to open their own Servant's sheet or drag its token. `syncOne` (`module/engine/faction-ownership.mjs:78-100`) rewrites every non-GM user's entry in the actor's ownership map, revoking previous owners when a faction is reassigned—not a patch that only adds (`module/engine/faction-ownership.mjs:69-72`).

## Invariants & edge cases

1. **A mode with `cannotDeactivate` refuses switching off, not switching on.** `toggleLock` says "wait", `suspended` says "suspended", but `cannotDeactivate` says "never off" (`module/rules/modes.mjs:91-92`).

2. **Compulsions and ForceMode are both positional.** Both are re-answered every time, not frozen in the snapshot. A unit's snapshot carried no `forcedModeRules` field until this was fixed (`module/rules/modes.mjs:248-259`).

3. **A stance's default is enforced at the Turn boundary, not continuously.** Achilles reverts to Dismounted when it becomes an enemy's Turn, but nothing prevents a player toggling him Mounted during an enemy's Turn if they write directly to the sheet (`module/rules/stance.mjs:86-91`).

4. **Charm follows the chain, control falls back to GM, acting faction falls back to own faction.** Three different fallbacks for three different questions; the asymmetry is deliberate (`module/rules/control.mjs:71-135`).

5. **The owner's user id is projected by `annotateControl`, not written back.** The snapshot carries `unit.ownerUserId` because `controllerOf` reads it, and nothing projects it otherwise (`module/rules/control.mjs:147`).

6. **Faction ownership is a full rewrite, not a patch.** Reassigning a faction without revoking the old owner from Foundry leaves two players able to drive the same Servant (`module/engine/faction-ownership.mjs:69-72`).

## Traps and anti-patterns

**Gating a stance on a hand-built subject instead of the snapshot.** A timing window that checks a mode requirement hand-built its filter subject from loose fields—`{ items, effects, turnState, roundState }`—which lacked `stanceSpec`. `stanceOf` returned `null`, so stance-gated abilities (Achilles' Runner Comet, four of his others, Troias Tragōidia) were never offered at their one window. **Use the snapshot, which can answer every requirement question** (`module/engine/attack.mjs:5399` calls `windowSubject` from `module/rules/reactions.mjs:129`, verified live in commit f722b5c). Two further call sites kept the hand-built shape until an architecture review found them; see [Ch. 23](23-reactions.md), where the same literal turns out to have disabled the Round-scale exclusions entirely.

**Gating a mode toggle only at the use site, not at the toggle site.** Karna's Uncrowned Arms Mastership carries `oncePerRound`, so the sheet's toggle was rationed—on paper. `rules/costs.mjs` has always read the field, but the gate is on the *ability-use* path and this mode has no phases, so the sheet's toggle never called `useSkill`, never reached the gate, and toggled freely. **Gate mode toggles at the toggle site itself** (`module/rules/modes.mjs:123-132`) and **record every press as a use** (`module/apps/actor-sheet/sheet.mjs:198` calls `recordUse` on toggle, verified live in commit 400f100).

**Forced deactivation ignoring `cannotDeactivate`.** When Heracles' Master's Health hit its drain floor, his Mad Enhancement could be *forced* off—the health drain clause 1 has that power. But the code path that forced it off never read `cannotDeactivate`, so an ability his sheet says he can never use became pressable. **Refuse forced writes the same way voluntary ones are refused** (`module/engine/io.mjs:435`, comment at 417-434).

## Open questions

- **Must a projection carry `unit.ownerUserId` to support control?** The answer is yes, but it was never explicit. `controllerOf` reads it, and `annotateControl` must project every unit with its owner so Charm chains can be resolved. If an ownership-unaware snapshot tries to call `controllerOf`, the chain stops at the first hop. Worth an ADR on what the snapshot contract includes.

- **Do `compulsions` and `forcedModeRules` need to be separate?** Compulsions are positional checks with per-other-unit relations. ForceMode rules are condition-based and do not vary per target. Both hold modes on; functionally they are different enough that merging them gains nothing, but the conceptual line is worth stating.

- **Confirmed live: a three-link chain resolves to the root, and a cycle does not loop.** With A
  charming B and B charming C, `charmSource` reads `B -> A` and `C -> B`, and `actingFactionOf`
  returns **A's faction for all three** -- so C acts for whoever controls A, exactly as the rule
  says. A deliberate two-cycle (A charms B, B charms A) was also run: each unit falls back to its
  **own** faction rather than recursing, and nothing throws. The guard holds at both depths.

- **Confirmed by reading both sides.** `module/engine/modes.mjs` accumulates a `switched` list and
  reports what it turned on; `module/rules/stance.mjs` contains no `ChatMessage`, no notification and
  no announcement of any kind. So the asymmetry the chapter describes is real and deliberate: a mode
  that switches itself on is reported, and a forced stance is not. The reasoning stands -- an
  unexplained mode toggle reads as a bug, whereas a forced stance is the rule system doing visibly
  what the sheet says.

**A limit read at any moment says so** (#195). `forcedOffNow` reads a mode's `SetMode active:false whenValue` only when it carries `atAnyMoment: true`. Mad Enhancement's does (#190 reading 13). Tenmōkaikai's does not: *"if her Master has 25 or less and would lose it"* is a moment, answered by its upkeep handler, and read at any moment it ended the NP the instant the upkeep took her Master from 26 to 1.

**A mode's end starts its `countFrom: deactivation` cooldown** (#195). `scheduler-hooks.mjs#onModeEnded` sets it on the item update that switches any such mode off, beside dismissing its `leavesWithMode` summons. Only a field, a platform and Zero Sail's dimension had written it.

**A queued End can be taken back** (#195 reading 14). Pressed outside the owner's Turn, a `window: any` mode's End is queued for the boundary (#65); pressed again while queued, the sheet asks the GM for `cancelModeEnd` and the queue drops it.

**A Master at 0 is the defeat path's** (#209 §46.4-NH). The engine's sweep (`reconcileForcedModes`) asks
`forcedOffNow(..., { masterDefeatAnswers: true })` and does not force Mad Enhancement off for a Master whose Health reached
0: the killing blow's own drop met the limit first, so clause 5 (*"Sustainability −2◈ if its Master is defeated while
Active"*) never charged. The modes lock as they stand. A compulsion still reads the valve, so it never switches a mode on
over a Master at 0 (`forcedModes`). Ruled 2026-10-15 by the author: a Master felled in one blow leaves the mode on at the
defeat, and the −2◈ charges.

**A mode no hand switches on** (#260 reading 2). `cannotActivate` is `cannotDeactivate`'s mirror: Gilles de Rais
(Saber)'s Mad Enhancement starts off, `canToggleMode` refuses switching it on, and only Prelati's Encouragement's
`setMode` phase does it, on a die that grows with each use. With `cannotDeactivate` beside it, once on it stays on for
the War.

## A form the GM drives (Gilles (Caster)'s Gigantic Horror, #323)

A form with `controller: gm` hands its Unit to the GM: `rules/control.mjs#gmControlled` answers for it and for its
summons, `actingFactionOf` puts both on `GM_SIDE`, a side of its own and an enemy to every other, and `controllerOf`
answers the GM. Taking the form turns every player owner of it and its summons into an observer (`io.takeForm`), so its
player keeps sight of it and loses the controls. It acts in the GM's slot, whose faction is none, and is refused on a
player's Turn (`notOwnTurn`). Its Master's Command Spells are refused (`uncommandable`), and one he holds ends when he
transforms. Its Horrors' guard covers him only (`auras.mjs#inRecipientRoles`). Its Attacks are compelled at the nearest
Unit, any side (`compulsion.mjs#nearestUnits`).

Pressed live, five more doors closed (#323):

- **Attacks only.** The `nearest` compulsion is `attacksOnly` and `areaMustInclude`: his Evil Gaze, a Skill, aims where
  the GM turns it, and his 3×3 must hold the nearest Unit and hits every other Unit in it too.
- **Every Unit in the area.** A form's `normalAttack.relations` names whom its area hits; the Gigantic Horror's is
  `[enemy, ally, neutral]` (11g), so the nearest Unit may be his own Horror. A shaped Normal Attack without it hits
  enemies, as Kagome's does (`rules/ability-use.mjs#declaredTargetSpec`). The attacker is never in its own area
  (*"but himself"*), and the GM's slot names the panel without `chosenIds`, which would spare the rest.
- **One ownership rule.** The faction roster's sync (`engine/faction-ownership.mjs#syncOne`, run on every new actor)
  asks `gmControlled` too: a summon made after the change is Observer for the faction's players, never Owner.
- **The refusal named.** With every Command Spell held back by one reason, the Master's bar says it
  (`command-spells.mjs#whyNoCommand`): *"Command Spells have no effect on this Servant: it is no longer under its
  Master's control."*
- **The Attributes exactly.** A form's Attributes replace the set with nothing derived beside them
  (`snapshot.mjs#attributesOf`, the one reader the board and his passives' gates share): no Magus from his Class.

## A form that comes back, and a form that is an NP (Sieg, #345)

**Siegfried, for a while.** Dead Count Shapeshifter's usage 2 turns Sieg into Siegfried for 1◈ + ½◈ × d4 Turns. The
form names the Servant it is (`form.asServant: siegfried`), and the build compiles that Servant's statblock into the
form's `overrides` and embeds its seven abilities on Sieg marked `formOnly` (`tools/lib/content.mjs#withFormKits`).
`rules/form.mjs#keptByForm` holds a `formOnly` ability back until its form is taken, and `formSheet` answers who he
is meanwhile (Class, True Name, Region, Alignment, Parameters with his granted steps, Base Health) for both
projections. His own abilities the form drops keep their clocks unticked (`scheduler.mjs#advanceCooldowns` walks the
kept), so they come back as he left them; Galvanism, which the form keeps, still draws from them
(`unit.formDropped`).

`engine/transform.mjs#transformUnit` reads `form.lasts`: the die and X go on the card, Health enters at the form's
Base Health, Agility and Luck are rolled by the form's Parameters through `servantSetupPlan`, the form's own clocks
start at 0, and `system.formReturn` stores the pools he returns to. At the end of the Xth Turn,
`scheduler-hooks.mjs` calls `returnForms`: `leaveForm` restores the pools, raises a current by any rise of its
maximum while he was away (Bridal Chest's growth), takes the `returns.toll` (100 Health, never below 1), and starts
the defining ability's clock (`countFrom: formEnd`: its `max` plus the Turns he was gone). Felled as Siegfried he is
defeated, and nothing returns.

**Fafnir is a Mode.** Akafiloga Argrise's usage 2 is Sieg with effects applied (ruling 6): an Activation NP Mode, as
Tenmōkaikai is, with `noMasterCost` and Tenmōkaikai's upkeep (40 if he Acted, 20 if not, the test before the drain).
Its current Health is paid once, after the switch (`afterCosts`, `statChange percentOfCurrent: 300`); the rest are
active rules. He is 3×3 by `SizeStep`, grown and shrunk about his centre (`footprint.grows: centre`,
`engine/token-footprint.mjs#centredOrigin`), the corner Kingprotea's owner picks only at a board edge. His usage 1,
taken as Fafnir, queues the Mode's end for the Turn's end (`setMode` with `atTurnEnd`, the queue an off-Turn End
waits in) and charges a second NP price (`additionalCosts` with a `predicate`). The caster pass at declaration
writes that queue; the attack path's own `setMode` writer skips an `atTurnEnd` phase, or it switched Fafnir off at
once and that Turn's upkeep never charged (found live). His Skills' refusals name the Skill (`costs.mjs`, the
`abilityLocked` detail). Switched off by his own press, the token follows: the footprint sync hears an item's
`active` switch as well as actor and effect writes (`engine/token-footprint.mjs`). A form's own abilities are not on
the bar or the sheet until it is taken (`rules/form.mjs#heldNow`); his own, dropped, stay greyed with their reason.
X is summed in ◈ and turned into Turns once (`transform.mjs#lastingTurns`: 5, 6, 8, 9 at three Turns a Round).
His sheet reads the form too: the header's Alignment and Region, the Details tab's Classes and Region, and the
contract button a Caster gets (`apps/actor-sheet/context.mjs`, `formSheet`); the seat in the header stays Caster.
