/**
 * @file The GM's slot plays itself where no GM drives it, and what it drives
 * owes no Faction's Turn anything.
 * @see module/engine/gm-slot.mjs, module/rules/budget.mjs#unmetCompulsions, docs/25-turn-order-and-scheduler.md
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { currentBoard } from "../../module/engine/board.mjs";
import { unmetCompulsions } from "../../module/rules/budget.mjs";

beforeAll(prepareSubjects, 60_000);

const horror = { from: "gilles", id: "gilles", owner: "p1", panel: { i: 2, j: 2 }, state: { factionId: "A", formTaken: "giganticHorror" } };
const foe = (j) => ({ from: "test-use-bench", id: "foe", panel: { i: 2, j }, state: { factionId: "B" } });
const opts = (policy) => ({
  tokens: true, worldSettings: { gmAnswerPolicy: policy },
  combat: { round: 6, started: true, system: { globalTurn: 16 }, actingFactionId: "B", factions: ["A", "B", "gm"] },
});
const attacks = (w) => [...w.messages.values()].filter((m) => m.getFlag("fgt", "kind") === "attack");
const lines = (w) => [...w.messages.values()].map((m) => m.content ?? "").join("\n");

describe("the GM's slot", () => {
  it("with nobody in reach says so, Attacks nobody, and ends", async () => {
    await withSubjects([horror, foe(12)], async ({ world: w }) => {
      await w.combat.passTurn({ to: "gm" });
      expect(attacks(w)).toHaveLength(0);
      expect(lines(w)).toContain("FGT.Form.NoneInReach");
      expect(w.combat.turnsEnded).toBe(1);
      expect(w.combat.actingFactionId).toBe("A");
    }, opts("clock"));
  });

  it("waits for the GM under `ask`", async () => {
    await withSubjects([horror, foe(12)], async ({ world: w }) => {
      await w.combat.passTurn({ to: "gm" });
      expect(w.combat.turnsEnded ?? 0).toBe(0);
    }, opts("ask"));
  });

  it("Attacks the nearest once, and ends only when that Process is over", async () => {
    await withSubjects([horror, foe(3)], async ({ world: w }) => {
      // The server's clock, which stamps the cards; the test world's is behind.
      game.time = { serverTime: 0 };
      const passed = w.combat.passTurn({ to: "gm" });
      await expect.poll(() => attacks(w).length, { timeout: 4000 }).toBe(1);
      expect(w.combat.turnsEnded ?? 0, "the defender has not answered").toBe(0);
      const { pendingPrompt, deserialize } = await import("../../module/engine/combat-process.mjs");
      const { advanceAttack } = await import("../../module/engine/attack.mjs");
      const [card] = attacks(w);
      expect(pendingPrompt(deserialize(card.getFlag("fgt", "process")))).toMatchObject({ kind: "reaction", unitId: "foe" });
      await advanceAttack({ messageId: card.id, event: "nothing", respondingUnitId: "foe" });
      expect(pendingPrompt(deserialize(card.getFlag("fgt", "process")))).toMatchObject({ kind: "counter", unitId: "foe" });
      await advanceAttack({ messageId: card.id, event: "declined", respondingUnitId: "foe" });
      await passed;
      expect(attacks(w)).toHaveLength(1);
      expect(w.combat.turnsEnded).toBe(1);
    }, opts("clock"));
  }, 15_000);
});

describe("a Unit the GM drives (#422)", () => {
  it("owes its old Faction's Turn no Attack", async () => {
    const ally = {
      from: "cu-chulainn", id: "cu", panel: { i: 8, j: 8 },
      state: { factionId: "A", turnState: { tick: 16, attacked: true } },
    };
    await withSubjects([horror, foe(3), ally], async () => {
      const board = currentBoard();
      const [gilles, cu] = ["gilles", "cu"].map((id) => board.units.find((u) => u.id === id));
      // It IS compelled, once its side has Attacked: what is asked is whose side.
      expect(unmetCompulsions([{ ...gilles, formController: null }, cu], board).map((u) => u.unitId)).toEqual(["gilles"]);
      expect(unmetCompulsions([gilles, cu], board)).toEqual([]);
    }, opts("ask"));
  });
});
