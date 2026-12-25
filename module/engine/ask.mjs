/**
 * @file Routing a question to the player whose Unit it is about.
 * @see docs/38-authority.md, docs/23-reactions.md
 *
 * Layer 3. A GM-run resolution must not put a Servant's decision in the GM's
 * hands when the Servant belongs to somebody: almost everything the engine asks
 * — a reaction, a Luck Check offer, which abilities to copy, which allies to
 * bring aboard the Hanging Gardens — is the owner's call and is *resolved* on
 * the arbitrating client.
 *
 * This lived as a private function inside `engine/attack.mjs` and was copied
 * once into `apps/copy-dialog.mjs`; five more callers found the owner for
 * themselves. There is one door now, because whom a question goes to when its
 * player is away is a rule of its own (`engine/player-wait.mjs`).
 */

import { warRule } from "./war.mjs";
import { answersByClock, playerOf, awayCapMs, untilBack, sayTakenFor, whileAsking } from "./player-wait.mjs";

/** How long a person who is there has for a question that is on no card. */
const CLOCK_MS = 120_000;
/** A Luck Check has the War's own time for one, on a card or in a window. */
const clockOf = (spec) => (spec.kind === "luckCheck" ? Number(warRule("interruptTimeout")) * 1000 || CLOCK_MS : CLOCK_MS);
/** How long after a question that must be answered is closed it is asked again. */
const AGAIN_MS = 2_000;

/**
 * @typedef {object} AskOptions
 * @property {(() => boolean)|null} [owed] for a question with no "declined" (an
 *   opening choice, a copy's picks): whether the answer is still owed. Under
 *   `clock` it has no clock, is asked again when closed, and falls to the GM
 *   when its player stays away.
 * @property {string|null} [publicTitle] what a player may read about it while
 *   the GM is asked. Never a Unit's or an ability's name.
 */

/**
 * Ask the player who owns this actor, or answer it here when nobody does.
 *
 * `FGTSocket.ask` is the primitive, and it short-circuits to a local dialog
 * when the owner *is* this client. Whom it goes to when the owner is not there
 * is the world's `gmAnswerPolicy` (`engine/player-wait.mjs`): under `ask`
 * another connected owner, else whoever is arbitrating, because refusing
 * outright would make the ability unusable in solo prep.
 *
 * A timeout, a dismissal or an owner who stays away resolves to **null**, and
 * every caller reads that as "declined" rather than as an error: a player
 * closing a window is the most common outcome of asking a question, and the
 * resolution must not stall because somebody walked away.
 *
 * @param {object|null} actor an Actor document
 * @param {object} spec a prompt spec (`module/apps/prompt.mjs`)
 * @param {AskOptions} [options]
 * @returns {Promise<unknown>} the answer, or `null` for a decline
 */
export async function askOwner(actor, spec, options = {}) {
  if (answersByClock()) return askByClock(actor, spec, options);
  const owner = game.users.find((u) => u.active && !u.isGM && actor?.testUserPermission(u, "OWNER"));
  if (!owner) return askHere(spec, options);
  return askUser(owner, actor, spec);
}

/** One ask of one connected user. A failure of any kind is a decline. */
async function askUser(user, actor, spec) {
  try {
    const { FGTSocket } = await import("../net/socket.mjs");
    return await FGTSocket.ask(user.id, spec);
  } catch (err) {
    // fgt-name-ok: console text for the GM and the developer
    console.warn(`FGT | ${actor?.name}'s window prompt was not answered:`, err);
    return null;
  }
}

/**
 * Ask on this client's own screen. A GM's is announced while it is open, for
 * the pending panel and for whoever must fetch the GM (`fgtGMQuestion`).
 *
 * @param {object} spec
 * @param {AskOptions & {ms?: number|null, onExpiry?: () => void}} options `ms` withdraws it after that long
 * @returns {Promise<unknown>}
 */
