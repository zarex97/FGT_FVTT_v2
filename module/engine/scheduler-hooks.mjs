/**
 * @file Binding the scheduler sequences to Foundry's combat lifecycle.
 * @see docs/25-turn-order-and-scheduler.md
 *
 * Layer 3. The sequences themselves are pure and live in `scheduler.mjs`; this
 * is the only thing that decides *when* they run.
 *
 * Everything here executes on the **active GM client only**. If every client ran
 * the sequence, every effect would tick once per connected player — the classic
 * multiplayer scheduler bug, and the reason the election is checked before any
 * work rather than before the write.
 */

import { moment } from "../domain/moment.mjs";
import * as scheduler from "./scheduler.mjs";
import { applyIntents, poolsBefore, poolLinesAfter, resolveHealing } from "./applier.mjs";
import { worldIO } from "./io.mjs";
import { currentBoard } from "./board.mjs";
import { factionOfCombatant } from "./turn-order.mjs";
import { sideOf } from "../rules/relations.mjs";
import { fieldEventsIn, postFieldReports, postPeriodicReport } from "./field-report.mjs";
import { postTurnEndReport, clocksBefore, remainingOnActor, healthBefore, healthOnActor, endingsBefore, endingLines } from "./turn-report.mjs";
import { GM_SIDE } from "../rules/control.mjs";
import {
  grailContest, grailHeldBy, checkVictory, grailPanelCandidates,
} from "../rules/environment.mjs";
import { EffectRegistry } from "../rules/registry.mjs";
import * as fields from "./fields.mjs";
import { expireTerrain } from "./terrain.mjs";
import { recordTurn, historyOf, setHistory } from "./state-history.mjs";
import { boundaryKey, alreadyClaimed, tokenField } from "../rules/schedule-claim.mjs";
import { payQueuedEnds } from "./queued-ends.mjs";
import { parseTick, resolveTicks } from "../domain/tick.mjs";
import { whenEngineReady } from "./engine-ready.mjs";
import { currentWar, warRule, isWarGM, warOfUnit, isTurnOpening } from "./war.mjs";
import { openTurn } from "./turn-opening.mjs";

/** The `Hooks` the boundaries are bound on: once each, and a fresh test world binds its own. */
const boundariesOn = new WeakSet();

export const Scheduler = {
  /**
   * The Turn and Round boundaries. Bound at the very start of `ready`, before
   * the world migrates, and waiting for the engine (`engine-ready.mjs`): a Turn
   * changed during the migration ran no boundary at all (#230, §46.4-JY).
   */
  attachBoundaries() {
    if (boundariesOn.has(Hooks)) return;
    boundariesOn.add(Hooks);
    Hooks.on("combatTurnChange", onTurnChange);
    Hooks.on("combatRound", onRoundChange);
    Hooks.on("deleteCombat", onCombatEnd);
  },

  /** Register the hooks. Idempotent. */
  attach() {
    this.attachBoundaries();
    // A GM who went away mid-boundary left the Turn marked as opening.
    for (const war of globalThis.game?.combats ?? []) {
      if (isTurnOpening(war) && isScheduler(war)) openTurn(war, incomingSide(war)).catch((err) => console.error("FGT | Turn not opened:", err));
    }
    Hooks.on("updateItem", onModeEnded);
    console.log("FGT | Scheduler attached");
  },
};

/**
 * A mode switched off takes the summons that only exist while it lasts, and
 * starts the cooldown that counts from its end.
 *
 * > *"…Disappears when the Noble Phantasm ends"* -- Raikou's four copies leave
 * > whatever ended Tenmōkaikai: her End, her Master's Health, her defeat (#195
 * > reading 13). Read off the item update, the one place every path through a
 * > mode's end passes, from the one active GM.
 *
 * > *"Cooldown: 7◈+⅓◈ Turns after this NP is deactivated"* -- a mode's
 * > `countFrom: deactivation` clock had a writer only for a field, a platform
 * > and Zero Sail's dimension. Tenmōkaikai ended with its cooldown at 0 (#195).
 *
 * @param {object} item
 * @param {object} changes
 */
async function onModeEnded(item, changes) {
  if (changes?.system?.active !== false) return;
  // The War of the mode's owner: `updateItem` fires on every client.
  if (!isWarGM(warOfUnit(item.parent))) return;
  const owner = item.parent;
  const slug = item.system?.slug;
  if (!owner) return;
  const I = await import("./intents.mjs");
  const intents = [];
  const leaving = slug
    ? game.actors.filter((a) => a.system?.summonerId === owner.id && a.system?.leavesWithMode === slug)
    : [];
  intents.push(...leaving.map((a) => I.dismissSummon(a.id, "modeEnded")));
  // A Disguise comes off with the mode that put it on, and the table is told
  // who it was (#253 readings 13-14).
  const look = [...(owner.effects ?? [])].find((e) => e.system?.defId === "disguise") ?? null;
  if (look && (item.system?.phases ?? []).some((p) => p.kind === "disguise")) {
    intents.push(I.removeEffect(owner.id, "disguise", "modeEnded"));
  }
  const cd = item.system?.cooldown ?? null;
  if (item.system?.isMode && cd?.countFrom === "deactivation" && cd.max && !(cd.remaining > 0)) {
    const ticks = resolveTicks(parseTick(String(cd.max)), { turnsPerRound: warRule("turnsPerRound") });
    if (ticks > 0) intents.push(I.cooldown(owner.id, item.id, ticks, "set"));
  }
  const endedBy = changes?.system?.endedBy ?? item.system?.endedBy ?? null;
  const pays = Boolean(endedBy && item.system?.onDeactivate?.[endedBy]?.length);
  if (intents.length === 0 && !pays) return;
  const { applyWorldIntents } = await import("./applier.mjs");
  if (intents.length > 0) await applyWorldIntents(intents, `mode:${slug ?? item.id}:ended`);
  if (look) {
    const { shownName } = await import("./public-identity.mjs");
    await ChatMessage.create({
      content: `<p>${game.i18n.format(endedBy === "hit" ? "FGT.Disguise.EndedByHit" : "FGT.Disguise.Ended", {
        name: shownName(owner), as: look.system?.params?.name ?? "",
      })}</p>`,
    });
  }
  if (pays) {
    const { runDeactivationPayout } = await import("./skill-use.mjs");
    await runDeactivationPayout(item, owner, endedBy);
  }
}

