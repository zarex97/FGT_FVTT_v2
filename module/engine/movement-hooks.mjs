/**
 * @file Enforcing movement legality and spending the move budget.
 * @see docs/05-board-geometry.md, docs/19-action-economy.md
 *
 * Layer 3. Foundry's own drag-and-drop is the movement interface; this makes it
 * obey the rules.
 *
 * `preMoveToken` is the veto point — returning `false` rejects the movement
 * before anything is written, and the ruler the player is dragging snaps back.
 * `moveToken` then records what it cost, because the distance is only known
 * once the move is real.
 *
 * The cost function on `TokenDocument.move` would be the more elegant hook, but
 * it can be bypassed by a direct `update()`; `preMoveToken` cannot, so the
 * authoritative check lives here (Ch. 05).
 */

import { moment } from "../domain/moment.mjs";
import {
  gateMovement, pursuitVerdict, decoyVerdict, hatredVerdict,
} from "../rules/movement.mjs";
import { carryMasterAlong } from "./passenger-seat.mjs";
import { preventedBy, preventerName } from "../rules/budget.mjs";
import { EffectRegistry } from "../rules/registry.mjs";
import { unitSnapshot, unitOf, currentBoard, unitActor } from "./board.mjs";
import * as budget from "./budget.mjs";
import * as I from "./intents.mjs";
import { applyIntents } from "./applier.mjs";
import { worldIO } from "./io.mjs";
import {
  movePlatform, actionSourceFor, withinFootprint, canUnboard, boardingLanding, turnPartnersOf,
} from "../rules/platforms.mjs";
import {
  contains as fieldContains, revertingActionFor, leavePatch, reentryPatch, haltIndex,
} from "../rules/bounded-fields.mjs";
import { repaintFollowing, dropLeftTerrainEffects } from "./terrain.mjs";
import { displaceToken } from "./io.mjs";
import { warRule, currentWar, isWarGM, gmForWar, warOfScene } from "./war.mjs";
import { storedPlace } from "../domain/token-place.mjs";

export const Movement = {
  /** Register the hooks. */
  attach() {
    Hooks.on("preMoveToken", onPreMove);
    Hooks.on("moveToken", onMove);
    console.log("FGT | Movement rules attached");
  },
};

/**
 * Reject an illegal movement before it is written.
 *
 * Out of combat nothing is enforced: a GM arranging a scene is not spending a
 * turn budget, and a system that fights them while they set up is a system they
 * turn off.
 *
 * @param {object} document the `TokenDocument`
 * @param {object} movement the movement operation
 * @param {object} [operation] the update operation, which carries our own options
 * @returns {boolean} `false` rejects it
 */
function onPreMove(document, movement, operation) {
  const combat = currentWar();
  if (!combat?.started) return true;
  if (movement?.method === "undo" || movement?.method === "reset") return true;
  // Forced movement -- knockback, Gather, a platform carrying its passengers --
  // is displacement, not movement, and is not subject to the mover's own
  // legality or budget (Ch. 05).
  //
  // `operation`, not `movement.options`. Foundry calls this hook as
  // `Hooks.call("preMoveToken", document, move, options)` (`TokenDocument`
  // §1993) -- the update options are the THIRD argument, and `move` has no
  // `options` at all. So `fgtForced` resolved to `undefined` every time and
  // **the escape hatch had never once worked**: every forced displacement this
  // system performs was being re-validated as a voluntary move.
  if (movement?.forced || operation?.fgtForced || movement?.options?.fgtForced) return true;

  // A change of LEVEL is not a Move. Foundry counts `elevation` and `level`
  // among its movement fields, so assigning a token to a platform's Scene Level
  // arrives here as a movement whose path has no horizontal step at all --
  // and `validatePath` rejected it with *"Step 1 is not an orthogonal move"*.
  //
  // That is why the Hanging Gardens never reached its own level: `createLevel`
  // made the level, `assignLevel` tried to put the platform on it, and this
  // hook refused. The platform then flew at elevation 0 on the ground, where it
  // collided with every unit on the board and counted all of them as
  // passengers. Boarding was broken the same way, for the same reason.
  //
  // Changing level is `boardPlatform`'s business and is gated by its own roll;
  // it is not a step across the board and has no business being measured as one.
  if (isLevelOnlyChange(document, movement)) return true;

  const actor = document.actor;
  if (!actor) return true;

  const board = boardSnapshot(combat);

  // The BOARD's projection of the mover, not a lone snapshot of its actor.
  //
  // `unitSnapshot` runs the unit's own contributions and stops there: the
  // bounded-field pass that applies a field's `interior` rules belongs to
  // `snapshotBoard`, because whether a Unit is inside a field is a fact about
  // the board and not about the Unit. So every field MovDelta in the game was
  // invisible to the one gate that rations movement, in BOTH directions:
  //
  //   - Asterios's Chaos Labyrinthos grants him *"MOV +4 while within the
  //     Labyrinth"*. Measured live, standing in his own Labyrinth: the board
  //     said MOV 8, his actor sheet said 8, and a five-panel path was refused
  //     with *"This path is 5 panels; 4 remain of MOV 4."*
  //   - It cuts the other way harder. *"The MOV of all enemy Units within the
  //     Labyrinth is reduced by 2 (minimum MOV=2)."* Measured live: EMIYA,
  //     whose board MOV inside was 2, walked **3** panels and the mover
  //     allowed it. The trap did not slow the units it exists to slow.
  //
  // Ch. 28's whole interior axis reaches movement through this one line. The
  // `?? unitSnapshot` fallback is for a Unit the board does not hold -- a token
  // being placed before the match, which the guard above already lets through.
  const unit = unitOf(actor, board);

  // A unit may only move on its own faction's turn. The GM is exempt: placing
  // and correcting the board is not taking a turn, and a system that fights the
  // GM during setup is a system they switch off.
  //
  // Said out loud, with the current faction named. "Nothing happens when I drag
  // the token" is the least debuggable failure this hook can produce, and it is
  // the one it produced most.
  if (!game.user.isGM) {
    const acting = combat.actingFactionId ?? null;
    // The faction whose Turn this unit acts on, which is its own unless a
    // Charm has moved it: Ch. 25's *"a charmed unit appears in the charmer's
    // currentUnits during their turn and is absent from its owner's"*. Its own
    // `factionId` is untouched, so the token keeps its colour; its side, which
    // every relation reads, is its charmer's (#180).
    const side = unit.actingFactionId ?? unit.factionId;
    if (side && acting && side !== acting) {
      ui.notifications.warn(game.i18n.format("FGT.Movement.NotYourTurn", {
        // fgt-name-ok: the Unit's own player's prompt or notice; its owner knows the name
        name: actor.name,
        faction: combat.combatant?.name ?? acting,
      }));
      return false;
    }
  }

  const path = pathOf(movement);
  // `gateMovement`, not `validatePath` on her own snapshot: a rider whose mount
  // replaces her Move is measured as the mount, and the ordinary gate refused
  // her drag outright (#143).
  const verdict = gateMovement(path, unit, board);
  if (!verdict.ok) {
    ui.notifications.warn(`FGT | ${verdict.reasons[0]}`);
    return false;
  }

  // The three distance rules below compare where the move BEGINS with where it
  // ends, and Foundry's waypoints carry only where it goes: a one-panel drag
  // was a one-panel path, and a one-panel path compares nothing. So Decoy's
  // "cannot Move away" and Hatred of Achilles' "Move towards" let every single
  // step through (#190).
  const origin = movement?.origin ? canvas.grid.getOffset(movement.origin) : unit.panel;
  const route = origin ? [origin, ...path] : path;

  // A Kagome Spirit may not walk away from the enemy it was summoned for.
  const pursuit = pursuitVerdict(unit, route, board);
  if (!pursuit.ok) {
    ui.notifications.warn(`FGT | ${pursuit.reason}`);
    return false;
  }

  // ...and nothing may walk away from a Decoy. The same shape, a different
  // rule: the pull is stamped on this Unit by the board pass rather than
  // authored on it (`rules/compulsion.mjs`).
  const pulled = decoyVerdict(unit, route, board);
  if (!pulled.ok) {
    ui.notifications.warn(`FGT | ${pulled.reason}`);
    return false;
  }

  // ...and Hatred of Achilles closes on him (#190 Q10). It was asked only by
  // the ride's path check, so a plain drag walked her sideways.
  const hated = hatredVerdict(unit, route, board);
  if (!hated.ok) {
    ui.notifications.warn(`FGT | ${hated.reason}`);
    return false;
  }

  // A prevention stops EVERY Move, the second as well as the first. It was
  // asked only inside the budget below, which a Unit that has Moved already
  // skips: Arturia rode one panel, placed [Avalon] (*"cannot Move after"*),
  // and the next drag carried her and her Master on (#230, live). Named as the
  // player reads the effect, not by its id.
  const stopped = preventedBy(unit, "move");
  if (stopped.prevented) {
    ui.notifications.warn(game.i18n.format("FGT.Movement.Prevented", {
      // fgt-name-ok: the Unit's own player's prompt or notice; its owner knows the name
      name: actor.name, effect: preventerName(stopped.by, (id) => EffectRegistry.get(id)?.name),
    }));
    return false;
  }

  const affordable = budget.affordable(combat, unit, "move");
  // A unit that has already been counted this turn moves again for free; only a
  // *new* unit consumes a pool slot, which is what the budget's unit-counting
  // rule means in practice.
  if (!affordable.ok && !unit.turnState?.moved) {
    ui.notifications.warn(`FGT | ${affordable.reason}`);
    return false;
  }

  // A field that takes the mover on its first panel inside stops the move
  // there (#188 reading 9): a Civilian crossing Blood Fort Andromeda dies on
  // entering it rather than walking through. This move is refused and the
  // same one, cut at that panel, is made instead; it passes this hook again,
  // ends inside, and the contact pass in `onMove` does the rest.
  const halt = haltIndex(path, unit, board);
  if (halt !== null && halt < path.length - 1) {
    const waypoints = (movement?.pending?.waypoints?.length
      ? movement.pending.waypoints
      : (movement?.passed?.waypoints ?? [])).slice(0, halt + 1);
    setTimeout(() => {
      document.move(waypoints.map((w) => ({ x: w.x, y: w.y })))
        .catch((err) => console.error("FGT | A move cut at a field's edge:", err));
    }, 0);
    return false;
  }
  return true;
}

