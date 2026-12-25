/**
 * @file Whose Turn it is, for a player with no Unit selected.
 * @see docs/34-action-bar.md
 *
 * Layer 4. The turn panel is a third of the action bar, and the bar shows only
 * while a Unit is selected. So a player who had just joined, or had clicked the
 * empty board, had nothing on the screen that said whose Turn it was, not even
 * that it was theirs (2026-12-25, a War played in two windows). This line stands
 * where the bar would, and a notice says when the Turn comes to them.
 */

import { currentWar, isTurnOpening } from "../../engine/war.mjs";
import { turnKeyOf } from "../../engine/board.mjs";
import { mayEndTurn } from "../../engine/end-turn.mjs";
import { turnLineOf } from "./turn-panel.mjs";

const ID = "fgt-turn-line";

/** The Turn already announced on this client. @type {string|null} */
let announced = null;

/**
 * Draw the line, or take it away while the bar says the same.
 *
 * @param {boolean} shown whether no bar is on the screen
 * @returns {void}
 */
export function paintTurnLine(shown) {
  if (typeof document === "undefined") return;
  const line = document.getElementById(ID);
  const said = shown ? turnLineOf(currentWar()) : null;
  const bottom = document.getElementById("ui-bottom");
  if (!said || !bottom) {
    line?.remove();
    return;
  }
  const element = line ?? Object.assign(document.createElement("p"), { id: ID, className: "fgt fgt-turnline themed theme-dark" });
  element.setAttribute("role", "status");
  element.classList.toggle("fgt-turnline--mine", said.mine);
  element.textContent = said.text;
  if (!line) bottom.prepend(element);
}

/** Tell a player their Turn has come, once per Turn. */
export function announceTurn() {
  const war = currentWar();
  const key = war?.started ? turnKeyOf(war) : null;
  // Not while it opens: a new Round's order may give the Turn to another side.
  if (!key || key === announced || isTurnOpening(war)) return;
  announced = key;
  if (game.user.isGM || !mayEndTurn(war, game.user)) return;
  ui.notifications.info(turnLineOf(war).text);
}