/**
 * Foundry fires this after the turn has already advanced, so the sequence runs
 * as "end the turn we just left, then begin the one we just entered".
 *
 * @param {object} combat
 * @param {object} prior
 * @param {object} current
 */
async function onTurnChange(combat, prior, current) {
  try {
    await runBoundary(combat, prior, current);
  } catch (err) {
    // A boundary that failed half way still leaves a Turn somebody can play.
    if (isScheduler(combat) && isTurnOpening(combat)) await openTurn(combat, incomingSide(combat));
    throw err;
  }
}

/** Whose pools the Turn now on the board fills: a Faction's, or the GM's slot's. */
const incomingSide = (combat, turnRef = null) =>
  factionOf(combat, turnRef) ?? (combat.combatant?.system?.isGM ? GM_SIDE : null);

/** The boundary itself, in the one order the rules need. */
async function runBoundary(combat, prior, current) {
  // The turn that ENDED, copied before anything awaits. `prior` is Foundry's
  // own `combat.previous`, which `Combat#_onUpdate` refills with the state as
  // it now stands on every later update -- and `claimBoundary` below writes to
  // the Combat. Read after it, `prior` named the incoming combatant, and every
  // turn-end step ran for the faction about to act (Ch. 46 §46.4-BV).
  const endedCombatantId = prior?.combatantId ?? null;
  // The Round the ended Turn belonged to, and the one the incoming Turn does,
  // for the same reason: these are Foundry's own objects and are read here,
  // not after a write (#173).
  const endedRound = prior?.round ?? null;
  const beganRound = current?.round ?? null;
  // Whether `combatRound` announced this as a Round boundary, and which Rounds
  // it ended and began. Taken synchronously: it is consumed once.
  const roundEntry = takePendingRound(combat, beganRound);
  // Heard during the world's migration, it waits for the engine rather than
  // being lost (`engine-ready.mjs`). Everything above is read synchronously.
  await whenEngineReady();
  if (!isScheduler(combat)) return;
  if (!combat?.started) return;

  const tick = combat.system?.globalTurn ?? 0;
  // One CONNECTION, not merely one user (Ch. 46 §46.4-D).
  if (!await claimBoundary(combat, "turn")) return;
  // The Round is claimed by whoever won the Turn, and only by them: a loser has
  // returned above, so the two claims cannot be split between two connections.
  const runsRound = Boolean(roundEntry) && await claimBoundary(combat, "round");

  let board = boardFor(combat, endedRound);
  // An effect about to end with a paid extension asks first, before anything
  // expires: the Shisarot Form's Command Spell (#359). Paid, the board is read
  // again, so the scheduler sees the clock it bought.
  {
    const { offerEffectExtensions } = await import("./effect-extension.mjs");
    if (await offerEffectExtensions(board, { tick, turnsPerRound: warRule("turnsPerRound") })) {
      board = boardFor(combat, endedRound);
    }
  }
  const activeFactionId = factionOf(combat, { combatantId: endedCombatantId });
  // Its SIDE: a charmed Unit's own Turn is its charmer's (#180).
  const activeUnits = board.units.filter((u) => sideOf(u) === activeFactionId);
  const actedUnits = board.units.filter((u) => u.acted);
  const involvedUnits = board.units.filter((u) => u.inCombatPhase);

  const ctx = {
    tick,
    round: endedRound ?? combat.round ?? 1,
    turnsPerRound: warRule("turnsPerRound"),
    activeFactionId,
    // Injected rather than imported by the scheduler, so the scheduler stays
    // testable without a compendium. It is what lets an expiring effect run
    // its own "on removal" clause -- Shock's Agility restoration.
    effectDef: (id) => EffectRegistry.get(id),
    // The match's recorded states, which a rewind reads: the Glass Game fired
    // at a Turn's end and found nothing to go back to (#247, live).
    history: historyOf(combat),
    // Bodies a posthumous strike still fires from: kept on the board (#326).
    heldBodies: (combat.getFlag?.("fgt", "scheduledStrikes") ?? []).filter((s) => s.kind === "posthumous").map((s) => s.ownerId),
    // The other half of `scheduler.pendingRolls`'s "caller rolls" contract
    // (module/engine/scheduler.mjs), which `attack.mjs` already honours for
    // `unitDefeated` -- this hook never did, for the boundary events it
    // fires here. A `turnEnd`/`actedTurnEnd` handler with its own `roll:`
    // (Semiramis's `Construction` effect: "HGoB Construction is increased by
    // 1d6 at the end of every Turn") wrote nothing, silently, forever.
    rolls: await gatherRolls([
      [activeUnits, "turnEnd"], [actedUnits, "actedTurnEnd"],
      [involvedUnits, "involvedTurnEnd"],
    ]),
  };
  // The Moment that ENDED: every write below until the clock advances is about
  // it, and the game log files it there rather than under the live Round.
  const ended = moment(ctx.round, tick);

  // Heals scaled before they are counted, so the card says what the write makes
  // (Regen under Heal Up, #348).
  const turnIntents = await resolveHealing(scheduler.endTurn(board, ctx));
  // The clocks a sourced cut names, read before the writes: the card says what
  // a cut took, and nothing of one that found the clock at 0 (#209 review).
  const clocks = clocksBefore(turnIntents, remainingOnActor);
  const healthTurn = healthBefore(turnIntents, healthOnActor);
  // A state the clock ends that says what its end takes, read before (#359).
  const endings = endingsBefore(turnIntents);
  const landedTurn = await run(turnIntents, "scheduler:endTurn", ended);
  landedTurn.push(...endingLines(endings, (key, data) => (data ? game.i18n.format(key, data) : game.i18n.localize(key))));
  // A Turn's periodic ticks, said as the Round's are: Curse ticks at the end of
  // its bearer's Turn, and its damage showed on no card (#239, live).
  await postPeriodicReport(turnIntents, worldIO(), "FGT.TurnReport.Title");
  // ...and say what it did to anybody's Health (#190), heals included (#234),
  // and what its handlers landed (#202).
  await postTurnEndReport(turnIntents, clocks, healthTurn, undefined, landedTurn);
  // What each Faction learned this Turn, told to it alone (#400, reading 30).
  {
    const { sayIntelGains } = await import("./intel.mjs");
    await sayIntelGains(tick).catch((err) => console.error("FGT | Intel gains not said:", err));
  }

  // The Ends pressed during this Turn by an owner whose Turn it was not
  // (#65, ruling 19): *"…or at the start or end of any Round or Turn."*
  await payQueuedEnds(combat);

  // What a handler owed at this boundary (`at: turnEnd`). Raikou's
  // Tenmōkaikai ends here, at the close of the Turn she fell (#103).
  const deferred = combat.getFlag("fgt", "deferred") ?? [];
  const due = deferred.filter((e) => e.at === "turnEnd");
  if (due.length > 0) {
    await combat.setFlag("fgt", "deferred", deferred.filter((e) => e.at !== "turnEnd"));
    const owed = scheduler.runDeferred(due, board, ctx);
    const owedClocks = clocksBefore(owed, remainingOnActor);
    const landedOwed = await run(owed, "scheduler:deferred", ended);
    // Said on the card like the rest of the Turn's end: Tenmōkaikai ending on
    // the Turn she fell was silent (#195).
    await postTurnEndReport(owed, owedClocks, null, undefined, landedOwed);
  }

  // What every Unit was like at the end of this Turn.
  //
  // > *"…are returned to what they were 3◈ Turns ago."*
  //
  // AFTER the sequence, so the snapshot is the Turn as it FINISHED -- a rewind
  // to a tick is a rewind to the state that tick left behind, not to the one it
  // started from.
  //
  // Gated: `recordTurn` returns `null` when nothing on the board declares
  // `requiresHistory`, and a match without her writes nothing at all.
  await recordHistory(combat, board);

  // A field's OWN "acted then ended its Turn" rule -- Sikera Ušum clause b.
  // Belongs to the AREA rather than to Semiramis, the same reason
  // Unlimited Blade Works' turnStart toll below is authored on the field:
  // whoever is dragged in is subject to it, not just units she targets.
  // What the fields did this Turn end, gathered for one card per field (#182).
  const fieldEvents = [];
  const reported = (intents) => { fieldEvents.push(...fieldEventsIn(intents)); return intents; };
  await run(reported(await fields.runFieldEvents("actedTurnEnd", { board, activeFactionId })), "field:actedTurnEnd", ended);

  // …and the plain end of a Turn. Jack's Mist charges Poison BOTH ways --
  // "at the end of its Turn OR at the end of a Turn they Act while still
  // within the Mist" -- and only the acted half had a dispatcher, so a field
  // could author a `turnEnd` interior event and never be asked.
  //
  // The victim's OWN Turn: `activeFactionId` scopes it to the faction whose
  // Turn just ended, as the handler-level `turnEnd` is. Unscoped, Piedra Del
  // Sol's 50 was charged at every faction's Turn end (#145).
  await run(
    reported(await fields.runFieldEvents("turnEnd", { board, activeFactionId })),
    "field:turnEnd",
    ended,
  );

  // …and the clauses that mean EVERY Turn, whoever's. A Civilian has no faction
  // and so no Turn of its own: Blood Fort Andromeda's *"immediately dies"* and
  // the Complex's *"the Turn after entering"* are about it.
  await run(reported(await fields.runFieldEvents("anyTurnEnd", { board })), "field:anyTurnEnd", ended);

  // A GM-driven form with a Unit in reach marks the Round: it grows only after
  // a Round with none at any Turn's end (#323 reading 19, live).
  {
    const { noteFormReach } = await import("./form-range.mjs");
    await noteFormReach(board, ctx.round);
  }

  // A field's OWNER's Turn ending. Contagion trigger 1 is *"at the end of Pale
  // Rider's Turn: affects all enemy Units within the Contagion area"* -- every
  // enemy inside, not just one who acted, and only on HIS Turn.
  //
  // `fgt.unitTurnEnd` has been in §E since that reference was written and
  // nothing ever dispatched it. Scoped to the fields whose owner belongs to
  // the faction whose Turn just ended, which is what "its own Turn" means for
  // an area: firing it unscoped would charge Contagion on every faction's Turn
  // and triple the toll.
  const ownedFields = (board.fields ?? [])
    .filter((f) => activeUnits.some((u) => u.id === f.ownerId))
    .map((f) => f.id);
  if (ownedFields.length > 0) {
    await run(
      reported(await fields.runFieldEvents("unitTurnEnd", { fieldIds: ownedFields, board })),
      "field:unitTurnEnd",
      ended,
    );
  }
  await postFieldReports(fieldEvents);

  // Jack's Mist: "During Jack's Turn OR at the end of any Turn Jack Acts,
  // she can Move the Mist and/or change the shape once." The second window,
  // offered before the upkeep so a repaint cannot be pre-empted by the field
  // closing for non-payment on the same boundary.
  await fields.offerReshape(board);

  // A field that charges to stay open, charged. Applies its own intents and
  // may close the field, so it is not folded into the `run` above.
  await fields.runUpkeep(tick, { ended: board });
  // A platform's life and the defeats that end it (Carolus Patricius, #351).
  {
    const { runLifespans } = await import("./platforms.mjs");
    await runLifespans(tick, { ended: board });
  }

  // A pocket dimension's clock, and its owner's chance to leave.
  //
  // *"At the end of ANY Turn, Nemo can choose to resurface"* -- any Turn, not
  // only his own, so this sits on the global boundary rather than inside the
  // active faction's block above. *"Nemo is forced to resurface after 2◈ Turns
  // have passed"* is the other half, and it fires here too.
  // This War's dimensions only: another War's Turn moved War 178's Storm
  // Border out of Imaginary Numbers Space with nobody aboard (live, 2026-10-19).
  const { runDimensionClock } = await import("./dimension.mjs");
  await runDimensionClock(tick, combat);

  // A channel uninterrupted -- the Hanging Gardens' "cannot Act for 3◈
  // Turns." Every unit, at every Turn's end: a channel's 3◈ counts the global
  // Turn like every other ◈ clock, Nemo's dimension above included, not only
  // the bearer's own (§46.4-CL).
  const { advanceChannels } = await import("./channel.mjs");
  await advanceChannels(board.units, tick);

  // A form whose Turns are spent comes back: Sieg's Siegfried, *"lasts for X
  // Turns"* (#345). Every Turn's end, as every ◈ clock counts the global Turn.
  const { returnForms } = await import("./transform.mjs");
  await returnForms(board.units, tick);

  // A mode whose duration was "this Turn" ends with it. Riding's Active is
  // *"Increases MOV by 6 panels for this Turn"*, and nothing switched the mode
  // off, so the +6 ran on through the enemy's Turns (#116). Before `globalTurn`
  // advances, so the Turn that is ending is the one asked about.
  const { turnEndModeIntents } = await import("./modes.mjs");
  await run(turnEndModeIntents(board.units, tick), "scheduler:modeTurnEnd", ended);

  // The faction that just finished is frozen in the order: a Delay declared
  // from here on applies to the next Round, not to a turn already taken.
  if (typeof combat.markTurnTaken === "function") {
    await combat.markTurnTaken(ctx.activeFactionId);
  }

  // A Round closes with its last Turn, so its end belongs here: after that
  // Turn's end and before the tick moves on, with the Round's OWN number.
  if (runsRound) await endRoundSequence(combat, roundEntry.ended, tick);

  // The global turn advances between the two halves, so an effect expiring
  // "this turn" is gone before the next unit acts.
  const nextTick = tick + 1;
  await combat.update({ "system.globalTurn": nextTick });
  // A Command Spell's suspension lapses ON a tick, and the reconcile this Turn
  // change raised ran before the tick moved: Mad Enhancement bought off for 1◈
  // beside a Greek Male stayed off until somebody happened to move (#190).
  {
    const { reconcileForcedModes } = await import("./modes.mjs");
    await reconcileForcedModes();
  }

  // The new Round: roll its order, then begin it with ITS number (#173). The
  // roll re-sorts `turns` (`FGTCombat#_onUpdate`, top of the Round), so who
  // holds the first Turn is not known until it has landed.
  if (runsRound) await beginRoundSequence(combat, roundEntry.started, nextTick);

  // The incoming faction starts its turn with full pools. The turn RECORD is
  // not cleared, because it expires by being read: `system.globalTurn` has just
  // advanced above, which is the only thing that made the old record stale and
  // the only thing that needed to happen. This used to write a blank record to
  // every actor of the faction and it bought nothing -- the schema said so
  // itself -- while creating a real hazard, since a board re-derived after the
  // clear saw `acted: false` on every unit and killed every `actedTurnEnd`
  // field dispatch (`test/unit/field-acted-turn-end.test.mjs`).
  //
  // After a Round boundary that is `combat.combatant` NOW, not the combatant
  // `current` named when the hook fired: the roll above re-sorted the turns, and
  // a different faction may hold the Turn (#173).
  const incoming = runsRound ? factionOf(combat, null) : factionOf(combat, current);
  // The GM's slot has no faction, and a GM-driven form spends from the GM
  // side's pool: that pool begins full too (#323, live: "Servant attacks
  // exhausted (2/2)" three Rounds on).
  await openTurn(combat, incoming ?? incomingSide(combat));
  // The GM's slot: what a GM-driven form owes it, said (#323 reading 12d).
  if (combat.combatant?.system?.isGM) {
    const { announceGmTurn } = await import("./form-range.mjs");
    await announceGmTurn(boardFor(combat));
  }

  const startingBoard = boardFor(combat);
  // Heals scaled before they are counted, as the Turn's end does.
  const startIntents = await resolveHealing(
    scheduler.beginTurn(startingBoard, {
      ...ctx, tick: nextTick, activeFactionId: incoming,
      round: beganRound ?? combat.round ?? 1,
      // `beginTurn` fires `turnStart` for EVERY unit (Shock's action-loss
      // roll can land on anyone's turn start), not just the incoming
      // faction's -- so this is its own gather, not `ctx.rolls` carried over.
      rolls: await gatherRolls([[startingBoard.units, "turnStart"]]),
    }),
  );
  const startClocks = clocksBefore(startIntents, remainingOnActor);
  const healthStart = healthBefore(startIntents, healthOnActor);
  const landedStart = await run(startIntents, "scheduler:beginTurn");
  // ...and what its handlers did, on a card, as the Turn's end says its own:
  // Ocean Stirring Lion's Roar reset Summer Habetrot's Noble Phantasm, buffed
  // her and lengthened her Form at her Turn's start and told nobody (#359
  // ruling 36, found live).
  await postPeriodicReport(startIntents, worldIO(), "FGT.TurnReport.StartTitle");
  await postTurnEndReport(startIntents, startClocks, healthStart, "FGT.TurnReport.StartTitle", landedStart);

  // Bounded fields: close the expired ones, then run what the survivors do at
  // a Turn boundary. Ch. 28's whole read side shipped with nothing creating a
  // field and nothing ending one, so a `duration` was decoration -- which for a
  // total-isolation Reality Marble means the match never ends.
  //
  // Asked of the Tick that ENDED, as an effect's expiry is (ruled 2026-10-19,
  // #200): a field authored for N◈ ends at the end of its last Turn. Handed
  // `nextTick`, a field and an effect stamped with one expiry ended a Turn
  // apart, the field at the START of Turn E. A scheduled forced end keeps its
  // delay: it is stamped and read on the same Tick.
  await fields.expireFields(tick);
  // Terrain a `zone` phase painted, on the same boundary and for the same
  // reason: a `duration` nothing sweeps is decoration. Only PAINTED areas
  // carry an expiry, so a GM's hand-drawn terrain is never touched.
  await expireTerrain(tick);
  // A strike whose clock ran out with the Turn that ended lands now, and one
  // whose caster has fallen is cancelled (Enki, #232). Asked of the ENDED
  // tick, as every expiry here is, so 7◈ reads as an effect's 7◈ does.
  {
    const { runScheduledStrikes } = await import("./schedule.mjs");
    await runScheduledStrikes(tick);
  }
  // A teaching whose 1◈ ended with that Turn: the learner holds the Skill (#326).
  {
    const { runTeachings } = await import("./teaching.mjs");
    await runTeachings(tick);
  }
  // A passive field has no cast to open it and no expiry to close it, so the
  // Turn boundary is where it is reconciled with the board: a Servant summoned
  // mid-match gets his area, one who left the board loses it. Idempotent, and
  // after `expireFields` so a field that just closed is not reopened by its
  // own passive twin on the same tick.
  await fields.ensurePassiveFields();
  // A banished Kagome Spirit whose span has run out comes back, on a random
  // panel of the area it belongs to rather than where it fell.
  await fields.returnBanished(nextTick);
  // A Unit inside a Bug Space is offered its way out on its Player's Turn (#385).
  {
    const { offerFromInside } = await import("./bug-space.mjs");
    offerFromInside(currentWar()?.actingFactionId ?? null);
  }
  // ...and what it did, on a card: Unlimited Blade Works' toll took Health at
  // every Turn's start and said so to nobody (#208, live). The Turn-end events
  // are gathered above; these are the start's own.
  const started = await fields.runFieldEvents("turnStart");
  await run(started, "field:turnStart");
  await postFieldReports(fieldEventsIn(started), { titleKey: "FGT.FieldReport.StartTitle" });
  // Last, with everything its start does said: the GM's slot plays itself where
  // no GM drives it, and passes the Turn on when it is done.
  const { playGmSlot } = await import("./gm-slot.mjs");
  await playGmSlot(combat);
}