/**
 * Who can now see whom, after any move -- see `onMove`.
 * @param {object} combat
 * @returns {Promise<void>}
 */
async function sightingsAfter(combat) {
  const { checkSightings } = await import("./vision.mjs");
  await checkSightings({ board: boardSnapshot(combat) });
}

/**
 * The Level a token stands on, the way the snapshot reads it: the first occupied
 * offset's `k`, else its elevation.
 *
 * `null` when nothing says, which asks nothing of a painted area's Level.
 *
 * @param {object|null} document a `TokenDocument`
 * @returns {number|null}
 */
export function levelOfToken(document) {
  const offsets = document?.getOccupiedGridSpaceOffsets?.(storedPlace(document));
  return offsets?.[0]?.k ?? storedPlace(document).elevation ?? null;
}

/**
 * Record what the movement cost, once it has happened.
 *
 * @param {object} document
 * @param {object} movement
 * @returns {Promise<void>}
 */
async function onMove(document, movement, operation) {
  // The War of the scene this token moved on, not the War on this client's
  // screen: `moveToken` fires on every client, and with two Wars in play each
  // War's GM must answer for its own board only (`engine/war.mjs#gmForWar`).
  const combat = (document.parent ? warOfScene(document.parent) : null) ?? currentWar();
  if (!combat?.started) return;
  // A level change is not a step, so it costs nothing (see `onPreMove`) and it
  // crosses no boundary in the plane either. It can still bring a Unit into
  // somebody's sight: boarding is a level change.
  if (isLevelOnlyChange(document, movement)) {
    // ...and it takes the ground with it: a following area is on its source's
    // Level, so her daylight comes ABOARD with her, and a Burn tied to the
    // ground she left is no longer hers. Boarding is a level change and no step
    // at all, which is why this cannot wait for the step below (#151).
    //
    // From the ONE active GM, like the two below: `moveToken` fires on every
    // connected client, a player's client is refused the Region writes, and two
    // GM-role clients would race to delete and re-create the same area (#130).
    if (document.actor && canvas?.grid && isWarGM(combat)) {
      const here = canvas.grid.getOffset(storedPlace(document));
      const landed = { i: here.i, j: here.j, k: levelOfToken(document) };
      await dropLeftTerrainEffects(document.actor, landed, currentBoard());
      await repaintFollowing(document.actor.id, landed);
    }
    await sightingsAfter(combat);
    return;
  }

  // Bounded-field CONTACT is settled before anything else, and deliberately
  // above the forced-move return below: a Unit knocked back or carried into
  // Jack's Mist has still walked into the fog, and "Normal Humans immediately
  // die if they are CAUGHT IN the Mist" does not ask whose move it was.
  if (document.actor) await runContactEvents([document.actor.id], enteredFields(document, movement));

  // ...and the mirror. *"It is automatically removed after leaving the
  // Complex."* `annotateFields` stops READING a field-tied effect the moment
  // its bearer is outside, so the rule is already right; this takes the
  // document away too, so the sheet agrees with the board. Above the
  // forced-move return for the same reason contact is: a Unit knocked back out
  // of the Complex has still left it.
  if (document.actor) await dropLeftFieldEffects(document.actor, document, movement);
  if (document.actor) await restoreReenteredFieldEffects(document.actor, document, movement);

  // ...and the same for terrain. *"While inside, this Burn does not expire and
  // cannot be removed"*: `annotateTerrain` stops reading a terrain-tied effect
  // once its bearer is off that ground, and this takes the document away. The
  // destination comes off the movement payload for the reason `fieldsAt`
  // documents (#147). The active GM's, for the reason the repaint below is
  // (#130): it deletes documents, and `moveToken` fires on every client.
  if (document.actor && movement?.destination && canvas?.grid && isWarGM(combat)) {
    const to = canvas.grid.getOffset(movement.destination);
    await dropLeftTerrainEffects(document.actor, { i: to.i, j: to.j, k: levelOfToken(document) }, currentBoard());
  }

  // A FOLLOWING terrain area goes where its source goes, and is above the
  // forced-move return for the same reason contact is: *"the 5x5 panel area
  // around Quetz"* is around her wherever she ends up, and a Quetzalcoatl who
  // was knocked back or carried would otherwise leave her daylight behind.
  //
  // `movement.destination` is a canvas POINT, not a panel -- the same trap
  // `platformDelta` below documents.
  //
  // The active GM alone repaints. `onMove` is on `moveToken` for EVERY client,
  // and `repaintFollowing` deletes and re-creates a Region: a player's client is
  // refused (Foundry allows only a GM to create a Region with a Behaviour), and
  // two GM-role clients race. `Terrain.attach` gates its own delete hook the
  // same way (#130).
  if (document.actor && isWarGM(combat)) {
    const landed = movement?.destination ? canvas.grid.getOffset(movement.destination) : null;
    await repaintFollowing(
      document.actor.id, landed ? { i: landed.i, j: landed.j, k: levelOfToken(document) } : null,
    );
  }

  // `operation`, not `movement.options` -- see `onPreMove`. A forced
  // displacement must not spend the mover's budget, and this read never
  // resolved, so `carryPassengers` could recurse into its own carried
  // passengers and every carried unit was billed for a move it did not make.
  if (movement?.forced || operation?.fgtForced || movement?.options?.fgtForced) {
    // Familiar: Doves is *"whenever Semiramis SEES a Unit for the first time"*,
    // and a Unit carried, knocked back or boarded into her sight has been
    // seen. The check sat below this return, so on the Semiramis audit board
    // she had seen only her own Master: Heracles came aboard by a forced move
    // and fought her for rounds with no Dove (#68).
    await sightingsAfter(combat);
    return;
  }
  // ONE client does the bookkeeping: this War's GM (the active GM looking at
  // its scene), or the owner when no GM is connected. `moveToken` fires on every client, and this let the owner run
  // it beside the GM: a player's every Move raised "User Player1 lacks
  // permission to update Combat" from the budget write, and both clients
  // carried the Master (#206, found live).
  const gm = gmForWar(combat);
  if (gm ? !gm.isSelf : !document.actor?.isOwner) return;

  const actor = document.actor;
  if (!actor) return;

  // A platform carries everyone aboard it (Ch. 27). Done before the mover's own
  // bookkeeping, so a passenger is already where it belongs by the time
  // anything reads the board.
  // Whether the mount was dragged along by its driver, which already carried
  // everyone else aboard it -- so Passenger Seat below must not carry her
  // Master a second time. He is both her passenger and the platform's, and
  // measured live he moved twice the distance she did.
  let drovePlatform = false;

  if (actor.type === "platform") await carryPassengers(actor, document, movement);
  // ...and the inverse: a rider who DRIVES takes the mount with her
  // (`replacesRiderAction`). Same moment and same reason as the line above.
  //
  // Its own snapshot rather than the `unit` declared below: that `const` is in
  // its temporal dead zone here, and reading it threw a ReferenceError that
  // Foundry's hook dispatch swallowed -- so the move committed and the whole
  // tail of this function (the carry, the Passenger Seat, the budget, the turn
  // state, the knockback) was skipped in silence. Measured: Quetzalcoatl walked
  // three panels off her own mount with `movedPanels` still 0.
  else {
    // The BOARD-derived unit, not a bare `unitSnapshot`: `platformId` is
    // stamped by `annotatePlatforms` during the full projection, and a bare
    // snapshot never carries one -- so `actionSourceFor` saw a rider on no
    // platform and returned before moving anything. The same trap
    // `engine/skill-use.mjs` records for `self:onPlatform:`.
    const board = currentBoard();
    const mover = board.units.find((u) => u.id === actor.id);
    if (mover) drovePlatform = await carryDrivenPlatform(mover, board, movement);
  }

  // Riding's Passenger Seat: *"The Servant's Master can Move together with its
  // Servant; after Moving, both Servant and Master must be in the same
  // orientation/position prior to the Move. Counts as only Moving one Unit."*
  //
  // The same shape as the platform carry above and for the same reason -- the
  // delta comes from the MOVEMENT, because at `moveToken` the document still
  // reports the origin. `GRANTS.passengerSeat` has existed with no reader
  // since grants were written; this is it.
  if (!drovePlatform) await carryMaster(actor, movement);

  const unit = unitSnapshot(actor, document);
  const spent = panelsMoved(movement);
  if (spent === 0) return;

  const state = unit.turnState ?? {};
  const record = {
    moved: true,
    acted: true,
    movedPanels: (state.movedPanels ?? 0) + spent,
    moveSegments: (state.moveSegments ?? 0) + 1,
  };
  // A rider and the mount that replaces her Move share ONE Move per Turn (ruled,
  // 2026-10-01), so the same record goes on both -- `movedPanels` included, which
  // is what the mount's own cap reads. The BOARD's unit, not `unitSnapshot`,
  // which carries no `platformId` (the trap recorded above).
  const mine = currentBoard().units.find((u) => u.id === actor.id);
  const partners = mine ? turnPartnersOf(mine, currentBoard(), "move") : [];
  const records = [I.markTurn(actor.id, record), ...partners.map((p) => I.markTurn(p.id, record))];
  await applyIntents(
    records,
    { io: worldIO(), canWrite: () => true, isGM: game.user.isGM, source: "movement" },
  );

  // A mount its rider drives bills the RIDER: the Move is hers (ruled
  // 2026-10-01; GKM is Avicebron's, #394 ruling 2). Dragging the mount's own
  // token stamped her record moved and billed the platform, which draws on no
  // pool, so her Move went free (found live, #394).
  const payer = actor.type === "platform" ? (partners.find((p) => p.kind !== "platform") ?? null) : unit;
  const payerMoved = actor.type === "platform" ? Boolean(payer?.turnState?.moved) : Boolean(state.moved);
  if (payer && !payerMoved) await budget.spend({ combat, unit: payer, action: "move" });
  // Intel (#400): the Move is witnessed by whoever sees its start or its end
  // (reading 29), and it is the payer's: a driven mount's Move is its rider's.
  if (payer && canvas?.grid && movement?.origin && movement?.destination) {
    const from = canvas.grid.getOffset(movement.origin);
    const to = canvas.grid.getOffset(movement.destination);
    const { noteActSafely } = await import("./intel.mjs");
    void noteActSafely({ unitId: payer.id, kind: "move", panels: [{ i: from.i, j: from.j }, { i: to.i, j: to.j }] });
    // Information Erasure (#405, JA.*): a Unit that erases, leaving a watcher's Detect.
    const { eraseOnLeaving } = await import("./intel.mjs");
    void eraseOnLeaving({ moverId: payer.id, from, to }).catch((err) => console.error("FGT | Erasure:", err));
  }

  Hooks.callAll("fgtUnitMoved", actor, { panels: spent, forced: false });

  // Bašmu: "when it Moves to any occupied panels, all Units occupying said
  // panels are knocked back by 1 panel until the space is free." Read off a
  // FRESH board, taken after the write above, so `occupantAt` sees whoever
  // is actually standing on Bašmu's new panel rather than where they were
  // before this move.
  if (ignoresOccupancy(unit)) await knockBackOccupants(actor.id, movement);

  // Presence Concealment clause 6: *"When This Unit Moves into an enemy
  // Servant's Range (or Detect, if in use), it has a 5% chance of being
  // discovered."* Asked after the move has been recorded, so the roll is made
  // against where the Unit now stands.
  //
  // `discoverAttempts` has existed since Ch. 06 was implemented with no caller
  // at all -- and could not have found anything if it had one, because nothing
  // ever made a Unit concealed.
  if (unit.concealed) {
    const { runDiscoverChecks } = await import("./concealment.mjs");
    await runDiscoverChecks(actor.id);
  }

  // An ITEM lying where this Unit just stopped.
  //
  // > *"…the [Vorpal Blade] Item appears on a random panel on the game board,
  // > this Item can be picked up by a Unit walking onto its panel."*
  //
  // The first item in this system that is not handed to somebody. Read off a
  // FRESH board for the same reason the knockback above is: the pickup is about
  // where the Unit now stands, not where it was.
  //
  // The refusal for Nursery and her Master is NOT here -- it lives in
  // `rules/items.mjs#acquisitionTarget`, which every acquisition route passes
  // through, so a future trade or reward inherits it. Refused, the pass returns
  // nothing and the sword stays where it lies.
  //
  // WHERE it stopped is the STORED place (`domain/token-place.mjs`): the drawn one
  // lags it while the token animates, so the pass asked about the panel the Unit
  // had just LEFT. Live, Pale Rider
  // walked onto two dropped Poisons with his Master two away and nobody picked
  // them up (#180).
  const stopped = canvas?.grid ? canvas.grid.getOffset(storedPlace(document)) : null;
  await pickUpItemHere(actor.id, combat, stopped);

  // Familiar: Doves (Ch. 45): "whenever Semiramis sees a Unit for the first
  // time" is not about concealment at all, so it runs unconditionally on
  // every move rather than gated behind `unit.concealed` above.
  const { checkSightings } = await import("./vision.mjs");
  await checkSightings({ board: boardSnapshot(combat) });
}

