/**
 * @file Ending a Turn: every player of the Faction who is there says so.
 * @see docs/25-turn-order-and-scheduler.md
 *
 * Layer 3. Any one player of a Faction used to end the Turn for all of them,
 * from their own client. Now a press is a word, kept on the War by the GM's
 * client, and the Turn ends on the last one's. Whoever is not connected is not
 * waited for.
 *
 * The GM's client ends the Turn, so with none running the War a Turn does not
 * end at all: the boundary (`engine/scheduler-hooks.mjs`) runs there, and a Turn
 * passed without it lost its expiries and its upkeep.
 */

import * as budget from "./budget.mjs";
import { currentBoard, faction, factionOfUser, turnKeyOf } from "./board.mjs";
import { isWarGM, isTurnOpening } from "./war.mjs";
import { shownNameById } from "./public-identity.mjs";

/** The flag on the Combat: who has said the Turn may end, and which Turn. */
const FLAG = "endTurn";
/** A page that is loading again is not a player who left. */
const LEFT_MS = 10_000;

/**
 * Who has confirmed the end of the Turn that is running, and who is waited for.
 *
 * @param {object|null} combat
 * @returns {{confirmed: object[], awaited: object[]}} Users
 */
export function endTurnVoices(combat) {
  const said = combat?.getFlag?.("fgt", FLAG);
  const ids = said && said.key === turnKeyOf(combat) ? said.userIds ?? [] : [];
  const members = (faction(combat?.actingFactionId, combat)?.userIds ?? []).map((id) => game.users.get(id)).filter((u) => u?.active && !u.isGM);
  return {
    confirmed: ids.map((id) => game.users.get(id)).filter(Boolean),
    awaited: members.filter((u) => !ids.includes(u.id)),
  };
}

/** Whether this user may speak for the Faction whose Turn it is. */
export function mayEndTurn(combat, user) {
  const acting = combat?.actingFactionId ?? null;
  if (!acting || !user) return false;
  if (user.isGM || factionOfUser(user.id)?.id === acting) return true;
  // A player handed one Unit with no seat on the roster takes its Turn.
  return game.actors.some((a) => a.system?.factionId === acting && a.testUserPermission(user, "OWNER"));
}

/**
 * What keeps a Turn from ending, as this client's user may read it.
 *
 * The gate reads the whole board, so a choice the OTHER side owes (Karna's
 * opening effect, Scáthach's copies) blocks this side's Turn too, and its
 * message named that Unit and its Skill: Player1 read *"Scáthach must pick the
 * two Skills Wisdom of Dún Scáith copies"* about a Lancer whose True Name was
 * hidden (Heracles audit, #256). A Unit the viewer does not own is named as
 * every card names it, and the Skill is left out.
 *
 * @param {object[]} unmet
 * @param {object|null} [board]
 * @returns {object[]}
 */
export function unmetFor(unmet, board = currentBoard()) {
  return (unmet ?? []).map((w) => (globalThis.game?.actors?.get?.(w.unitId)?.isOwner ?? true)
    ? w
    : { ...w, effect: null, message: game.i18n.format("FGT.HUD.UnmetOther", { name: shownNameById(w.unitId, board) }) });
}

/** One word at a time: two last words together would end two Turns. */
let last = Promise.resolve();
const inTurn = (work) => (last = last.catch(() => {}).then(work));

/**
 * A player's word that the Turn may end. On the GM's client.
 *
 * @param {object} combat
 * @param {string} userId
 * @returns {Promise<{ended: boolean, unmet: object[]}>}
 */
export function confirmEndTurn(combat, userId) {
  const key = turnKeyOf(combat);
  return inTurn(async () => {
    // The Turn they meant has ended while this waited.
    if (turnKeyOf(combat) !== key) return { ended: false, unmet: [] };
    // Two boundaries never run at once: this Turn ends once it has opened.
    if (isTurnOpening(combat)) return { ended: false, unmet: [{ message: game.i18n.localize("FGT.EndTurn.Opening") }] };
    const verdict = budget.endTurnVerdict(combat, combat.actingFactionId, currentBoard().units ?? []);
    if (!verdict.ok) return { ended: false, unmet: verdict.unmet };
    const said = combat.getFlag("fgt", FLAG);
    const userIds = [...new Set([...(said?.key === key ? said.userIds : []), userId])];
    await combat.setFlag("fgt", FLAG, { key, userIds });
    return { ended: await endWhenAllSaid(combat), unmet: [] };
  });
}

/**
 * End the Turn if somebody has said so and nobody who is there has not.
 *
 * @param {object} combat
 * @param {object|null} [left] the player whose leaving asks it: nobody pressed, so a card says why it ends
 */
async function endWhenAllSaid(combat, left = null) {
  const { confirmed, awaited } = endTurnVoices(combat);
  if (confirmed.length === 0 || awaited.length > 0) return false;
  if (!budget.endTurnVerdict(combat, combat.actingFactionId, currentBoard().units ?? []).ok) return false;
  if (left) {
    await ChatMessage.create({
      content: `<div class="fgt-card"><p>${game.i18n.format("FGT.EndTurn.LeftLast", { name: foundry.utils.escapeHTML(left.name) })}</p></div>`,
    });
  }
  await combat.nextTurn();
  return true;
}

/** Once a player has stayed away a moment, those who are left may be enough. */
export function attachEndTurn() {
  Hooks.on("userConnected", (user, active) => {
    if (active || user.isGM || !game.user?.isGM) return;
    setTimeout(() => {
      if (user.active) return;
      for (const combat of game.combats) {
        if (combat.started && isWarGM(combat)) inTurn(() => endWhenAllSaid(combat, user)).catch((err) => console.error("FGT | End Turn:", err));
      }
    }, LEFT_MS);
  });
}