/**
 * Foundry fires `combatRound` BEFORE it writes the new Round: `nextRound` calls
 * `Hooks.callAll("combatRound", this, updateData, updateOptions)`, does not
 * await it, and then `this.update(updateData)`. `combatTurnChange` follows once
 * that update has landed.
 *
 * So this hook runs nothing. It records which Round ended and which began --
 * from `updateData`, never from `combat.round`, which is the old Round now and
 * the new one after any `await` -- and {@link onTurnChange} runs the boundary in
 * the one order the rules need: end the Turn, end the Round, roll the new order,
 * begin the Round, begin the first Turn of the NEW order. Run independently the
 * two raced: the Round's numbers were read from a Combat that had already
 * moved, and the first Turn began for the faction the OLD order had put first
 * (#173).
 *
 * @param {object} combat
 * @param {object} updateData
 * @param {object} options
 */
async function onRoundChange(combat, updateData, options) {
  if (!isScheduler(combat)) return;
  if (!combat?.started) return;
  // Only fire on a forward round change; rewinding is a GM correction.
  if ((options?.direction ?? 1) < 0) return;

  const started = updateData?.round ?? ((combat.round ?? 0) + 1);
  pendingRounds.set(combat.id, { ended: started - 1, started });
}

/**
 * The Round boundaries `combatRound` has announced and `combatTurnChange` has
 * not yet run, by Combat id.
 *
 * @type {Map<string, {ended: number, started: number}>}
 */
