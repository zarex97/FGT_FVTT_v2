# 25 — Turn order, the scheduler and round boundaries

## What it is

The scheduler runs the game's clock. A **match** is a sequence of **Rounds**, each comprising a fixed number of **Turns** (the ◈, a War Rule each War holds: `warRule("turnsPerRound")`, `module/engine/war.mjs`). On each turn boundary, the active unit's temporary effects end or tick forward, handlers listening to `turnEnd` or `roundEnd` fire to charge abilities and resolve standing rules, and the **next faction** in turn order is elected.

Turn order is **rolled per Round**, not once at setup (`module/documents/combat.mjs:126-128`). Ties are re-rolled among the tied factions only, for the contested positions only. The GM always takes the last slot and does not roll. A faction may **delay** its own turn to reorder itself within the pending queue without losing its turn entirely (`module/engine/turn-order.mjs:63-81`).

**Writing the order is not applying it.** `system.turnOrder` is the stored order and `combat.turns` is the order actually played; Foundry derives the second from the first in `setupTurns`, which it calls for `round`, `turn` and `combatants` changes and **not** for a change to `system`. `FGTCombat#_onUpdate` re-derives the turns when `system.turnOrder` changes **and** `turn` is 0 — every client, top of the Round. Until 2026-09-18 nothing re-derived them at all and each Round was played in the order rolled for the Round before it (§46.4-BB). The `turn === 0` condition is load-bearing: `turn` is an index, so re-sorting mid-Round moves whoever sits at it and hands the turn to another faction with no turn-change event. Mid-Round it re-derives only an order that leaves the acting combatant at its index (`#keepsActing`).

