/**
 * @file A rival's hand over the board is not shown: their cursor, ruler, pings, targets and planned moves.
 * @see docs/36-canvas-layers.md
 *
 * Layer 4. Foundry draws every player's hand on every board, which is right for one table on one side. In
 * a closed-information War the other side read where a rival was looking in the dark, whom they were about
 * to attack and the path they were still weighing. Allies and the GM still see it, and so does a War played
 * with the information open.
 */

import { factionOfUser } from "../../engine/board.mjs";
import { warRule } from "../../engine/war.mjs";

/**
 * Whether this user's hand is a rival's, for the user reading the board.
 *
 * @param {object} user whose hand it is
 * @param {object} [viewer]
 * @returns {boolean}
 */
export function isRivalHand(user, viewer = game.user) {
  if (!user || !viewer || user.id === viewer.id || user.isGM || viewer.isGM) return false;
  if (!warRule("closedInfo")) return false;
  const [theirs, mine] = [factionOfUser(user.id)?.id, factionOfUser(viewer.id)?.id];
  return Boolean(theirs && mine && theirs !== mine);
}

/** The ways in: each is where Foundry hands one user's activity to this board. At `init`, before the canvas is built. */
export function registerRivalHand() {
  const { layers } = CONFIG.Canvas;
  layers.controls.layerClass = class extends layers.controls.layerClass {
    drawCursor(user) {
      const cursor = super.drawCursor(user);
      if (isRivalHand(user)) cursor.visible = false;
      return cursor;
    }

    updateCursor(user, position) {
      return super.updateCursor(user, isRivalHand(user) ? null : position);
    }

    updateRuler(user, data) {
      return super.updateRuler(user, isRivalHand(user) ? null : data);
    }

    async handlePing(user, ...rest) {
      return isRivalHand(user) ? false : super.handlePing(user, ...rest);
    }
  };
  layers.tokens.layerClass = class extends layers.tokens.layerClass {
    _updatePlannedMovements(user, plannedMovements) {
      return super._updatePlannedMovements(user, isRivalHand(user) ? null : plannedMovements);
    }
  };
  CONFIG.User.documentClass = class extends CONFIG.User.documentClass {
    _onUpdateTokenTargets(targetIds = []) {
      return super._onUpdateTokenTargets(isRivalHand(this) ? [] : targetIds);
    }
  };
}