async function askHere(spec, { owed = null, publicTitle = null, ms = null, onExpiry = null } = {}) {
  const { FGTSocket } = await import("../net/socket.mjs");
  const id = foundry.utils.randomID();
  const work = async () => {
    const timer = ms === null ? null : setTimeout(() => {
      onExpiry?.();
      void FGTSocket.withdrawOwn(id);
    }, ms);
    try {
      return await FGTSocket.ask(game.user.id, spec, { askId: id });
    } catch (err) {
      console.warn("FGT | A prompt here was not answered:", err);
      return null;
    } finally {
      clearTimeout(timer);
    }
  };
  if (!game.user.isGM) return work();
  return whileAsking({
    id, kind: spec.kind, mustAnswer: Boolean(owed), until: ms === null ? null : Date.now() + ms,
    title: spec.title ?? game.i18n.localize(`FGT.Prompt.${spec.kind}`),
    publicTitle: publicTitle ?? game.i18n.localize("FGT.Prompt.PublicTitle"),
  }, work);
}

/** Whether this answer is nothing: a closed window, or a panel pick cancelled at once. */
const dismissed = (spec, answer) => answer === null || answer === undefined
  || (spec.kind === "pickPanels" && !(answer.panels?.length > 0));

/**
 * The `clock` policy: the Unit's own player and nobody else, waited for while
 * they are away. A Unit with no player is asked of the GM, on a clock.
 *
 * @param {object|null} actor
 * @param {object} spec
 * @param {AskOptions} options
 * @returns {Promise<unknown>}
 */
async function askByClock(actor, spec, options) {
  const { owed = null } = options;
  let mine = playerOf(actor);
  let left = clockOf(spec);
  let away = awayCapMs();
  for (;;) {
    if (!mine) {
      let expired = false;
      const answer = await askHere(spec, { ...options, ms: owed ? null : clockOf(spec), onExpiry: () => { expired = true; } });
      if (expired) await sayTakenFor(actor, "unanswered");
      if (!owed || !dismissed(spec, answer)) return answer;
    } else {
      const from = Date.now();
      if (!mine.active) {
        const back = await untilBack(mine, away);
        away -= Date.now() - from;
        if (back) continue;
        // Nothing can be taken for them: the Host's GM is asked instead.
        if (owed) { mine = null; continue; }
        await sayTakenFor(actor, "declined");
        return null;
      }
      const answer = await askAttentive(mine, actor, spec, owed ? null : left);
      left -= Date.now() - from;
      // An owed one has no clock to run out: it waits for them again.
      if (answer === LEFT && (owed || left > 0)) continue;
      if (answer === LATE || answer === LEFT) {
        await sayTakenFor(actor, "late");
        return null;
      }
      if (!owed || !dismissed(spec, answer)) return answer;
    }
    await new Promise((resolve) => setTimeout(resolve, AGAIN_MS));
    if (!owed()) return null;
  }
}

/** The answer of a player who went away with the question open. */
const LEFT = Symbol("left");
/** ...and of one who was there and let the clock run out. */
const LATE = Symbol("late");

/** One ask that ends when its player leaves. */
async function askAttentive(user, actor, spec, timeout) {
  const { FGTSocket } = await import("../net/socket.mjs");
  try {
    return await FGTSocket.ask(user.id, spec, { timeout, whilePresent: true });
  } catch (err) {
    if (err.code === "USER_LEFT" || err.code === "USER_OFFLINE") return LEFT;
    if (err.code === "TIMEOUT") return LATE;
    // fgt-name-ok: console text for the GM and the developer
    console.warn(`FGT | ${actor?.name}'s window prompt was not answered:`, err);
    return null;
  }
}

/**
 * Ask the player who owns this actor to pick from a list.
 *
 * The `choose` prompt (`apps/prompt.mjs`), routed to the owner like every other
 * question -- so a Skill that runs on the GM (`OPERATIONS.useSkill`) puts its
 * player's decision on that player's screen rather than on the GM's: the
 * roll-table wildcard, a `choose` phase, the shape and targets of a cooldown
 * reduction, a summon's type, a duel's consent (#130).
 *
 * @param {object} actor whose decision it is
 * @param {{title: string, hint?: string, count: number, min?: number, options: object[]}} spec
 *   what `ChoiceDialog.pick` takes; it crosses a socket, so plain data only
 * @param {AskOptions} [options]
 * @returns {Promise<string[]|null>} the ids picked, or `null` for a decline
 */
export async function chooseFor(actor, spec, options) {
  return askOwner(actor, { kind: "choose", ...spec }, options);
}
