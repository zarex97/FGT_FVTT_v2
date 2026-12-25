/**
 * @file The turn panel — budget pips, compulsion warnings, and the End Turn gate.
 * @see docs/19-action-economy.md, docs/34-action-bar.md
 *
 * Layer 4. Reads snapshots and the budget flag; every write goes through the
 * engine.
 *
 * No longer an application of its own. It is the right-hand segment of
 * `hud/action-bar.mjs`, so this module supplies a context builder and three
 * handlers and the bar does the rendering.
 *
 * The whole point of this panel is the third section. Compulsions are
 * turn-scoped constraints (D18.4), so a player can only discover they have
 * violated one *after* committing the actions that violated it. Showing them
 * from the moment they apply — rather than as an error when End Turn is
 * clicked — is what turns a frustrating rule into a legible one.
 */

import * as budget from "../../engine/budget.mjs";
import { remainingMovement, effectiveMov, segmentCheck } from "../../rules/movement.mjs";
import { currentBoard, currentMoment, faction as factionById } from "../../engine/board.mjs";
import { shownName } from "../../engine/public-identity.mjs";
import { warRule, currentWar, isTurnOpening } from "../../engine/war.mjs";
import { endTurnVoices, mayEndTurn, unmetFor } from "../../engine/end-turn.mjs";

/**
 * The turn panel's context: the acting faction, its budget, and the End Turn
 * gate with the compulsions that block it.
 *
 * This used to be `TurnHUD._prepareContext` on an `ApplicationV2` of its own.
 * The panel is now the right-hand segment of `hud/action-bar.mjs` rather than
 * a second floating window, so the logic is a function and the rendering
 * belongs to the bar. Nothing about WHAT it computes changed.
 *
 * It stays FACTION-scoped while the rest of the bar is unit-scoped: the End
 * Turn gate is about the faction's whole budget, not about whichever token
 * happens to be selected. Adjacency is not merging.
 *
 * @returns {Promise<object>}
 */
export async function turnContext() {
  const combat = currentWar();
  const factionId = actingFaction(combat);
  const board = currentBoard();
  const units = factionUnits(factionId, board);
  const verdict = budget.endTurnVerdict(combat, factionId, board.units ?? []);

  return {
    active: Boolean(combat?.started),
    factionName: factionLabel(combat, factionId),
    factionColor: factionById(factionId)?.color ?? null,
    round: combat?.round ?? 1,
    // Which faction's turn this is within the Round -- NOT the ◈ tick. The
    // two were the same field, so a two-faction match on Round 1 announced
    // "Turn 2 of 3" using the monotonic tick and the ◈ constant.
    turn: combat?.turnPosition?.position ?? 0,
    turnsThisRound: combat?.turnPosition?.total ?? 0,
    // The ◈ tick, shown separately because every duration in the game is
    // quoted in it and a player reading "Burn 3◈" needs to see it somewhere.
    tick: combat?.system?.globalTurn ?? 0,
    turnsPerRound: turnsPerRound(),
    rows: budget.rows(combat, factionId),
    units: units.map((u) => ({
      id: u.id,
      name: shownName(u),
      moved: Boolean(u.turnState?.moved),
      attacked: Boolean(u.turnState?.attacked),
      movementLeft: remainingMovement(u),
      mov: effectiveMov(u),
      // Why the move button is unavailable, when it is -- Riding's second
      // segment waiting on an attack is the case a player cannot guess.
      moveBlocked: segmentCheck(u),
    })),
    unmet: unmetFor(verdict.unmet, board),
    canEndTurn: verdict.ok,
    // Who has said the Turn may end and who has not, to everybody: the other
    // side waits for them too.
    endTurnWaits: endTurnLine(combat),
    isMyTurn: mayEndTurn(combat, game.user),
    // The GM's door to THIS War's rules (`apps/war-rules.mjs`): the War of the
    // scene on screen, and no other.
    canEditRules: Boolean(game.user?.isGM && combat),

    // Turn order, with the delay each faction has declared. Shown to
    // everybody: Delay is a public declaration, and a player deciding whether
    // to delay needs to see who they would end up behind.
    order: turnOrderRows(combat),
    delay: combat?.system?.delays?.[factionId] ?? 0,
    // Delaying past the last pending faction does nothing, so the choices
    // stop there rather than offering a number with no effect.
    delayChoices: delayChoices(combat, factionId),
  };
}

/**
 * One line for whose Turn it is, and whether it is this viewer's to end.
 *
 * @param {object|null} combat
 * @returns {{text: string, mine: boolean}|null} `null` while no War runs
 */
export function turnLineOf(combat) {
  if (!combat?.started) return null;
  if (isTurnOpening(combat)) return { text: game.i18n.localize("FGT.HUD.TurnOpening"), mine: false };
  const mine = !game.user.isGM && mayEndTurn(combat, game.user);
  const clock = game.i18n.format("FGT.HUD.TurnOfRound", {
    turn: combat.turnPosition?.position ?? 0, turnsThisRound: combat.turnPosition?.total ?? 0, round: currentMoment().round ?? 1,
  });
  const whose = mine
    ? game.i18n.localize("FGT.HUD.YourTurn")
    : game.i18n.format("FGT.HUD.TheirTurn", { faction: factionLabel(combat, actingFaction(combat)) });
  return { text: `${whose} ${clock}`, mine };
}

/**
 * The panel's controls, for the bar to spread into its own `actions`.
 *
 * Plain functions rather than static privates: they never used `this`, and the
 * application that owns them is now the bar.
 */
