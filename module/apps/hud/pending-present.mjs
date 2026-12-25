/**
 * @file What the pending-decisions window lists, and in what order.
 * @see docs/23-reactions.md, docs/34-action-bar.md
 *
 * Pure. The app scans the chat log and reads the flags; this decides what is
 * shown, so the ordering and the ownership rule are testable without Foundry —
 * the same split `hud/present.mjs` uses for the action bar.
 *
 * The problem it exists for: an AoE attack already fans out to one ladder PER
 * DEFENDER. Own four units, have a Noble Phantasm catch three, and there are
 * three prompts in a scrolling log, each with a clock, and Ch. 23's default on
 * expiry is the option that spends nothing. Nothing answered "what is the game
 * waiting for me to do?"
 */

import { formatCountdown } from "../../rules/await-policy.mjs";

/**
 * Prompt kinds mapped to the localisation keys **the cards already use**.
 *
 * Reused rather than reinvented, so the window and the card can never call the
 * same rung two different things.
 */
const LABELS = Object.freeze({
  reaction: "FGT.Prompt.reaction",
  counter: "FGT.Prompt.counter",
  luckCheck: "FGT.Prompt.luckCheck",
  acceptOrEscape: "FGT.Prompt.acceptOrEscape",
  commandSpell: "FGT.Prompt.commandSpell",
});

/**
 * The rows this viewer should see, soonest deadline first.
 *
 * A row survives when the viewer owns the unit being asked, when the viewer is
 * the GM (who answers for absent players through Ch. 23's "decide for them"), or
 * when the viewer has a Command Spell to spend into the exchange — Ch. 33's
 * interrupt is the one decision that is yours on somebody else's rung.
 *
 * @param {object[]} entries already read off the messages by the app
 * @param {{id: string, isGM?: boolean}} viewer
 * @returns {Array<object>}
 */
export function pendingRowsFor(entries, viewer) {
  const rows = [];
  for (const e of entries ?? []) {
    const mine = e.owned || Boolean(viewer?.isGM);
    const spells = e.commandSpells ?? 0;
    if (!mine && spells === 0) continue;

    // A rung that is not the viewer's, surfaced only because they may spend
    // into it, is labelled for what it actually offers them.
    const kind = mine ? e.kind : "commandSpell";
    rows.push({
      messageId: e.messageId,
      unitId: e.unitId,
      unitName: e.unitName,
      unitImg: e.unitImg,
      kind,
      label: LABELS[kind] ?? "FGT.Prompt.reaction",
      // "Waiting for Ana (offline)" says more than the kind of a question nobody
      // can answer now.
      offline: e.offline ?? null,
      countdown: e.countdown ?? null,
      expired: (e.countdown?.ms ?? null) === 0,
      // Whether this viewer is the one waited for. A GM reads the whole table's
      // questions and is waited for on those of a Unit no player answers for.
      forYou: viewer?.isGM ? Boolean(e.gmAnswers) : !(mine && e.offline),
      isCounter: kind === "counter",
      commandSpells: spells,
    });
  }

  return soonestFirst(rows);
}

/**
 * The rows of questions that are on no card: what the GM is asked on their own
 * screen, for the GM, and whose return a question waits for, for everybody.
 *
 * @param {object} seen
 * @param {Array<{title: string, until: number|null}>} seen.questions
 * @param {Array<{text: string, until: number}>} seen.waits
 * @param {number} now
 * @returns {object[]}
 */
export function noteRowsFor({ questions, waits }, now) {
  const row = (text, until) => {
    const ms = until === null ? null : Math.max(0, until - now);
    return { text, countdown: ms === null ? null : { ms, label: formatCountdown(ms) }, expired: ms === 0 };
  };
  return [...questions.map((q) => ({ ...row(q.title, q.until), forYou: true })), ...waits.map((w) => row(w.text, w.until))];
}

/**
 * @param {object[]} rows
 * @returns {object[]}
 */
export function soonestFirst(rows) {
  // Soonest clock first; anything without one goes last. A player with three
  // prompts and four seconds left on one of them should not have to find it.
  return rows.sort((a, b) => (a.countdown?.ms ?? Infinity) - (b.countdown?.ms ?? Infinity));
}