const pendingRounds = new Map();

/**
 * Take the announced Round boundary, once.
 *
 * An entry that does not name the Round the Turn change entered is stale -- the
 * update it announced never landed -- and is dropped rather than run.
 *
 * @param {object} combat
 * @param {number|null} startedRound the Round the incoming Turn belongs to
 * @returns {{ended: number, started: number}|null}
 */
function takePendingRound(combat, startedRound) {
  const entry = pendingRounds.get(combat?.id) ?? null;
  pendingRounds.delete(combat?.id);
  return entry && entry.started === startedRound ? entry : null;
}

/**
 * The end of the Round that closed.
 *
 * @param {object} combat
 * @param {number} round the Round that ended
 * @param {number} tick the Turn that closed it
 * @returns {Promise<void>}
 */
async function endRoundSequence(combat, round, tick) {
  const board = boardFor(combat, round, tick);
  const ctx = {
    tick,
    round,
    turnsPerRound: warRule("turnsPerRound"),
    activeFactionId: null,
    effectDef: (id) => EffectRegistry.get(id),
    // Switches off the multi-Servant tax (Ch. 32). Read here rather than in the
    // rules layer, which has no settings.
    grandOrder: warRule("grandOrder"),
    history: historyOf(combat),
    rolls: await gatherRolls([[board.units, "roundEnd"]]),
  };

  const roundIntents = await resolveHealing(scheduler.endRound(board, ctx));
  const healthRound = healthBefore(roundIntents, healthOnActor);
  const landedRound = await run(roundIntents, "scheduler:endRound", moment(round, tick));
  await postPeriodicReport(roundIntents, worldIO());
  // A Round's end heals too (Regen *"and at the end of the Round"*): said on
  // its own card, the heals alone, since the periodic card says the rest (#234),
  // with what its handlers landed (#202).
  await postTurnEndReport(roundIntents.filter((i) => i?.t === "heal" || (i?.t === "resource" && i.source)), null, healthRound, "FGT.TurnReport.RoundTitle", landedRound);

  // The second upkeep sweep, for tolls charged on the ROUND rather than on a
  // tick period. The Golden Hind is the only one: *"At the end of every
  // ~~Round/1◈ Turns~~ full Round Golden Hind is Active, Drake's Master loses
  // 50 Health."* The strikethrough is the author's.
  //
  // Disjoint from the turn-end sweep above -- `upkeepDue` lets each call see
  // only its own clock -- so a Hind whose Round ends on its owner's Turn is
  // charged once, not twice.
  await fields.runUpkeep(ctx.tick, { round: ctx.round });

  // What a field does at the end of the Round. Kazıklı Bey: *"at the end of
  // every Turn Vlad Acts and at the end of the Round, all enemy Units within the
  // NP area…"* (#330 ruling 7): the Turn's half fired above, at its own end.
  {
    const ended = await fields.runFieldEvents("roundEnd", { board });
    await run(ended, "field:roundEnd", moment(round, tick));
    await postFieldReports(fieldEventsIn(ended), { titleKey: "FGT.FieldReport.RoundTitle" });
  }

  // A form whose Range grows while nothing is in reach (#323 reading 19).
  {
    const { growFormRanges } = await import("./form-range.mjs");
    await growFormRanges(board, { round });
  }

  // The Grail's contest and the victory check, both evaluated at round end
  // (Ch. 29). Written back to the match, which is the runtime owner the Grail
  // never had -- `grailCounter` sat on `MatchData` from the start with nothing
  // incrementing or reading it.
  await advanceGrail(combat, board);

  // Every field's Round window. *"Two [Anti-Fortress] or higher Noble Phantasms
  // in the same Round"* and *"more than 3000 damage on the same round"* are
  // windows, and a counter nobody clears is a threshold every field eventually
  // crosses. Hygiene rather than the mechanism -- `tallyAgainstField` compares
  // the Round it recorded and ignores a stale window on its own.
  await fields.resetFieldWindows();
}