export const TURN_ACTIONS = Object.freeze({
  endTurn: onEndTurn,
  panTo: onPanTo,
  delay: onDelay,
  warRules: onWarRules,
});

/** @param {PointerEvent} _event */
async function onWarRules(_event) {
  const { WarRulesApp } = await import("../war-rules.mjs");
  WarRulesApp.open();
}

/** @param {PointerEvent} _event */
async function onEndTurn(_event) {
  const combat = currentWar();
  const factionId = actingFaction(combat);
  const verdict = budget.endTurnVerdict(combat, factionId, currentBoard().units ?? []);
  if (!verdict.ok) {
    // Belt and braces: the button is already disabled, but a stale render
    // must not be able to skip the gate.
    ui.notifications.warn(unmetFor(verdict.unmet, currentBoard())[0].message);
    return;
  }
  await combat.nextTurn();
}

/**
 * Declare `Delay+X`.
 *
 * Proxied through the GM like every other write to the Combat document: no
 * player owns it, and the authorizer checks the faction is theirs.
 *
 * @param {PointerEvent} _event
 * @param {HTMLElement} target
 */
async function onDelay(_event, target) {
  const combat = currentWar();
  const factionId = actingFaction(combat);
  const positions = Number(
    target.closest(".fgt-hud__delay")?.querySelector("select")?.value ?? 0,
  );

  const { FGTSocket } = await import("../../net/socket.mjs");
  try {
    await FGTSocket.request("delayTurn", { combatId: combat.id, factionId, positions });
  } catch (err) {
    ui.notifications.error(err.message);
  }
}

/**
 * @param {PointerEvent} _event
 * @param {HTMLElement} target
 */
function onPanTo(_event, target) {
  const id = target.dataset.unitId;
  const placed = canvas.tokens?.placeables.find((t) => t.actor?.id === id);
  if (placed) canvas.animatePan({ x: placed.center.x, y: placed.center.y });
}

/* -------------------------------------------------------------------------- */

/**
 * @param {object} combat
 * @returns {string|null}
 */
function actingFaction(combat) {
  return combat?.actingFactionId ?? null;
}

/**
 * @param {object} combat
 * @param {string|null} factionId
 * @returns {string}
 */
function factionLabel(combat, factionId) {
  // The slot's OWN name. This read `combat.combatant`, the combatant acting
  // now, so the order strip named every slot after whoever's Turn it was
  // ("Faction 2 · Faction 2 · Faction 2"). An order entry is a faction id, or
  // a combatant id for the GM's slot; only the header asks with no id, during
  // the GM's own Turn.
  if (!factionId) return combat?.combatant?.name ?? game.i18n.localize("FGT.HUD.NoFaction");
  return factionById(factionId)?.name ?? combat?.combatants?.get?.(factionId)?.name ?? factionId;
}

/**
 * @param {string|null} factionId
 * @param {object} [board]
 * @returns {object[]} unit snapshots
 */
function factionUnits(factionId, board = currentBoard()) {
  if (!factionId) return [];
  // The BOARD's Units, not bare snapshots: a compulsion is positional and only
  // the board pass annotates it, so a bare snapshot carried none and the End
  // Turn gate never saw Hatred of Achilles (#190).
  return (board.units ?? []).filter((u) => u.factionId === factionId);
}

/**
 * "Ana has ended the Turn. Waiting for Leo.", while one of them has not.
 *
 * @param {object|null} combat
 * @returns {string|null}
 */
function endTurnLine(combat) {
  const { confirmed, awaited } = endTurnVoices(combat);
  if (confirmed.length === 0 || awaited.length === 0) return null;
  // fgt-name-ok: the people at the table, not Units
  const names = (users) => new Intl.ListFormat(game.i18n.lang ?? "en").format(users.map((u) => u.name));
  return game.i18n.format("FGT.EndTurn.Waiting", { said: names(confirmed), waited: names(awaited) });
}

/**
 * @returns {number}
 */
function turnsPerRound() {
  return warRule("turnsPerRound") || 3;
}

/**
 * The effective turn order, as rows the template can render.
 *
 * `system.turnOrder` is already the order after Delay — the document derives it
 * rather than mutating the roll — so this only labels it.
 *
 * @param {object} combat
 * @returns {Array<{id: string, name: string, acted: boolean, active: boolean, delay: number}>}
 */
export function turnOrderRows(combat) {
  const order = combat?.system?.turnOrder ?? [];
  const taken = new Set(combat?.system?.takenThisRound ?? []);
  const delays = combat?.system?.delays ?? {};
  const active = actingFaction(combat);

  return order.map((id) => ({
    id,
    name: factionLabel(combat, id),
    acted: taken.has(id),
    active: id === active,
    delay: delays[id] ?? 0,
  }));
}

/**
 * How far this faction could usefully delay.
 *
 * The panel's faction is the one whose Turn it is, and its Delay applies to
 * next Round's opening order (#82): it can go as far as the last faction, never
 * past the GM. Counted from the whole order, not from who is still to act this
 * Round, which is no longer the order it moves in.
 *
 * @param {object} combat
 * @param {string|null} factionId
 * @returns {number[]}
 */
function delayChoices(combat, factionId) {
  const max = Math.max(0, (combat?.system?.baseOrder ?? []).length - 1);
  if (!factionId || max === 0) return [];
  return Array.from({ length: max + 1 }, (_, n) => n);
}