**A Delay is spent once it has moved its faction** (ruled 2026-10-19, #82). It moves relative to the order as it stands when declared, never again, and never past the GM. A faction that has taken its Turn, or is taking it, moves next Round: its Delay waits in `system.delays`, and `rollTurnOrder` applies it to the opening order it has just rolled, then removes it key by key (an update merges an object, so writing `{}` removed nothing). A faction still to come moves at once through `turn-order.mjs#applyDelay`, behind the acting one, so the played order can be re-derived without moving whoever holds the Turn; nothing is stored. `markTurnTaken` records who has acted and leaves the order as played: recomputing it from `baseOrder` and the stored delays at every boundary is what compounded `Delay+1` into `Delay+N`. The HUD's control is the acting faction's, so a player's Delay applies to next Round. Until this, a Delay moved nobody: it was stored, carried and never read. Pressed live: Red and then Blue declared `Delay+1` on their own Turn, rolled first next Round and opened second.

Two **boundary scales** — turn and round — fire different sequences and must not double-run. Both wake every client at the same moment. Only the **active GM client** runs the sequences, decided by a per-boundary **election** that uses random tokens and a settle delay to avoid a write race (`module/rules/schedule-claim.mjs:15-69`, `module/engine/scheduler-hooks.mjs:395-413`).

## Where it lives

| File | Role |
|---|---|
| `module/engine/scheduler.mjs` | Four boundary sequences (endTurn, beginTurn, endRound, beginRound) and event firing |
| `module/engine/scheduler-hooks.mjs` | Binding sequences to Foundry hooks; election and settler |
| `module/engine/turn-order.mjs` | Turn order resolution, tie-breaking, and Delay reordering |
| `module/documents/combat.mjs` | `FGTCombat`; turn ownership and per-Round re-roll |
| `module/engine/turn-opening.mjs` | Opens the Turn: fills its pools and takes off the mark that holds every press |
| `module/rules/schedule-claim.mjs` | Boundary naming and election token management |
| `module/apps/combat/tracker.mjs` | The UI — a match is a list of factions, not tokens |

## How it works

### Turn and round boundaries

When Foundry's combat advances to the next turn, it fires `combatTurnChange` after the turn has already advanced (`module/engine/scheduler-hooks.mjs:40-42`). The hook runs two sequences back-to-back: **end the turn we just left**, then **begin the one we just entered**. The boundary is named with both `round` and `turn` numbers so it cannot repeat on a later boundary (`module/rules/schedule-claim.mjs:35-38`).

**A Turn opens before it is played.** The board names the new Turn a second or more before its boundary is done, and at a Round's end the old order's first side holds it until the new order is rolled. So the update that moves the Turn also marks the War (`flags.fgt.turnOpening`, `FGTCombat#_preUpdate`, for the same updates that fire `combatTurnChange`), and `engine/turn-opening.mjs#openTurn` fills the pools and takes the mark off. While it stands, `budget.affordable` refuses every action that spends the acting side's pool (*"the Turn is still opening"*), End Turn waits, the Turn line says the next Turn is opening, and nobody is told the Turn is theirs. An answer to an Attack out of one's own Turn is not held. A boundary that throws still opens the Turn, and a mark left by a GM who went away is taken off when a GM loads (`Scheduler.attach`). Found live on 2026-12-25: Red moved a Unit in a Turn that became Blue's.

**The boundaries act on the living.** `beginTurn`, `endTurn`, `beginRound` and `endRound` drop defeated Units before anything runs, and `checkRemovals` skips one: a defeat never removes the token, and a Free Servant whose Sustainability ran out was re-defeated, logged as disappearing and still regenerating Construction at every boundary after (§46.4-CN).

**A body leaves the board one tick after it fell** (ruled 2026-10-02, #65, ruling 25). `io.defeat` stamps `system.defeatedAt`, the tick of the first defeat, and the projection carries it. `endTurn`'s last step, `clearBodies`, reads the whole board rather than the living and emits `clearBody` for each defeated Unit whose `defeatedAt` is before the ending Turn's tick. A Unit defeated on tick T is still there when Turn T ends and goes when Turn T+1 does. The token is deleted and the actor kept, so the log, the records and a rewind still find it. Servants, Masters, summons and Civilians alike; Platforms and Structures keep their own ends. A body with no recorded tick fell before the field existed and goes at the next Turn's end. Until it goes, `canPassThrough` lets other Units through it and `canStopOn` still refuses it as a destination.

**Which turn ended is copied before the first `await`.** Foundry hands the hook its own `combat.previous`, and `Combat#_onUpdate` refills that object with the current state on every later update. `claimBoundary` writes to the Combat, so a `prior` read after it named the incoming combatant: from 2026-09-16 every turn-end step -- `turnEnd` handlers, channels, `markTurnTaken` -- ran for the faction about to act, and the corrupted `takenThisRound` re-sorted the order under the turn index, so a reloaded client saw the other faction's Turn (§46.4-BV).

Round boundaries are announced on `combatRound`, only on forward changes — rewinding is a GM correction. Foundry fires that hook from `nextRound` **before** it writes the new Round, and does not await it; `combatTurnChange` follows once the write has landed. So `onRoundChange` runs nothing: it records which Round ended and which began, read from the hook's `updateData` and never from `combat.round` (the old Round now, the new one after any `await`), and `onTurnChange` runs the whole boundary in the order Foundry's own lifecycle names: **end the Turn, end the Round, roll the new order, begin the Round, begin the first Turn**. The Round-end steps (`endRound`, the Round upkeep sweep, the Grail, the field windows) run with the Round that ended and the tick that closed it; `beginRound` runs after `rollTurnOrder` with the new Round; and the first Turn begins for `combat.combatant` **after** the roll, because `FGTCombat#_onUpdate` re-sorts `turns` at the top of the Round (§46.4-BB) and the faction the hook's `current` named may no longer hold it. The Round is claimed (`claimBoundary(combat, "round")`) only by the connection that won the Turn. Until 2026-10-01 the two hooks ran independently and raced: the log read `roundEnd 15` / `roundStart 16` when the Combat went 14 → 15, and the first Turn's budget reset and `turnStart` ran for the old order's first faction while another held the Turn (#173). `test/unit/round-boundary.test.mjs` drives both hooks, in Foundry's order, against a fake Combat whose re-roll flips the order. Each half names its **Moment** (`domain/moment.mjs`, Ch. 04): the end half's board and writes are at the Moment that ended — `boardFor` projects every Unit at it, and `run(intents, source, ended)` files the log entries under it, since Round 9's end had been logged as Round 10 — and the start half's at the new one. `test/unit/round-end-boundary.test.mjs` plays a real Round boundary in the test world, through the system's own listeners: a Master who fought in its Home Base in Round 9 is not healed at its end (#199, failing against the pre-fix Board), and the end is logged under Round 9.

### The end-of-turn sequence

`endTurn` runs ten steps (`module/engine/scheduler.mjs:56-141`):

1. Fire `turnEnd` for units of the active faction.
2. Fire `actedTurnEnd` for units that **acted** this turn (of any faction).
3. Fire `involvedTurnEnd` for units in a Combat Phase this turn (attacked or defending).
4. Fire `anyTurnEnd` for every unit in the match.
5. Advance cooldowns at each ability's own rate.
6. Tick periodic effects that trigger on `turnEnd` and `actedTurnEnd`. A periodic that states `every` ticks only when that span has passed since the Turn it
   landed, the landing Turn first: Curse's *"every ⅓◈"* is every Turn at three a Round and every second Turn at eight
   (`rules/periodic.mjs#periodicDue`, ruled 2026-10-28).
7. Expire effects ending this turn.
8. Run terrain's own boundary clauses.
9. Charge multi-Servant tax (25 Health per Master with multiple Servants acted).
10. Check effect sustainability and resolve removals.
11. Clear the bodies: `clearBodies` takes every defeated Unit whose defeat landed on an earlier tick off the board (`clearBody`, which deletes the token and keeps the actor).

**A boundary's heals are scaled before they are counted** (#348): `scheduler-hooks.mjs` passes the Turn's and the
Round's batches through `applier.mjs#resolveHealing` (idempotent, `healingScaled`) before the report reads them, so a
Regen under Heal Up says the 75 it writes, not the 50 it was authored at.

Effect expiry runs **after** the periodic ticks, and an effect ending this Turn does **not** tick in it: `tickPeriodics` skips an instance whose `expiryReached` this Tick, so its last tick is the Turn before (see Open questions; found porting to Godot, 2026-11-16). The `acted` state tracks which units took an action in the current phase — it is not turn-wide (`module/engine/scheduler.mjs:71-73`).

After those ten, and before `globalTurn` advances, the hook switches off every mode whose duration was *"this Turn"* (`engine/modes.mjs#turnEndModeIntents`, Ch. 24): Riding's Active is a mode, its `MovDelta` states `duration: "this turn"`, and a derived delta lasts as long as its source, `system.active` (#116).

**Scheduled strikes land after terrain expires** (#232). An ability with `schedule: {after, mark}` (Enki) pays and declares its use when activated, then stores a strike on the Combat (`fgt.scheduledStrikes`) with an absolute fire tick. At each boundary, after `expireTerrain`, `engine/schedule.mjs#runScheduledStrikes(tick)` cancels a strike whose owner is defeated and fires one whose `expiryReached` is met, through `resolveAttack` with `placement.scheduled`. Each strike is claimed in memory before the await. `ScheduleDelta` (Golden Rule) moves the fire tick and posts a line.

**A posthumous strike is a scheduled strike its owner's defeat records** (#326). An NP with `afterDefeat {delay, target:
killer, holdUnless}` (Chiron's Antares Snipe) is recorded by the applier's `defeat` case (`io.notePosthumous` →
`schedule.mjs#schedulePosthumous`) with `kind: "posthumous"`, the killer and the panel he fell on; no killer is a line
and no strike. `runScheduledStrikes` cancels it when its target is gone, not when its owner is (he is defeated by
definition), and holds it while `holdUnless` fails against the body's options (`war:phase:night`): a Day Round says so
once, and the first Turn of the next Night fires it. It fires through `resolveAttack` as Enki does, with `pathTargets:
[killer]` (Range ignored) and no price. Its owner's body stays on the board until it has (`clearBodies` reads
`ctx.heldBodies`).

### The begin-of-turn sequence

`beginTurn` logs the boundary once and fires `turnStart` for every unit in the match (Shock can roll on anyone's turn start, not just its owner's) (`module/engine/scheduler.mjs:149-167`). It also fires `turnStart` for terrain. What its handlers landed is said on a **Start of the Turn** card, as the Turn's end says its own (`postPeriodicReport`, `postTurnEndReport` with `FGT.TurnReport.StartTitle`): Ocean Stirring Lion's Roar reset Summer Habetrot's Noble Phantasm, buffed her and lengthened her Form at her Turn's start and told nobody (#359 ruling 36, found live).

It resets nothing, and neither does the turn boundary above it. The Turn Record expires by being **read**: advancing `system.globalTurn` is the whole reset ([Ch. 09](09-projection.md)). Two pieces of machinery used to pretend otherwise and both are gone. `clearTurnState` wrote a blank record to every actor of the incoming faction, once per turn, for no read-side effect — the schema said as much in its own comment — and it created a real hazard doing it: a board re-derived after the clear saw `acted: false` on every unit, which killed every `actedTurnEnd` field dispatch (`test/unit/field-acted-turn-end.test.mjs`). `beginTurn` then logged a `resetTurnState` entry per unit, naming an operation that reset nothing even before `clearTurnState` was deleted. **The `turnStart` entry is the boundary, and there is one of it.**

Between the two sequences, the global turn counter advances and the budget is reset for the incoming faction (`module/engine/scheduler-hooks.mjs:160-170`).

### The round-end sequence

`endRound` runs once per Round (`module/engine/scheduler.mjs:179-211`):

1. Tick periodics on `roundEnd` (Burn, Poison, Freeze, etc.). Every tick is the Effect definition's own
   `periodic`, read by `rules/periodic.mjs#periodicOf`: `amount` at stage 1, `scaling` for how it grows
   (`perStage` for Curse, `doubling` for Poison), `actedOnly`, `healConversion`. There is no table in the
   scheduler, and the validator refuses a key the reader does not know (#105).
2. Fire `roundEnd` event handlers.
3. Expire effects expiring on round end.
4. Apply Home Base regeneration and three-Round debuff cures.
5. Run terrain periodics on `roundEnd`.
6. Dismiss summons whose stay has ended.

The **begin-of-round sequence** increments Poison's **stage** (`module/engine/scheduler.mjs:230-235`), applying it fresh rather than at cast time, so a round it lands does not double-count.

### The claim mechanism

When a boundary fires, the active GM client claims it by writing a random token to `combat.system.scheduleClaim` under a key (e.g. `r3t7` for round 3, turn 7) (`module/rules/schedule-claim.mjs:35-38`). Both scales — turn and round — maintain separate tokens (`turnToken` and `roundToken`), so a round change (which is always also a turn change) does not block the round sequence (`module/rules/schedule-claim.mjs:77-79`). The client waits 120ms, then reads back to see if its token is still there. If it is, it won the race and runs the sequence. If not, another connection won it (`module/engine/scheduler-hooks.mjs:407-412`).

A boundary is named by **Foundry's own counters** (`round` and `turn`), not by `system.globalTurn`. If something threw between the claim and the counter advance, the claim was already written and the counter still pointed at the old boundary; every later client would read the same tick, find it already claimed, and freeze the scheduler for the life of the world (`module/rules/schedule-claim.mjs:19-29`).

**A radius reaches Units, not bodies** (#247). `targetsOf`'s `nearby` filtered by distance and relation; a defeated Unit's body stands one Turn (`clearBodies`), so the Nameless Forest rolled on Heracles' at a Round's end. Defeated Units are left out. **A boundary hands its handlers the match's history** (`historyOf(combat)`, Ch. 42), as the defeat context in `attack.mjs` does.

### A platform's life at the Turn's end (#351)

After the field upkeep, `runUpkeep` and then `engine/platforms.mjs#runLifespans` run at every Turn's end, both
handed the board from before `endTurn` cleared the Turn records (`ended`): the CPA's toll asks whether it Acted, and
`endsWhenOwnerUses` asks what its owner used. `runLifespans` ends a platform whose owner or owner's Master fell,
one its owner's use ends, and one whose life ran out unless its owner pays to extend it (Ch. 27).

### Ending a Turn takes every player who is there

A press of End Turn is a word, kept on the War (`flags.fgt.endTurn`) by its GM's client. The Turn ends on the last word
of the Faction's **connected** players (`engine/end-turn.mjs`). One who leaves is waited for ten seconds, a page's
reload, and then no longer; when that ends the Turn a card says so (*"Eva left, and everybody else had ended the Turn."*). `FGTCombat#nextTurn` is overridden, so every call from a player's client asks the GM's
(`endTurn` operation), and the panel says who has ended the Turn and who is waited for. The GM's own press ends it.

With no GM client the Turn does **not** end, and the press says it waits for the GM Window: the boundary runs there, and
a Turn a player's browser passed alone lost its expiries and its upkeep.

### The GM's slot plays itself under `clock`

`engine/gm-slot.mjs#playGmSlot` runs last in the slot's boundary. Each Unit the GM controls (`rules/control.mjs#gmControlled`: a form he
took, and its summons) makes its Normal Attack through `resolveAttack`, its defenders asked as by any other, one Unit after the other. It uses
no Skill. The form takes the nearest Unit of any side, as its sheet orders. Its Horrors are under no such order, so
theirs is the nearest an Attack may name: never their own side, never a concealed Unit, and with nobody in Range they do
nothing. An Attack the gates refuse is a card. When no Process posted since it began is open the slot ends (one an earlier Turn left waiting does not hold it); with nobody to swing it ends at
once. Whether a Unit is in reach is the Range an Attack is refused by (corners clipped from Range 3), footprint to footprint, and of Units as near as each other one in Range comes first. The target is the board's own `nearest` compulsion, whose tie is drawn once, so the opening card, the swing and
the target gate name the same Unit. A slot a reload cut is gone on with. Under `ask` the GM plays it by hand.

## Invariants & edge cases

**NP Regen does not tick on the Turn it expires** (#193 reading 7). `npRegenOf` skips an `npCooldownRegen` instance whose expiry is the Turn ending, as `tickPeriodics` does for every `periodic:` effect, so 1◈ takes 1◈ off.

**An effect in its last Turn still acts inside it** (#195). `fireEvent` skips an instance on its expiry tick only for boundary events (`isBoundaryEvent`: `turnStart`, `turnEnd`, `roundStart`, `roundEnd` and their kin). Crit DmUp (Martial) expiring this Turn still spends its use on this Turn's crit; it skipped the in-Turn handler before.

**`self:ownTurn` and `anyTurnEnd`** (#195). `fireEvent` adds `self:ownTurn` to a handler's options when the bearer's side holds the Turn. Tenmōkaikai's upkeep is one `anyTurnEnd` handler gated `or: [self:ownTurn, self:selfOrSummonsActed]`: her own Turn always charges, any other Turn charges when she or a copy Acted, and a Turn End charges once. It sat on `turnEnd`, which fires only on her side's Turn, gated on her Acting. A handler's `at: turnEnd` actions (`runDeferred`) reach the Turn-end card too.

1. **Only the active GM client runs sequences.** Two browser tabs on one Gamemaster are two **connections**, and both pass `game.users.activeGM?.isSelf` until the token settler runs (`module/engine/scheduler-hooks.mjs:358-360`, `module/engine/scheduler-hooks.mjs:370`).

2. **Turn order is a faction list, not a token list.** A Combatant is a faction; adding tokens to the tracker does nothing useful (`module/documents/combat.mjs:26-30`). The match must be populated through `addFaction` or `syncFactions` (`module/documents/combat.mjs:34-91`).

3. **An expiring effect does not act at the boundary of its last Turn.** `fireEvent` skips a boundary handler whose `expiryReached` this Tick, and `tickPeriodics` a periodic; inside that Turn its in-Turn handlers still act (#195).

4. **Delay is applied in declaration order.** If two factions each delay by 1 past each other, they end up back where they started (what happens at the table), not in turn order (`module/engine/turn-order.mjs:97-101`).

5. **A stored Delay is a next-Round one.** Only a faction that has acted, or is acting, stores a Delay; `rollTurnOrder` reads them through `carryDelaysForward` and clears them.

## Traps and anti-patterns

**Sending a new total where the reader expects an increment.** `beginRound` escalates every Poison by re-applying it, and it sent the new stage total as `stage`. Since `df165c3` the applier reads `stages ?? stage` as the stages *arriving* — right for a transfer, which carries its depth — so a stage-4 Poison landed at 9, and every Round ran N → 2N + 1 (#108). Each half had a test pinning its own reading of the one field. It sends `stages: 1` now, with no chance to roll, since an escalation is not an infliction. `test/unit/poison-escalation.test.mjs` runs the scheduler's intent through the real applier, which is the only test that could have seen it.


**The round scheduler never ran because both scales shared one election token.** The turn change fires `claimBoundary` for the turn scale; a round change fires it for the round scale. Both wake on the same boundary — and with one shared `token` field, the turn's write landed last, the round's token comparison found a stranger's, and the round sequence read that it had lost. Poison, Burn, Freeze and Scald all tick only on `roundEnd` as their native trigger, so the entire round-end pass never ran (`module/rules/schedule-claim.mjs:51-60`). **Each scale now reads its own token field** (`tokenField(kind)` at `module/rules/schedule-claim.mjs:77-79`), and both proceed. `Scheduler.attach` in `module/engine/scheduler-hooks.mjs:32-37` writes both `turnToken` and `roundToken` on each boundary.

## Open questions

- **Resolved, and the chapter had it backwards: an effect ending at tick T does *not* fire on T.**
  The handler pass skips any handler whose `expiry <= ctx.tick`
  (`module/engine/scheduler.mjs:263-264`), and the comment above it states the rule and its source:
  *"an effect does not act on the Turn it ends. Enforced for `periodic:` effects since the periodic
  pass was written, and nowhere for the handlers an effect contributes -- Regen's three intervals are
  handlers, not a periodic, so it would have healed once more on its way out."* The removal sweep
  uses the mirror comparison, `expiry > ctx.tick` to skip
  (`module/engine/scheduler.mjs:1893`), so an instance whose expiry equals the current tick neither
  acts nor survives. The two halves agree, and equality means expired.
- **Turn ownership on the GM slot.** The GM combatant returns `null` for faction id (`factionOfCombatant` at `module/engine/turn-order.mjs:58`), so the budget resets to an empty set and nothing happens on its turn. Is the GM slot intended to be playable, or is it purely ceremonial?

**The boundary cards say heals** (#234, §46.4-ON). `turn-report.mjs#turnEndCard` reads `heal` intents beside Health
deltas, as what each gave: the Health before the batch is read first (`healthBefore`), so Arjuna's Regen at 1089 of
1250 reads *"Archer regains 161 Health (Regen)"*, and a heal at full reads nothing. A Round's end posts its heals on an
"End of the Round" card. Units are named by `publicIdentityOf`, a heal's source by its effect's name.

**The GM's slot opens with what a GM-driven form owes** (it, not its Horrors) (#323 reading 12d): `form-range.mjs#announceGmTurn` names the
nearest Unit it must Attack, or says none is in reach. The engine swings for it under `clock` only. **A form's Range grows at a
Round's end** with no Unit within it (`growFormRanges`, a card line), and its next Attack resets it (`resetFormRange`).
*"For 1 full Round"* is every Turn of it: each Turn's end with a Unit in reach marks the Round (`noteFormReach`,
`system.formRangeSeen`), and a marked Round grows nothing, however empty its last moment. **The GM's slot begins with
the GM side's pool full**: a GM-driven form spends from `GM_SIDE`'s, which the incoming faction's reset never reached.