/**
 * Say the new Round's phase, and fire `phaseChanged` when it is not the phase
 * the last Round ended in.
 *
 * @param {number} round the Round that began
 * @returns {Promise<void>}
 */
async function announceRoundPhase(round) {
  const { currentRoundPhase } = await import("./board.mjs");
  const now = currentRoundPhase(round);
  if (now !== "day" && now !== "night") return;
  const before = round > 1 ? currentRoundPhase(round - 1) : null;
  const line = game.i18n.format("FGT.RoundPhase.Turns", { round, phase: game.i18n.localize(`FGT.RoundPhase.${now}`) });
  await ChatMessage.create({ content: `<div class="fgt-card"><p>${line}</p></div>` });
  if (before && before !== now) {
    const { announcePhaseChange } = await import("./round-phase.mjs");
    await announcePhaseChange(before, now, round);
  }
}

/**
 * The start of the Round that began, after its order is rolled.
 *
 * @param {object} combat
 * @param {number} round the Round that began
 * @param {number} tick the first tick of it
 * @returns {Promise<void>}
 */
async function beginRoundSequence(combat, round, tick) {
  // Turn order is re-rolled every Round (Ch. 41 Q32), before the new Round's
  // start-of-round effects fire.
  if (typeof combat.rollTurnOrder === "function") await combat.rollTurnOrder();

  // Day or Night, said at every Round's start, and `phaseChanged` when it
  // differs from how the last Round ended, an override included: Alice's Night
  // followed by a Night Round changes nothing (#294, #314).
  await announceRoundPhase(round);

  const startingBoard = boardFor(combat, round, tick);
  const startIntents = scheduler.beginRound(startingBoard, {
    tick,
    round,
    turnsPerRound: warRule("turnsPerRound"),
    activeFactionId: null,
    effectDef: (id) => EffectRegistry.get(id),
    grandOrder: warRule("grandOrder"),
    rolls: await gatherRolls([[startingBoard.units, "roundStart"]]),
  });
  // Said, as a Turn's start and a Round's end are: GKM grew at every Round's
  // start and no card said so (#394, live).
  const healthStart = healthBefore(startIntents, healthOnActor);
  const landedStart = await run(startIntents, "scheduler:beginRound");
  await postTurnEndReport(startIntents, null, healthStart, "FGT.TurnReport.RoundStartTitle", landedStart);

  // *"At the start of a Round, the Master can deploy additional Hassans"*
  // (#226 reading 4). After the Round's own start, so a body deployed now
  // arrives into the Round it may act in.
  const { offerLegionDeploys } = await import("./legion.mjs");
  await offerLegionDeploys(round);
}

