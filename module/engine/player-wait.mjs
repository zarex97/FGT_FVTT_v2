/**
 * @file Whose answer a question waits for, and what is waited for now.
 * @see docs/38-authority.md, docs/23-reactions.md
 *
 * Layer 3. `fgt.gmAnswerPolicy` is the table's choice of what happens to a
 * question whose player is not there:
 *
 *  - `ask`: another connected owner is asked, else the GM, who answers by hand
 *    and is never hurried. It is how a GM stages a board alone.
 *  - `clock`: the question belongs to ONE player, there or not: whoever last
 *    acted with the Unit, else its first owner in the user list. A Faction's
 *    members own all its Units, so ownership alone names no one of them. It waits for them while they are away, for at most
 *    the War's `offlinePauseCap` in all, and then takes the answer that spends
 *    nothing. Nobody answers for them. A Unit no player owns is asked of the GM,
 *    on a clock.
 *
 * `engine/ask.mjs` asks by this, and `engine/await-timeout.mjs` runs a card's
 * clock by it.
 */

import { ownerUserOf, unitActor, currentBoard } from "./board.mjs";
import { warRule, currentWar, isWarGM } from "./war.mjs";
import { veiledFromAttacks } from "../rules/concealment.mjs";
import { publicSpeakerFor, shownName } from "./public-identity.mjs";

/** Whether an absent player's question runs on the clock, not to somebody else. */
export function answersByClock() {
  return game.settings.get("fgt", "gmAnswerPolicy") === "clock";
}

/**
 * Who last acted with each Unit of the War, by Unit id: a move of its token, or
 * an operation asked of the GM for it. Written by the War's GM alone.
 */
const HANDS = "hands";

/**
 * @param {string|null|undefined} unitId
 * @param {string} userId
 */
function noteHand(unitId, userId) {
  if (!unitId || game.users.get(userId)?.isGM !== false || !answersByClock() || !isWarGM()) return;
  const war = currentWar();
  if (!war?.started || war.getFlag("fgt", HANDS)?.[unitId] === userId) return;
  war.setFlag("fgt", HANDS, { [unitId]: userId }).catch((err) => console.error("FGT | Who acts with a Unit:", err));
}

/**
 * The player this Unit's questions belong to, connected or not.
 *
 * @param {object|null} actor
 * @returns {object|null} a User, or `null` for a Unit no player owns
 */
export function playerOf(actor) {
  if (!actor) return null;
  const hand = game.users.get(currentWar()?.getFlag?.("fgt", HANDS)?.[actor.id]);
  if (hand && actor.testUserPermission(hand, "OWNER")) return hand;
  const id = ownerUserOf(actor);
  return id ? game.users.get(id) ?? null : null;
}

/**
 * The player whose return this Unit's question waits for, or `null` when it
 * waits for nobody: under `ask`, with no player, or with the player here.
 *
 * @param {object|null} actor
 * @returns {object|null} a User
 */
export function awayPlayerOf(actor) {
  if (!actor || !answersByClock()) return null;
  const user = playerOf(actor);
  return user && !user.active ? user : null;
}

/**
 * Whether a player answers for this Unit, so the GM's own screen is not turned
 * to it: its player under `clock`, there or not, else any owner who is here.
 *
 * @param {object|null} actor
 * @returns {boolean}
 */
export function playerAnswersFor(actor) {
  if (!actor) return false;
  if (answersByClock()) return playerOf(actor) !== null;
  return game.users.some((u) => u.active && !u.isGM && actor.testUserPermission(u, "OWNER"));
}

/** How long one question may wait for an absent player in all, in milliseconds. */
export function awayCapMs() {
  return Math.max(0, Number(warRule("offlinePauseCap")) || 0) * 1000;
}

/* -------------------------------------------------------------------------- */
/*  What everybody reads: "Waiting for Ana (offline)"                          */
/* -------------------------------------------------------------------------- */

/**
 * The absences the GM's client waits out for questions that are on no card.
 * A card says its own (`await-timeout.mjs#countdownFor`).
 *
 * @type {Map<string, {userId: string, until: number}>}
 */
const waits = new Map();

/** What the GM's client last said it waits for, on every other client. @type {Array<{userId: string, until: number}>} */
let heard = [];

/** @returns {Array<{userId: string, until: number}>} */
export function absencesWaited() {
  return game.user?.isGM ? [...waits.values()] : heard;
}

async function tellWaits() {
  Hooks.callAll("fgtWaitsChanged");
  const { FGTSocket } = await import("../net/socket.mjs");
  FGTSocket.broadcast("offlineWaits", { waits: [...waits.values()] });
}

/**
 * Wait until this player is back, for `ms` at most.
 *
 * @param {object} user
 * @param {number} ms
 * @returns {Promise<boolean>} whether they came back
 */
