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

  it("waits for no Process an earlier Turn left open", async () => {
    await withSubjects([foe(12), { ...foe(11), id: "other", state: { factionId: "A" } }, horror], async ({ world: w }) => {
      // The server's own clock counts from its start, far behind the cards' stamps.
      game.time = { serverTime: 5 };
      const { resolveAttack } = await import("../../module/engine/attack.mjs");
      await resolveAttack({ attackerId: "foe", abilityId: null, placement: { unitId: "other", chosenIds: ["other"] } });
      expect(attacks(w)).toHaveLength(1);
      const passed = w.combat.passTurn({ to: "gm" });
      await Promise.race([passed, new Promise((_, no) => setTimeout(() => no(new Error("the slot waits")), 3000))]);
      expect(w.combat.turnsEnded).toBe(1);
    }, opts("clock"));
  }, 15_000);

  it("reads its Range as its Attack does: a corner is out, and of two as near it takes the one in reach", async () => {
    // Range 3 from its panel, so (+3, +3) is a clipped corner.
    const at = horror.panel;
    const corner = { ...foe(0), panel: { i: at.i + 3, j: at.j + 3 } };
    await withSubjects([corner, horror], async ({ world: w }) => {
      await w.combat.passTurn({ to: "gm" });
      expect(attacks(w)).toHaveLength(0);
      expect(lines(w)).toContain("FGT.Form.NoneInReach");
      expect(lines(w)).not.toContain("FGT.Form.MustAttack");
      expect(lines(w)).not.toContain("FGT.Form.CouldNotAttack");
    }, opts("clock"));
    const { nearestUnits } = await import("../../module/rules/compulsion.mjs");
    const units = [{ id: "corner", panel: { i: 3, j: 3 } }, { id: "ahead", panel: { i: 0, j: 3 } }];
    for (let seed = 0; seed < 10; seed += 1) {
      expect(nearestUnits({ id: "me", panel: { i: 0, j: 0 } }, units, { seed, range: 3 })).toEqual(["ahead"]);
    }
  });

  it("waits for the GM under `ask`", async () => {
    await withSubjects([horror, foe(12)], async ({ world: w }) => {
      await w.combat.passTurn({ to: "gm" });
      expect(w.combat.turnsEnded ?? 0).toBe(0);
    }, opts("ask"));
  });

  it("Attacks the nearest once, and ends only when that Process is over", async () => {
    await withSubjects([horror, foe(3)], async ({ world: w }) => {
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

describe("the Gigantic Horror's swing (live)", () => {
  it("hits every Unit in its 3x3, not the nearest alone", async () => {
    const beside = { ...foe(3), id: "beside", panel: { i: 3, j: 4 } };
    const outside = { ...foe(5), id: "outside" };
    await withSubjects([horror, foe(3), beside, outside], async ({ world: w }) => {
      void w.combat.passTurn({ to: "gm" });
      await expect.poll(() => attacks(w).length, { timeout: 4000 }).toBe(2);
      expect(attacks(w).map((m) => m.getFlag("fgt", "defenderId")).sort()).toEqual(["beside", "foe"]);
      await w.combat.passTurn({ to: "A" });
    }, opts("clock"));
  }, 15_000);
});

describe("the Horrors of a Gigantic Horror (D34, #323 reading 12g)", () => {
  const GILLES = "gillesCaster0001";
  const he = { ...horror, id: GILLES };
  const his = { from: "horror", id: "horrorOfGilles01", panel: { i: 8, j: 8 }, state: { summonerId: GILLES, factionId: "A" } };
  const near = { ...foe(9), id: "near", panel: { i: 8, j: 9 } };
  it("Attack the nearest enemy beside them, never each other", async () => {
    const twin = { ...his, id: "horrorOfGilles02", panel: { i: 8, j: 7 } };
    await withSubjects([he, his, twin, near], async ({ world: w }) => {
      void w.combat.passTurn({ to: "gm" });
      await expect.poll(() => attacks(w).length, { timeout: 4000 }).toBe(1);
      expect(attacks(w).map((m) => m.getFlag("fgt", "defenderId"))).toEqual(["near"]);
      await w.combat.passTurn({ to: "A" });
    }, opts("clock"));
  }, 15_000);

  it("Attack nobody while he has not taken the form", async () => {
    const human = { ...he, state: { factionId: "A" } };
    await withSubjects([human, his, near], async ({ world: w }) => {
      await w.combat.passTurn({ to: "gm" });
      expect(attacks(w)).toHaveLength(0);
      expect(w.combat.turnsEnded).toBe(1);
    }, opts("clock"));
  });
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