/**
 * Hand a Unit the item lying on the panel it just stopped on.
 *
 * @param {string} unitId
 * @param {object} combat
 * @param {{i: number, j: number}|null} [stopped] the panel it stopped on, off the document
 * @returns {Promise<void>}
 */
async function pickUpItemHere(unitId, combat, stopped = null) {
  const board = boardSnapshot(combat);
  const found = board.units.find((u) => u.id === unitId);
  if (!found) return;
  const unit = stopped ? { ...found, panel: { ...found.panel, i: stopped.i, j: stopped.j } } : found;

  const { itemPickupIntents } = await import("../rules/items.mjs");
  const descriptors = itemPickupIntents(unit, board);
  if (descriptors.length === 0) return;

  const { toIntents } = await import("./items.mjs");
  const { applyWorldIntents } = await import("./applier.mjs");
  // The grant and the log go through the shared converter; the cache itself is
  // deleted here, the way `engine/fields.mjs` removes the objects a field
  // anchored. A one-caller intent type for "delete this structure" would be
  // more surface than the thing it carries.
  await applyWorldIntents(
    toIntents(descriptors.filter((d) => d.kind !== "dismiss"), {
      tick: board.tick, turnsPerRound: board.turnsPerRound,
    }),
    "item:pickup",
  );

  for (const d of descriptors.filter((d) => d.kind === "dismiss")) {
    const cache = unitActor(d.unitId);
    if (!cache) continue;
    for (const token of cache.getActiveTokens?.() ?? []) await token.document.delete();
    await cache.delete();
  }
}

