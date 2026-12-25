/**
 * @file The moment between one Turn and the next.
 * @see docs/25-turn-order-and-scheduler.md
 *
 * Layer 3. Foundry moves the Turn first, and the GM's client runs the boundary
 * after: the old Turn's end, the Round's, the new order, the pools. Until that
 * is done the board already names a Turn that is not ready. A player who pressed
 * in that second was refused by the last Turn's spent pool, and at a Round's end
 * was told the Turn was theirs and moved a Unit before the new order gave the
 * Turn to the other side (2026-12-25, a War played in two windows).
 *
 * So the War is marked in the very update that moves the Turn
 * (`FGTCombat#_preUpdate`), and the boundary takes the mark off when it fills
 * the pools. A mark left by a GM who went away mid-boundary is taken off when a
 * GM next loads the War.
 */

import * as budget from "./budget.mjs";
import { isTurnOpening, OPENING } from "./war.mjs";

/**
 * The Turn may be played: its side's pools are full and its place is settled.
 *
 * @param {object} combat
 * @param {string|null} factionId whose pools, or `null` for none
 * @returns {Promise<void>}
 */
export async function openTurn(combat, factionId) {
  await budget.reset(combat, factionId);
  if (isTurnOpening(combat)) await combat.setFlag("fgt", OPENING, false);
}