/**
 * @param {object} combat
 */
function onCombatEnd(combat) {
  if (!isScheduler(combat)) return;
  console.log(`FGT | Match ended after ${combat.system?.globalTurn ?? 0} turns`);
}

/* -------------------------------------------------------------------------- */

/**
 * The rolls a batch of (units, event) pairs will need, evaluated.
 *
 * The caller-rolls half of `scheduler.pendingRolls`'s contract: a pure
 * scheduler sequence reads totals out of `ctx.rolls` and never rolls dice
 * itself (`module/engine/scheduler.mjs`), so whoever calls it has to gather
 * and evaluate first. `attack.mjs` already does this for `unitDefeated`; nothing
 * did it for a Turn or Round boundary event's own `roll:`, which produced a
 * silent no-op indistinguishable from a working, zero-magnitude effect.
 *
 * @param {Array<[object[], string]>} pairs
 * @returns {Promise<Record<string, number>>}
 */
async function gatherRolls(pairs) {
  /** @type {Record<string, number>} */
  const rolls = {};
  for (const [units, event] of pairs) {
    for (const u of units) {
      for (const spec of scheduler.pendingRolls(u, event)) {
        if (!spec.formula || spec.key in rolls) continue;
        rolls[spec.key] = (await new Roll(spec.formula).evaluate()).total;
      }
    }
  }
  return rolls;
}