export async function untilBack(user, ms) {
  if (user.active) return true;
  if (ms <= 0) return false;
  const id = foundry.utils.randomID();
  waits.set(id, { userId: user.id, until: Date.now() + ms });
  void tellWaits();
  try {
    return await new Promise((resolve) => {
      const hook = Hooks.on("userConnected", (who, active) => {
        if (active && who.id === user.id) done(true);
      });
      const timer = setTimeout(() => done(false), ms);
      const done = (back) => {
        clearTimeout(timer);
        Hooks.off("userConnected", hook);
        resolve(back);
      };
    });
  } finally {
    waits.delete(id);
    void tellWaits();
  }
}

/**
 * Hear what the GM's client waits for, and tell a client that has just come;
 * on the GM's, note who acts with which Unit. Bound on every client.
 */
export function attachWaits() {
  Hooks.on("fgtOperation", (payload, userId) => {
    noteHand(payload?.attackerId ?? payload?.actorId ?? payload?.unitId ?? payload?.respondingUnitId, userId);
  });
  Hooks.on("updateToken", (token, changes, _options, userId) => {
    if ("x" in changes || "y" in changes) noteHand(token.actorId, userId);
  });
  Hooks.on("fgt.offlineWaits", (payload) => {
    if (game.user?.isGM) return;
    heard = payload?.waits ?? [];
    Hooks.callAll("fgtWaitsChanged");
  });
  Hooks.on("userConnected", (user, active) => {
    if (game.user?.isGM) {
      if (active && waits.size > 0) void tellWaits();
      return;
    }
    // Nobody is left who waits: the GM's client took its questions with it.
    if (!active && user.isGM && heard.length > 0) {
      heard = [];
      Hooks.callAll("fgtWaitsChanged");
    }
  });
}

/* -------------------------------------------------------------------------- */
/*  What was decided for somebody who was not there                            */
/* -------------------------------------------------------------------------- */

/** A length of time as a card says it: "5 minutes", "90 seconds". */
function spoken(ms) {
  const seconds = Math.round(ms / 1000);
  if (seconds === 60) return game.i18n.localize("FGT.Await.Minute");
  return seconds % 60 === 0
    ? game.i18n.format("FGT.Await.Minutes", { count: seconds / 60 })
    : game.i18n.format("FGT.Await.Seconds", { count: seconds });
}

/**
 * Say on a card that an answer was taken for a Unit nobody answered for.
 *
 * To the table by the Unit's public name; of a concealed Unit only to those who
 * may know it is asked anything.
 *
 * @param {object|null} actor
 * @param {"declined"|"hit"|"unanswered"|"late"} what `late`: its player was there and let the clock run out
 * @returns {Promise<void>}
 */
export async function sayTakenFor(actor, what) {
  if (!actor) return;
  const board = currentBoard();
  const unit = (board.units ?? []).find((u) => u.id === actor.id);
  const whisper = unit && veiledFromAttacks(unit)
    ? game.users.filter((u) => u.isGM || actor.testUserPermission(u, "OWNER")).map((u) => u.id)
    : [];
  const key = { declined: "FGT.Await.DeclinedAway", hit: "FGT.Await.HitAway", unanswered: "FGT.Await.DeclinedUnanswered", late: "FGT.Await.DeclinedLate" }[what];
  await ChatMessage.create({
    content: `<div class="fgt-card"><p>${game.i18n.format(key, {
      name: foundry.utils.escapeHTML(shownName(unitActor(actor.id) ?? actor, board)), time: spoken(awayCapMs()),
    })}</p></div>`,
    speaker: publicSpeakerFor(actor, board),
    whisper,
  });
}

/* -------------------------------------------------------------------------- */
/*  The questions on the GM's own screen                                       */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {object} GMQuestion
 * @property {string} id
 * @property {string} title what the window is called, for the GM
 * @property {string} publicTitle what a player may read of it: never a Unit's or an ability's name
 * @property {string} kind the prompt's kind (`apps/prompt.mjs`)
 * @property {boolean} mustAnswer whether only a person can answer it
 * @property {number|null} until when it is answered without them, or `null` for never
 */

/** @type {Map<string, GMQuestion>} */
const questions = new Map();

/** The questions this GM's client is asking its own GM. @returns {GMQuestion[]} */
export function gmQuestions() {
  return [...questions.values()];
}

/**
 * Hold a question as open while `work` runs. `fgtGMQuestion` is raised as it
 * opens and as it closes: `(question, open)`.
 *
 * @template T
 * @param {GMQuestion} question
 * @param {() => Promise<T>} work
 * @returns {Promise<T>}
 */
export async function whileAsking(question, work) {
  questions.set(question.id, question);
  Hooks.callAll("fgtGMQuestion", question, true);
  try {
    return await work();
  } finally {
    questions.delete(question.id);
    Hooks.callAll("fgtGMQuestion", question, false);
  }
}