/**
 * Carry out a shove plan, in its order: a displacement each, not a Move.
 *
 * Said on a card when the plan names who pushed (`by`), as an Attack's push is
 * (`knockBackFrom`): Summer Habetrot moving onto a Unit's panel, or growing
 * into one, moved it and no card said so (#359, live). Kingprotea's Huge Scale
 * and Fafnir push the same way.
 *
 * @param {Array<{unitId: string, landing: {panel: {i: number, j: number}}}>} plan
 * @param {object} [opts]
 * @param {string|null} [opts.by] the Unit doing the pushing
 * @returns {Promise<void>}
 */
export async function displacePlan(plan, { by = null } = {}) {
  const lines = [];
  const board = by ? boardSnapshot(currentWar()) : null;
  for (const { unitId, landing } of plan) {
    const token = canvas.tokens?.placeables?.find((t) => t.actor?.id === unitId);
    if (!token) continue;
    const from = canvas.grid.getOffset(storedPlace(token.document));
    const point = canvas.grid.getTopLeftPoint(landing.panel);
    await displaceToken(token.document, { x: point.x, y: point.y });
    const panels = Math.max(Math.abs(landing.panel.i - from.i), Math.abs(landing.panel.j - from.j));
    if (by && panels > 0) lines.push({ unitId, panels });
  }
  if (lines.length === 0) return;
  const { publicIdentityOf } = await import("./public-identity.mjs");
  const escape = foundry.utils.escapeHTML;
  const name = (id) => escape(publicIdentityOf(unitActor(id), board).name);
  const text = lines.map((l) => game.i18n.format("FGT.Knockback.Pushed", { unit: name(l.unitId), source: name(by), panels: l.panels }));
  await ChatMessage.create({ content: `<div class="fgt-card">${text.map((t) => `<p>${t}</p>`).join("")}</div>` });
}

/**
 * May this Unit walk into occupied panels?
 *
 * Two sources and one question: the summon's own field (Bašmu) and the grant a
 * Skill can hand out (Kingprotea's *Huge Scale*). `rules/movement.mjs` asks the
 * same question the same way when it decides whether the step is legal at all.
 *
 * @param {object} unit
 * @returns {boolean}
 */
function ignoresOccupancy(unit) {
  return Boolean(unit?.ignoresOccupancy)
    || (unit?.grantedAbilities ?? []).includes("ignoresOccupancy");
}

/**
 * Push every OTHER unit standing where the mover now stands one panel further
 * away, repeating until each lands on a free one.
 *
 * > Bašmu: *"when it Moves to any occupied panels, all Units occupying said
 * > panels are knocked back by 1 panel until the space is free."*
 * > Kingprotea: *"if the panel(s) is(are) occupied, all Units occupying said
 * > panels will be knocked back by 1 panel until Kingprotea has space to stand
 * > on."*
 *
 * **Every panel of the mover's footprint**, not just its origin. Bašmu is 1×1
 * and the two readings are the same for it; a grown Kingprotea is 3×3, and
 * clearing one of nine panels leaves her standing on eight Units — which is the
 * cascade Ch. 05 describes and the single-panel version silently was not.
 *
 * @param {string} moverId the unit that just arrived (never knocks itself back)
 * @returns {Promise<void>}
 */
