/**
 * @file Between two Turns nobody plays: the board names the new Turn before its
 * boundary has run.
 * @see module/engine/turn-opening.mjs, docs/25-turn-order-and-scheduler.md
 *
 * Found in a War played in two windows (2026-12-25): at the end of a Round the
 * old order's first side was told the Turn was theirs and moved a Unit, and only
 * then was the new order rolled, which gave the Turn to the other side.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import * as budget from "../../module/engine/budget.mjs";
import { confirmEndTurn } from "../../module/engine/end-turn.mjs";
import { currentBoard } from "../../module/engine/board.mjs";
import { openTurn } from "../../module/engine/turn-opening.mjs";
import { isTurnOpening } from "../../module/engine/war.mjs";

beforeAll(prepareSubjects, 60_000);

const field = [
  { from: "cu-chulainn", id: "cu", owner: "p1", state: { factionId: "A" }, panel: { i: 2, j: 2 } },
  { from: "drake", id: "drake", state: { factionId: "B" }, panel: { i: 9, j: 9 } },
];
const opts = {
  tokens: true,
  combat: {
    round: 2, started: true, actingFactionId: "A", factions: ["A", "B"],
    system: { globalTurn: 4, factions: [{ id: "A", name: "Red", userIds: ["p1"] }, { id: "B", name: "Blue", userIds: [] }] },
  },
};

describe("a Turn that is still opening", () => {
  it("bills nothing and does not end, and plays once it has opened", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const cu = () => currentBoard().units.find((u) => u.id === "cu");
      expect(budget.affordable(w.combat, cu(), "move").ok, "an open Turn").toBe(true);

      await w.combat.setFlag("fgt", "turnOpening", true);
      expect(budget.affordable(w.combat, cu(), "move")).toEqual({ ok: false, reason: budget.OPENING_REASON });
      const pressed = await confirmEndTurn(w.combat, "p1");
      expect(pressed.ended).toBe(false);
      expect(pressed.unmet[0].message).toBe("FGT.EndTurn.Opening");
      expect(w.combat.turnsEnded ?? 0).toBe(0);

      await openTurn(w.combat, "A");
      expect(isTurnOpening(w.combat)).toBe(false);
      expect(budget.affordable(w.combat, cu(), "move").ok).toBe(true);
    }, opts);
  });

  it("does not keep the other side from answering an Attack", async () => {
    await withSubjects(field, async ({ world: w }) => {
      await w.combat.setFlag("fgt", "turnOpening", true);
      const drake = currentBoard().units.find((u) => u.id === "drake");
      expect(budget.affordable(w.combat, drake, "attack")).toEqual({ ok: true, reason: null });
    }, opts);
  });
});

describe("the update that moves the Turn", () => {
  const preUpdate = async (war, changed, options = {}) => {
    const real = globalThis.Combat;
    globalThis.Combat = class { async _preUpdate() {} };
    const { FGTCombat } = await import("../../module/documents/combat.mjs?opening");
    globalThis.Combat = real;
    await FGTCombat.prototype._preUpdate.call(Object.assign(Object.create(FGTCombat.prototype), war), changed, options, {});
    return changed.flags?.fgt?.turnOpening;
  };
  it("marks it, and marks nothing for an update that runs no boundary", async () => {
    await withSubjects(field, async () => {
      expect(await preUpdate({ round: 2, turn: 0 }, { turn: 1 })).toBe(true);
      expect(await preUpdate({ round: 2, turn: 1 }, { round: 3, turn: 0 })).toBe(true);
      expect(await preUpdate({ round: 2, turn: 1 }, { turn: 0 }, { turnEvents: false })).toBeUndefined();
      expect(await preUpdate({ round: 2, turn: 1 }, { turn: 1 })).toBeUndefined();
      expect(await preUpdate({ round: 2, turn: 1 }, { system: { globalTurn: 5 } })).toBeUndefined();
    }, opts);
  });
});