/**
 * Store what every Unit was like at the end of this Turn.
 *
 * Ch. 28's recorder, and its gate. A single `Combat` write per Turn, and
 * none at all in a match nobody asked to remember.
 *
 * @param {object} combat
 * @param {object} board
 * @returns {Promise<void>}
 */
async function recordHistory(combat, board) {
  const next = recordTurn(
    board,
    combat?.system?.globalTurn ?? 0,
    historyOf(combat),
    warRule("turnsPerRound"),
  );
  if (next) await setHistory(combat, next);
}

/**
 * Exactly one USER runs the sequences.
 *
 * The first half of the election, and the cheap one. `activeGM` picks a single
 * Gamemaster out of however many are connected — but `isSelf` is true for
 * *every connection that user holds*, so this alone does not pick a single
 * client. {@link claimBoundary} is the half that does.
 *
 * @param {object|null} combat the War whose boundary this is
 * @returns {boolean}
 */
function isScheduler(combat) {
  // This War's GM: with two Wars in play, each War's boundaries run on the GM
  // looking at its scene (`engine/war.mjs#gmForWar`), and `combatTurnChange`
  // fires on every client for every War.
  return isWarGM(combat);
}

/**
 * Claim one boundary for this CONNECTION, and say whether we won it.
 *
 * `isScheduler` above elects a user and two tabs on one Gamemaster both pass
 * it, so both ran every turn-end sequence and every scheduled effect ticked
 * twice. Found while auditing Heracles, where it turned Mad Enhancement's
 * stated 20-per-Turn Master drain into a measured 40 and was briefly reported
 * as a rules defect; `game.users.filter(u => u.active)` shows one user either
 * way (Ch. 46 §46.4-D).
 *
 * **Why a token and a settle, rather than a flag.** Foundry hands a system no
 * server-side compare-and-set, and both connections wake from the *same*
 * broadcast — so a plain "has this boundary been run?" check is read by both
 * before either writes, and both proceed. Instead both write a random token,
 * the server serialises the two updates, and after a short settle exactly one
 * connection still sees its own token. Last write wins, and "wins" is the
 * whole election.
 *
 * The settle is the price of not having an atomic, and it is charged once per
 * *boundary* — a player-driven event, not a hot path. The early return above it
 * costs nothing in the ordinary single-client case on a boundary already run.
 *
 * **Keyed on the boundary's own identity, never on `system.globalTurn`.** That
 * counter is advanced BY the sequence this guards, a hundred lines below the
 * claim — so anything throwing in between left the claim written and the
 * counter where it was, every later boundary read the same tick, found it
 * already claimed, and refused. The scheduler froze for the life of the world.
 * See `rules/schedule-claim.mjs` and Ch. 46 §46.4-AB.
 *
 * @param {object} combat
 * @param {"turn"|"round"} kind
 * @returns {Promise<boolean>}
 */
async function claimBoundary(combat, kind) {
  const claim = combat.system?.scheduleClaim ?? {};
  const key = boundaryKey(kind, combat);
  // Already run, by this connection or another. Free, and the common case for
  // the loser of a contested boundary once the winner's write has landed.
  if (alreadyClaimed(claim, kind, key)) return false;

  // A token PER SCALE. A round change is always also a turn change, so both
  // hooks run `claimBoundary` at the same instant -- and with one shared field
  // the turn's token landed last, the round's comparison found a stranger's,
  // and the round sequence concluded it had lost and never ran at all
  // (Ch. 46 §46.4-AL).
  const field = tokenField(kind);
  const token = foundry.utils.randomID();
  await combat.update({ "system.scheduleClaim": { ...claim, [kind]: key, [field]: token } });
  await new Promise((resolve) => { setTimeout(resolve, SETTLE_MS); });

  return (combat.system?.scheduleClaim?.[field] ?? null) === token;
}

/**
 * How long to let two connections' claims land before reading the winner.
 *
 * Both are on the same machine talking to a local server, so this is generous;
 * it buys determinism on a once-per-boundary path and nothing is waiting on it.
 */
