/**
 * @file The GM's slot, played by the program.
 * @see docs/25-turn-order-and-scheduler.md, module/engine/form-range.mjs
 *
 * Layer 3. Under `fgt.gmAnswerPolicy` = `clock` nobody drives the last Turn of
 * a Round: each Unit the GM controls (a form he took, and its summons) makes its
 * Normal Attack on the nearest, its defenders are asked as by any other, and the slot ends. It uses no
 * Skill. Under `ask` the GM plays the slot by hand.
 */

import { currentWar, isWarGM } from "./war.mjs";
import { currentBoard, turnKeyOf, unitActor } from "./board.mjs";
import { answersByClock } from "./player-wait.mjs";
import { nearestTo, inReach } from "./form-range.mjs";
import { gmControlled } from "../rules/control.mjs";
import { nearestUnits } from "../rules/compulsion.mjs";
import { veiledFromAttacks } from "../rules/concealment.mjs";
import { inAttackRangeBetween, occupiedPanels } from "../domain/geometry.mjs";
import { processOpenIn } from "./combat-process.mjs";
import { publicSpeakerFor, shownName } from "./public-identity.mjs";

/** When this War's slot began to be played, so a reload knows its own Attacks. */
const FLAG = "gmSlot";
const POLL_MS = 500;
/** How long a boundary that opens a slot may take before a load stops waiting for it. */
const OPENING_MS = 10_000;

/** The slots this client is playing. */
const playing = new Set();

const isSlot = (combat) => Boolean(combat?.started && combat.combatant?.system?.isGM);

/**
 * Play the GM's slot of this War, if it is running and nobody plays it yet.
 *
 * Called when the slot begins, and when a GM's client loads into one: what each
 * Unit has done is read off its own Turn record, so an Attack is made once.
 *
 * @param {object|null} combat
 * @returns {Promise<void>}
 */
export async function playGmSlot(combat) {
  if (!isSlot(combat) || !answersByClock() || !isWarGM(combat)) return;
  const key = turnKeyOf(combat);
  if (playing.has(key)) return;
  playing.add(key);
  const still = () => game.combats.get(combat.id) === combat && isSlot(combat) && turnKeyOf(combat) === key;
  try {
    const kept = combat.getFlag("fgt", FLAG);
    // The newest card's own stamp: `game.time.serverTime` counts from the server's start, cards from 1970.
    const since = kept?.key === key ? kept.at : Math.max(0, ...game.messages.contents.map((m) => m.timestamp));
    if (kept?.key !== key) await combat.setFlag("fgt", FLAG, { key, at: since });

    const ids = driven(currentBoard()).map((u) => u.id).sort();
    for (const id of ids) {
      await settled(since, still);
      if (!still()) return;
      await swing(id);
    }
    await settled(since, still);
    if (still()) await combat.nextTurn();
  } finally {
    playing.delete(key);
  }
}

/** The Units on this board the GM drives. */
const driven = (board) => (board.units ?? []).filter((u) => gmControlled(u, board) && !u.defeated && u.panel);

/**
 * Whom this Unit Attacks, or null with nobody in its Range.
 *
 * The form must take the nearest Unit of any side (#323 reading 12c). Its
 * Horrors are under no such order: theirs is the nearest an Attack may name, so
 * neither their own side nor a concealed Unit.
 */
function targetOf(unit, board) {
  if (unit.attacksNearest) return inReach(unit, board) ? nearestTo(unit, board) : null;
  const foes = board.units.filter((u) => !gmControlled(u, board) && !veiledFromAttacks(u));
  const range = unit.range ?? 0;
  const near = board.units.find((u) => u.id === nearestUnits(unit, foes, { seed: board.tick ?? 0, range })[0]);
  return near && inAttackRangeBetween(occupiedPanels(unit), occupiedPanels(near), range) ? near.id : null;
}

/** One Unit's Attack, when it owes one. A refusal is a line, never a stop. */
async function swing(id) {
  const board = currentBoard();
  const unit = driven(board).find((u) => u.id === id);
  if (!unit || unit.turnState?.attacked) return;
  // With nobody in the form's reach the slot's opening card has said so.
  const target = targetOf(unit, board);
  if (!target) return;
  const { resolveAttack } = await import("./attack.mjs");
  // `chosenIds` spares whoever it leaves out: the Horror's 3x3 hit the nearest alone (M3, live).
  const placement = unit.normalAttack?.shape ? { unitId: target } : { unitId: target, chosenIds: [target] };
  try {
    await resolveAttack({ attackerId: id, abilityId: null, placement });
  } catch (err) {
    const doc = unitActor(id);
    await ChatMessage.create({
      content: `<div class="fgt-card"><p>${game.i18n.format("FGT.Form.CouldNotAttack", {
        name: foundry.utils.escapeHTML(shownName(doc, board)), reason: foundry.utils.escapeHTML(err.message.replace(/^FGT \| /, "")),
      })}</p></div>`,
      speaker: publicSpeakerFor(doc, board),
    });
  }
}

/** Wait until every Combat Process posted after `since` is over. */
async function settled(since, still) {
  const open = () => processOpenIn([...game.messages].filter((m) => m.timestamp > since));
  while (still() && open()) await new Promise((resolve) => setTimeout(resolve, POLL_MS));
}

/**
 * Go on with a slot the GM's client left part-way.
 *
 * One it had begun goes on at once. One it had not is the boundary's to open,
 * and only a boundary that never got there (the client closed in the middle of
 * it) is stood in for.
 */
export function attachGmSlot() {
  const go = () => playGmSlot(currentWar()).catch((err) => console.error("FGT | The GM's slot:", err));
  const start = () => {
    const war = currentWar();
    if (!isSlot(war)) return;
    const key = turnKeyOf(war);
    if (war.getFlag("fgt", FLAG)?.key === key) go();
    else setTimeout(() => { if (turnKeyOf(currentWar()) === key) go(); }, OPENING_MS);
  };
  start();
  Hooks.on("canvasReady", start);
}