async function knockBackOccupants(moverId, movement = null) {
  const { knockbackPlan, travelShovePlan, stepsBetween, clearFootprintPlan } = await import("../rules/movement.mjs");
  let board = boardSnapshot(currentWar());

  // On the MOVER's own level: it knocks aside whoever it walks into, and it
  // cannot walk into somebody standing twenty feet above it.
  const mover = board.units.find((u) => u.id === moverId) ?? null;
  if (!mover) return;

  // Where the mover is ARRIVING. At `moveToken` the token still reports where
  // it came from, so the board's own `panels` were the origin (or a waypoint)
  // and a Unit could be pushed into the square the mover then stood on
  // (§46.4-BZ). The movement's destination is the one that holds.
  const footprint = destinationFootprint(movement) ?? ((mover.panels ?? []).length > 0 ? mover.panels : [mover.panel].filter(Boolean));

  // Two shapes of push, and the mover's own grant says which.
  //
  //   Kingprotea: "all Units occupying said panels will be knocked back by 1
  //   panel until Kingprotea has space to stand on" -- outward, from her
  //   centre, because she is nine panels of Unit and there is no one direction.
  //
  //   Achilles: "the Unit occupying said panel is forced to Move BACKWARD until
  //   Achilles stops Moving in that direction. If the Unit does not or cannot
  //   vacate those panels, that Unit is forcefully Moved to one of the panels
  //   to its sides, and receives damage equivalent to a Normal Attack."
  const push = pushStyle(mover);

  // Achilles's shove walks his whole path, not only where he stops (ruled
  // 2026-10-05, #184 readings 14 and 15): every Unit he moves through is
  // carried ahead of him, and one with somebody behind it steps aside and is
  // hit. Planned in `rules/movement.mjs#travelShovePlan`, applied here.
  if (push.direction === "travel") {
    const origin = movement?.origin ? canvas.grid.getOffset(movement.origin) : mover.panel;
    const steps = [];
    let prev = origin;
    for (const wp of pathOf(movement)) {
      steps.push(...stepsBetween(prev, wp));
      prev = wp;
    }
    const plan = travelShovePlan({ ...mover, panel: origin }, steps, board);
    for (const { unitId, landing } of plan) {
      const token = canvas.tokens?.placeables?.find((t) => t.actor?.id === unitId);
      if (!token) continue;
      const point = canvas.grid.getTopLeftPoint(landing.panel);
      await displaceToken(token.document, { x: point.x, y: point.y });
      // "...and receives damage equivalent to a Normal Attack from Achilles"
      // -- not an Attack (ruled 2026-10-04, #184 reading 8).
      if (landing.sidestepped && push.sidestepDamages) {
        const { resolveAttack } = await import("./attack.mjs");
        await resolveAttack({
          attackerId: moverId,
          abilityId: null,
          placement: { pathTargets: [unitId], plainDamage: true },
        });
      }
    }
    return;
  }

  // Kingprotea's Huge Scale (#198 reading 7): away from her along her travel,
  // the last step she took; a Unit in the way pushed on; one against the edge
  // to the nearest free panel. No damage, and not a Move by anyone pushed.
  if (push.direction === "arrival") {
    const origin = movement?.origin ? canvas.grid.getOffset(movement.origin) : mover.panel;
    const path = [origin, ...pathOf(movement)];
    let dir = { i: 0, j: 0 };
    for (let n = path.length - 1; n > 0 && dir.i === 0 && dir.j === 0; n -= 1) {
      dir = { i: Math.sign(path[n].i - path[n - 1].i), j: Math.sign(path[n].j - path[n - 1].j) };
    }
    if (dir.i !== 0 && dir.j !== 0) dir = { i: dir.i, j: 0 };
    if (dir.i === 0 && dir.j === 0) dir = { i: 1, j: 0 };
    await displacePlan(clearFootprintPlan(mover, footprint, () => dir, board), { by: moverId });
    return;
  }

  // Planned in full first: each Unit ONCE, each landing judged against the ones
  // already planned. Every panel used to be visited once per level layer, so a
  // Unit under a Bašmu was pushed -- and knocked off -- three times.
  const plan = knockbackPlan(mover, footprint, board, {
    allowSidestep: Boolean(push.sidestepDamages),
  });

  for (const { unitId, landing } of plan) {
    const occupant = board.units.find((u) => u.id === unitId);
    if (!occupant) continue;

    // Shoved past a Platform's edge (#29). The ladder decides what happens
    // instead -- and a Platform that authors no `knockOff` block holds its
    // edge, so the push simply fails. Resolved serially, reading a fresh
    // board each time, because a passed check earns "the nearest unoccupied
    // panel", and which are free depends on the ones resolved before it.
    const under = platformUnder(occupant, board);
    if (under && !withinFootprint(landing.panel, under)) {
      // *"Bašmu cannot leave the HGoB"*: the edge holds a bound summon.
      if (canUnboard(occupant, under).reason === "boundToPlatform") continue;
      const { knockOff } = await import("./platforms.mjs");
      const fell = await knockOff({ unitId: occupant.id, platformId: under.id });
      board = boardSnapshot(currentWar());
      // Not knocked OFF is not "not knocked back": a Master its Servant caught,
      // or a Unit that kept its footing, still has to clear the square the
      // mover is arriving at (Ch. 46 §46.4-CC).
      if (fell?.ok && !fell?.landed) {
        const now = board.units.find((u) => u.id === occupant.id);
        const inside = now?.panel && footprint.some((p) => p.i === now.panel.i && p.j === now.panel.j);
        const spot = inside ? boardingLanding(now, under, board, footprint) : null;
        const token = spot ? canvas.tokens?.placeables?.find((t) => t.actor?.id === occupant.id) : null;
        if (token) {
          const point = canvas.grid.getTopLeftPoint(spot);
          await displaceToken(token.document, { x: point.x, y: point.y });
          board = boardSnapshot(currentWar());
        }
      }
      continue;
    }

    const token = canvas.tokens?.placeables?.find((t) => t.actor?.id === occupant.id);
    if (!token) continue;

    const point = canvas.grid.getTopLeftPoint(landing.panel);
    // A knockback is displacement, not a walk, and it has to be submitted as
    // one: `displaceToken` says `action: "displace"` so Foundry accepts it
    // and `animate: false` so it commits. See `engine/io.mjs`.
    await displaceToken(token.document, { x: point.x, y: point.y });

    // "...and receives damage equivalent to a Normal Attack from Achilles."
    // Only on the SIDESTEP: a Unit that got out of the way in time is merely
    // displaced, and the damage is the price of not having room.
    if (landing.sidestepped && push.sidestepDamages) {
      const { resolveAttack } = await import("./attack.mjs");
      // Damage EQUIVALENT to his Normal Attack, worked out by the attack
      // pipeline with his own modifiers -- and not an Attack (ruled 2026-10-04,
      // #184 reading 8): no Evade, Block or Counter, and it spends nothing.
      // It had been a real Normal Attack, which charged the budget mid-Move
      // and was refused outright once he had already attacked.
      await resolveAttack({
        attackerId: moverId,
        abilityId: null,
        placement: { pathTargets: [occupant.id], plainDamage: true },
      });
    }
  }
}