const SETTLE_MS = 120;

/**
 * The board, as of a named Round and tick.
 *
 * Both default to the Combat's own. A boundary names the Round it is about
 * rather than reading `combat.round`, which has already moved on by the time
 * the end of the old one runs (#173).
 *
 * @param {object} combat
 * @param {number|null} [round]
 * @param {number|null} [tick]
 * @returns {object}
 */
function boardFor(combat, round = null, tick = null) {
  return currentBoard({
    moment: moment(round ?? combat.round ?? 1, tick ?? combat.system?.globalTurn ?? 0),
  });
}

/**
 * @param {object} combat
 * @param {object} turnRef
 * @returns {string|null}
 */
function factionOf(combat, turnRef) {
  const id = turnRef?.combatantId ?? turnRef?.id;
  const combatant = id ? combat.combatants.get(id) : combat.combatant;
  return factionOfCombatant(combatant);
}

/**
 * @param {object[]} intents
 * @param {string} source
 * @param {import("../domain/moment.mjs").Moment|null} [at] the Moment the writes
 *   are about, when it is not the live one: the end of a Turn or a Round
 * @returns {Promise<object[]>} what the batch's handlers landed, for the card (#202)
 */
async function run(intents, source, at = null) {
  if (intents.length === 0) return [];
  // The Agility and Luck it moves, said beside the report's Health lines (#333).
  const pools = poolsBefore(intents);
  const result = await applyIntents(intents, {
    io: worldIO(),
    canWrite: () => true, // the active GM
    isGM: true,
    source,
    moment: at,
  });
  return [...(result?.lines ?? []), ...poolLinesAfter(pools)];
}

/**
 * Say whose the Grail is about to be, or that it is nobody's again. A Faction that stands by it at two Rounds' ends
 * running wins the War, and nothing said the first of the two (2026-12-25, live).
 *
 * @param {object} combat
 * @param {{faction: string|null, before: string|null}} held
 */
async function sayGrailHeld(combat, { faction, before }) {
  if (faction === before) return;
  const { factions } = await import("./board.mjs");
  const name = (id) => foundry.utils.escapeHTML(factions(combat).find((f) => f.id === id)?.name ?? id);
  const line = faction
    ? game.i18n.format("FGT.Grail.Held", { faction: name(faction) })
    : game.i18n.format("FGT.Grail.Lost", { faction: name(before) });
  await ChatMessage.create({ content: `<div class="fgt-card"><p><strong>${line}</strong></p></div>` });
}

/**
 * Advance the Grail contest, then ask whether the war is over.
 *
 * Both belong at round end and in that order: a faction that completes its
 * full Round adjacent to the Grail wins on the same boundary that credits it.
 *
 * @param {object} combat
 * @param {object} board
 * @returns {Promise<void>}
 */
async function advanceGrail(combat, board) {
  if (!game.user.isGM) return;

  // The Grail materialized and has nowhere to stand. Rolled HERE, by the
  // caller, because `grailPanelCandidates` is pure -- the same contract every
  // other roll in this system keeps. Before the position exists, `grailContest`
  // below returns early on `!state.position`, which is what it did for the
  // whole of every match ever played.
  if (board.grail?.materialized && !board.grail?.position) {
    const candidates = grailPanelCandidates(board);
    if (candidates.length === 0) {
      ui.notifications.warn(game.i18n.localize("FGT.Grail.NoPanel"));
    } else {
      const roll = await new Roll(`1d${candidates.length}`).evaluate();
      const panel = candidates[roll.total - 1];
      await worldIO().setGrailPosition(panel);
      board.grail = { ...board.grail, position: panel };
      await ChatMessage.create({
        content: `<div class="fgt-card"><p><strong>${game.i18n.format("FGT.Grail.Materialized", { i: panel.i, j: panel.j })}</strong></p></div>`,
      });
    }
  }

  const result = grailContest(board.grail ?? {}, board.units ?? []);
  if (JSON.stringify(result.contest) !== JSON.stringify(board.grail?.contest ?? {})) {
    const held = grailHeldBy(board.grail?.contest, result.contest);
    // An update merges an object: a Unit that left the Grail stayed on it.
    const gone = Object.fromEntries(Object.keys(board.grail?.contest ?? {})
      .filter((id) => !(id in result.contest)).map((id) => [`system.grailContest.-=${id}`, null]));
    await combat.update({ ...gone, ...Object.fromEntries(Object.entries(result.contest).map(([id, c]) => [`system.grailContest.${id}`, c])) });
    await sayGrailHeld(combat, held);
  }

  const victory = checkVictory({ ...board, grail: { ...board.grail, contest: result.contest } });
  if (!victory) return;
  // Once per War: a won War announced itself again at every Round's end
  // (found live 2026-10-19, two "Every rival has fallen." cards 13 minutes apart).
  if (combat.getFlag?.("fgt", "victory")) return;
  await combat.setFlag?.("fgt", "victory", { outcome: victory.outcome, faction: victory.faction ?? null });

  // The faction's NAME: the card printed its id, "Victory goes to faction-1".
  const { factions } = await import("./board.mjs");
  const winner = victory.faction ? (factions(combat).find((f) => f.id === victory.faction)?.name ?? victory.faction) : null;
  await ChatMessage.create({
    content: `<div class="fgt-card fgt-card--victory"><h2>${game.i18n.localize(`FGT.Victory.${victory.outcome}`)}</h2>${
      winner ? `<p>${game.i18n.format("FGT.Victory.faction", { faction: foundry.utils.escapeHTML(winner) })}</p>` : ""}</div>`,
  });
  Hooks.callAll("fgtVictory", victory);
}