/**
 * The panels a movement's destination covers, or `null` when it names none.
 *
 * @param {object|null} movement the v14 movement operation
 * @returns {Array<{i: number, j: number}>|null}
 */
function destinationFootprint(movement) {
  const d = movement?.destination;
  if (!d || typeof d.x !== "number" || typeof d.y !== "number") return null;
  const size = canvas.grid.size;
  const i0 = Math.round(d.y / size);
  const j0 = Math.round(d.x / size);
  const w = Math.max(1, Math.round(d.width ?? 1));
  const h = Math.max(1, Math.round(d.height ?? 1));
  const out = [];
  for (let di = 0; di < h; di += 1) for (let dj = 0; dj < w; dj += 1) out.push({ i: i0 + di, j: j0 + dj });
  return out;
}

/**
 * The Platform this unit is standing on, if it is aboard one.
 *
 * Membership is the Scene Level, exactly as `passengersOf` reads it: a Unit on
 * the ground is aboard nothing, and a Platform is not standing on itself.
 *
 * @param {object} unit a unit projection
 * @param {object} board
 * @returns {object|null}
 */
function platformUnder(unit, board) {
  if (!unit || unit.kind === "platform" || (unit.level ?? 0) === 0) return null;
  return (board?.units ?? []).find(
    (u) => u.kind === "platform" && (u.level ?? 0) === (unit.level ?? 0),
  ) ?? null;
}

/**
 * How this mover pushes, from the grant it carries.
 *
 * @param {object} mover a Unit projection
 * @returns {{direction: string, sidestepDamages: boolean}}
 */
/**
 * Knock one Unit back from another: Carolus Patricius Auctoritas, *"CPA's
 * Normal Attacks at a Range of 1 to 2 knocks back the DU(s) by one panel"*
 * (#351). Straight away from the nearest panel of the one pushing, as far as the
 * entry says; a Unit with nowhere free behind it holds its ground, and the card
 * says which.
 *
 * @param {{unitId: string, fromId: string, panels?: number}} entry
 * @returns {Promise<{panel: object}|null>} where it landed
 */
export async function knockBackFrom({ unitId, fromId, panels = 1 }) {
  const board = boardSnapshot(currentWar());
  const unit = board.units.find((u) => u.id === unitId);
  const from = board.units.find((u) => u.id === fromId);
  if (!unit?.panel || !from || unit.defeated || unit.kind === "platform" || unit.kind === "structure") return null;
  const { knockbackPanel } = await import("../rules/movement.mjs");
  const footprint = from.panels?.length ? from.panels : [from.panel].filter(Boolean);
  const d = (p) => Math.max(Math.abs(p.i - unit.panel.i), Math.abs(p.j - unit.panel.j));
  const origin = [...footprint].sort((a, b) => d(a) - d(b))[0] ?? null;
  if (!origin) return null;
  const landing = knockbackPanel(origin, unit, board, { maxSteps: panels });
  const token = canvas.tokens?.placeables?.find((t) => t.actor?.id === unitId);
  if (landing && token) {
    const point = canvas.grid.getTopLeftPoint(landing.panel);
    await displaceToken(token.document, { x: point.x, y: point.y });
  }
  const { publicIdentityOf } = await import("./public-identity.mjs");
  const escape = foundry.utils.escapeHTML;
  const name = (u) => escape(publicIdentityOf(unitActor(u.id), board).name);
  const line = game.i18n.format(landing ? "FGT.Knockback.Pushed" : "FGT.Knockback.Held", {
    unit: name(unit), source: name(from), panels,
  });
  await ChatMessage.create({ content: `<div class="fgt-card"><p>${line}</p></div>` });
  return landing ? { panel: landing.panel } : null;
}

function pushStyle(mover) {
  const spec = mover?.knockback ?? null;
  return {
    direction: spec?.direction ?? "fromCentre",
    sidestepDamages: Boolean(spec?.sidestep?.damage),
  };
}



/* -------------------------------------------------------------------------- */

/**
 * The panels a movement operation traverses, as grid offsets.
 *
 * @param {object} movement
 * @returns {Array<{i: number, j: number}>}
 */
/**
 * Is this "movement" only a change of level or elevation?
 *
 * Foundry counts `elevation` and `level` among `TokenDocument.MOVEMENT_FIELDS`,
 * so assigning a token to a Scene Level arrives at `preMoveToken` as a
 * movement — one whose every waypoint sits on the panel the token is already
 * standing on. Measured against the board's own grid offsets rather than
 * against pixel coordinates, because a level change may nudge `x`/`y` by a
 * sub-panel amount and still not be a step.
 *
 * @param {object} document the `TokenDocument`
 * @param {object} movement
 * @returns {boolean}
 */
function isLevelOnlyChange(document, movement) {
  const path = pathOf(movement);
  if (path.length === 0) return true;

  // The movement's OWN origin, not the document's current position. Whether
  // `document.x` still reports the origin when this is asked depends on
  // whether the move was animated -- an un-animated one has already committed
  // -- and a real step measured against itself looks like no step at all. The
  // whole of `onMove` then returned early: no budget, no turn state, and no
  // knockback for a Unit that walked onto somebody.
  const from = movement?.origin ?? { x: document.x, y: document.y };
  const here = canvas?.grid?.getOffset?.(from);
  if (!here) return false;
  return path.every((p) => p.i === here.i && p.j === here.j);
}

/**
 * @param {object} movement
 * @returns {{i: number, j: number}[]}
 */
function pathOf(movement) {
  const waypoints = movement?.pending?.waypoints?.length
    ? movement.pending.waypoints
    : (movement?.passed?.waypoints ?? []);
  return waypoints.map((w) => canvas.grid.getOffset(w));
}

/**
 * @param {object} movement
 * @returns {number}
 */
function panelsMoved(movement) {
  return movement?.passed?.spaces ?? movement?.passed?.cost ?? 0;
}

/**
 * @param {object} combat
 * @returns {object}
 */
function boardSnapshot(combat) {
  return currentBoard({ moment: moment(combat?.round ?? 1, combat?.system?.globalTurn ?? 0) });
}

/*
 * `movementAllowance(actor)` stood here, exported "for the HUD and any macro
 * that wants to ask without reimplementing the arithmetic", and nothing in
 * `module/`, `test/`, `templates/` or `packs/` ever called it. The HUD does not
 * need it: `apps/hud/turn-panel.mjs` already holds the board's own unit and
 * calls `remainingMovement(u)` on it directly, which is the same arithmetic one
 * layer down and without rebuilding a board snapshot to find a Unit it already
 * has.
 *
 * It is worth recording why it went rather than deleting it quietly. It was
 * repaired during the Asterios audit — it had the same field-blindness
 * `onPreMove` had, reporting MOV 4 for a Servant the board put at 8 — and the
 * repair was correct and reached nobody. A function fixed on a path nobody
 * walks is the same shape as a rule element with no reader: the cost is real
 * and the benefit is zero. `onPreMove` above is where that fix earns its keep.
 */

/**
 * Riding's Passenger Seat on a voluntary drag.
 *
 * The delta comes from the MOVEMENT, because at `moveToken` the document still
 * reports the origin; the carry itself is `engine/passenger-seat.mjs`, which a
 * Riding Attack calls too (#115).
 *
 * @param {object} actor the Servant
 * @param {object} movement
 * @returns {Promise<void>}
 */
async function carryMaster(actor, movement) {
  const from = movement?.origin;
  const to = movement?.destination;
  if (!from || !to || !canvas?.grid) return;
  const origin = canvas.grid.getOffset(from);
  const destination = canvas.grid.getOffset(to);
  await carryMasterAlong({
    servantId: actor.id,
    from: { i: origin.i, j: origin.j },
    to: { i: destination.i, j: destination.j },
  });
}

/**
 * Move a platform's passengers with it.
 *
 * `forced: true`, which is what keeps the carry off their own movement budget
 * and away from movement-triggered effects (Ch. 05): a passenger has not
 * moved, it has been carried, and every rule watching movement cares about the
 * difference. The `fgtForced` option is what makes this hook ignore the moves
 * it is itself making, so a platform cannot recurse into its own passengers.
 *
 * @param {object} actor the platform
 * @param {object} document its token
 * @param {object} movement
 * @returns {Promise<void>}
 */
async function carryPassengers(actor, document, movement) {
  const board = currentBoard();
  const platform = board.units.find((u) => u.id === actor.id);
  if (!platform) return;

  // The delta comes from the MOVEMENT, origin to destination — not from the
  // board's idea of where the platform is now.
  //
  // It used to be `platform.panel − movement.origin`, and `platform.panel` is
  // read from a board snapshot taken inside this hook. At `moveToken` the
  // document has not caught up: it still reports the origin. So the subtraction
  // was origin − origin, the delta was always `{0, 0}`, and this function
  // returned before moving anybody. **Ch. 27's movement linkage had never once
  // carried a passenger** — measured live, with two passengers aboard the
  // Hanging Gardens and the platform moved two panels: both stayed where they
  // were.
  //
  // `origin` and `destination` are both on the operation, both final, and
  // neither depends on document propagation (`TokenMovementOperation`).
  const from = movement?.origin;
  const to = movement?.destination;
  const delta = from && to && canvas?.grid
    ? offsetDelta(canvas.grid.getOffset(from), canvas.grid.getOffset(to))
    : null;
  if (!delta || (delta.i === 0 && delta.j === 0)) return;

  await shiftPlatform(platform, delta, board, [platform.id]);
  void document;
}

/**
 * Move a platform and everyone aboard it by one delta.
 *
 * `skip` is who has already arrived: the PLATFORM when it was dragged itself
 * and its passengers are following, or the DRIVER when she was dragged and the
 * platform is following her.
 *
 * @param {object} platform the platform's snapshot
 * @param {{i: number, j: number}} delta
 * @param {object} board
 * @param {string[]} skip unit ids already at their destination
 * @returns {Promise<void>}
 */
async function shiftPlatform(platform, delta, board, skip = []) {
  const skipped = new Set(skip);
  for (const descriptor of movePlatform(platform, delta, board)) {
    if (skipped.has(descriptor.unitId)) continue;
    const token = canvas.tokens.placeables.find((t) => t.actor?.id === descriptor.unitId)?.document;
    if (!token) continue;
    const point = canvas.grid.getCenterPoint({ i: descriptor.to.i, j: descriptor.to.j });
    // Through `displaceToken`: being carried is a displacement, and submitting
    // it as a walk let Foundry constrain it away in silence (see `io.mjs`).
    await displaceToken(token, {
      x: point.x - canvas.grid.sizeX / 2,
      y: point.y - canvas.grid.sizeY / 2,
    });
  }
}

/**
 * A rider who DRIVES takes the mount, and everyone else aboard it, with her.
 *
 * > *"While Quetz is Riding the Quetzalcoatlus, Quetz's Move and Normal Attack
 * > is replaced with Quetzalcoatlus'."*
 *
 * The mirror of {@link carryPassengers}, and the half that was missing.
 * Ch. 27's linkage was written for a platform that moves *itself* and carries
 * its passengers along; `replacesRiderAction` inverts that — the passenger is
 * the one being dragged, and the platform under her has to follow, or she flies
 * off her own mount and leaves it behind with her Master still on it.
 *
 * @param {object} unit the mover's snapshot
 * @param {object} board
 * @param {object} movement the movement operation
 * @returns {Promise<boolean>} whether the mount was carried, so Passenger Seat
 *   does not move her Master a second time
 */
async function carryDrivenPlatform(unit, board, movement) {
  const { platform, movesAsPlatform } = actionSourceFor(unit, board);
  if (!movesAsPlatform || !platform) return false;

  const from = movement?.origin;
  const to = movement?.destination;
  const delta = from && to && canvas?.grid
    ? offsetDelta(canvas.grid.getOffset(from), canvas.grid.getOffset(to))
    : null;
  if (!delta || (delta.i === 0 && delta.j === 0)) return false;

  // The driver has already arrived; the platform and any other passenger have
  // not.
  await shiftPlatform(platform, delta, board, [unit.id]);
  return true;
}

/**
 * @param {{i: number, j: number}} from
 * @param {{i: number, j: number}} to
 * @returns {{i: number, j: number}}
 */
function offsetDelta(from, to) {
  return { i: to.i - from.i, j: to.j - from.j };
}

/**
 * Run every bounded field's `contact` rules for the units named.
 *
 * The entry half of Ch. 28's axis 4. `runFieldEvents` fires from the Turn
 * boundaries the scheduler owns (`turnStart`, `turnEnd`, `actedTurnEnd`), and
 * a clause that happens *on walking in* has no Turn boundary to wait for —
 * Jack's Mist kills a Normal Human "if they are caught in" it and Poisons an
 * enemy Master "upon contact", neither of which is a thing that happens at the
 * end of anything.
 *
 * Scoped to the units that just moved rather than to everyone inside, so a
 * Servant standing still in the fog is not re-poisoned every time an ally
 * crosses the boundary. Field creation fires its own pass over whoever the
 * shape closed around (`engine/fields.mjs#createField`).
 *
 * @param {string[]} unitIds
 * @param {string[]|null} [fieldIds] only these fields, for an entry pass
 * @returns {Promise<void>}
 */
export async function runContactEvents(unitIds, fieldIds = null) {
  if (!isWarGM()) return;
  if (fieldIds && fieldIds.length === 0) return;
  const { runFieldEvents, stampFieldEntries } = await import("./fields.mjs");
  // WHEN they came in, before anything asks how long they have been here.
  // Ozymandias's Complex kills a Normal Human at the end of the Turn AFTER
  // entering, and only the field knows when that was.
  await stampFieldEntries(unitIds, fieldIds);
  const intents = await runFieldEvents("contact", { unitIds, fieldIds, assumeInside: Boolean(fieldIds) });
  if (intents.length === 0) return;
  await applyIntents(intents, {
    io: worldIO(), canWrite: () => true, isGM: game.user.isGM, source: "field:contact",
  });
  const { fieldEventsIn, postFieldReports } = await import("./field-report.mjs");
  await postFieldReports(fieldEventsIn(intents), { titleKey: "FGT.FieldReport.ContactTitle" });
}

/**
 * Remove the field-tied effects whose field this actor is no longer inside.
 *
 * Membership, not an exit event: the same argument `annotateFields`' sweep
 * makes. This runs on movement because that is when the answer changes for a
 * unit that walks; a field closing under a unit that has not moved is handled
 * by `endField`.
 *
 * @param {object} actor
 * @returns {Promise<void>}
 */
async function dropLeftFieldEffects(actor, document, movement) {
  const tied = actor.effects?.filter?.((e) => e.system?.sourceFieldId) ?? [];
  if (tied.length === 0) return;

  // Membership at the DESTINATION, off the movement payload -- the same
  // correction `enteredFields` records: at `moveToken` the board still places
  // the mover on the panel it left, so asking `currentBoard()` where this unit
  // is standing answers "where it was" and nothing is ever seen to leave.
  // Measured exactly that way: the board stopped reading the Curse the moment
  // the unit stepped out, and the ActiveEffect document stayed on its sheet.
  const board = currentBoard();
  const inside = new Set(fieldsAt(document, movement, board) ?? unitFieldsFrom(board, actor));

  const gone = tied.filter((e) => !inside.has(e.system.sourceFieldId));
  if (gone.length === 0) return;

  // Most end outright. One that its field's action marks `onLeave: ordinary`
  // stays, as the effect it would be anywhere else: Piedra Del Sol's Burn
  // *"is no longer permanent"* once its bearer leaves (ruled 2026-10-02, #65).
  // Its field is still open -- a closing field takes its own in `endField`.
  const { EffectRegistry } = await import("../rules/registry.mjs");
  const fieldsById = new Map((board.fields ?? []).map((f) => [f.id, f]));
  const tick = currentWar()?.system?.globalTurn ?? 0;
  const turnsPerRound = warRule("turnsPerRound");
  const reverting = gone.filter((e) => revertingActionFor(fieldsById.get(e.system.sourceFieldId), e.system.defId));
  const ending = gone.filter((e) => !reverting.includes(e));

  if (reverting.length > 0) {
    await actor.updateEmbeddedDocuments("ActiveEffect", reverting.map((e) => ({
      _id: e.id,
      ...Object.fromEntries(Object.entries(leavePatch(e.system, EffectRegistry.get(e.system.defId), { tick, turnsPerRound }))
        .map(([k, v]) => [`system.${k}`, v])),
    })));
  }
  if (ending.length > 0) await actor.deleteEmbeddedDocuments("ActiveEffect", ending.map((e) => e.id));
}

/**
 * Make an instance that turned ordinary on leaving a field permanent again as
 * its bearer walks back in.
 *
 * > *"…this Burn debuff is permanent as long as the Unit is within the area."*
 *
 * The same Burn, not a second one (ruled 2026-10-02, #65): its field's own
 * turn-end clause would find it present and, Burn not stacking, add nothing --
 * so without this a Unit that stepped out and back would carry an ordinary,
 * cleansable Burn while standing inside.
 *
 * @param {object} actor
 * @param {object} document
 * @param {object} movement
 * @returns {Promise<void>}
 */
async function restoreReenteredFieldEffects(actor, document, movement) {
  const reverted = actor.effects?.filter?.((e) => e.system?.revertedFromField) ?? [];
  if (reverted.length === 0) return;

  const board = currentBoard();
  const inside = new Set(fieldsAt(document, movement, board) ?? unitFieldsFrom(board, actor));
  const fieldsById = new Map((board.fields ?? []).map((f) => [f.id, f]));
  const back = reverted
    .filter((e) => inside.has(e.system.revertedFromField))
    .map((e) => ({ e, action: revertingActionFor(fieldsById.get(e.system.revertedFromField), e.system.defId) }))
    .filter(({ action }) => action);
  if (back.length === 0) return;

  await actor.updateEmbeddedDocuments("ActiveEffect", back.map(({ e, action }) => ({
    _id: e.id,
    ...Object.fromEntries(Object.entries(reentryPatch(e.system, action)).map(([k, v]) => [`system.${k}`, v])),
  })));
}

/**
 * The fields this move ENDS inside, from the movement payload.
 *
 * @param {object} document
 * @param {object} movement
 * @param {object} board
 * @returns {string[]|null} `null` when the payload cannot say
 */
function fieldsAt(document, movement, board) {
  const destination = movement?.destination;
  if (!destination || !canvas?.grid) return null;
  const to = canvas.grid.getOffset({ x: destination.x, y: destination.y });
  return (board.fields ?? []).filter((f) => fieldContains(f, to, board)).map((f) => f.id);
}

/**
 * @param {object} board
 * @param {object} actor
 * @returns {string[]}
 */
function unitFieldsFrom(board, actor) {
  return board.units.find((u) => u.id === actor.id)?.fields ?? [];
}

/**
 * The bounded fields this move CROSSED INTO, as opposed to the ones it stayed
 * inside.
 *
 * "Upon contact" is an entry clause. Firing it for whichever fields the mover
 * ends up standing in would re-poison an enemy Master on every step he takes
 * through the fog, and kill a Civilian who was already dead — the difference
 * between the sheet's rule and a per-panel toll.
 *
 * The origin comes off `movement.origin` rather than off the document, which
 * still reports the destination by the time this hook runs (the same trap
 * `carryPassengers` fell into: its delta was always {0,0}).
 *
 * @param {object} document the TokenDocument, now at its destination
 * @param {object} movement
 * @returns {string[]|null} field ids, or `null` for "no origin, so test them all"
 */
function enteredFields(document, movement) {
  const origin = movement?.origin;
  if (!origin || !canvas?.grid) return null;

  // BOTH ends off the movement payload. Neither the document nor the board can
  // supply the destination here: at `moveToken` the TokenDocument still reports
  // its ORIGIN (the same trap `carryPassengers` fell into, whose delta was
  // therefore always {0,0}), and `currentBoard()` reads the canvas placeables,
  // which lag it further. Measured: taking the destination from the document
  // made `from` and `to` the same panel, so nothing was ever "newly entered"
  // and no contact clause fired at all.
  const destination = movement.destination ?? { x: document.x, y: document.y };
  const from = canvas.grid.getOffset({ x: origin.x, y: origin.y });
  const to = canvas.grid.getOffset({ x: destination.x, y: destination.y });
  const board = currentBoard();

  return (board.fields ?? [])
    .filter((f) => fieldContains(f, to, board) && !fieldContains(f, from, board))
    .map((f) => f.id);
}
