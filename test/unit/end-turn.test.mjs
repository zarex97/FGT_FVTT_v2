/**
 * @file A Turn ends once every player of the Faction who is there says so.
 * @see module/engine/end-turn.mjs, docs/25-turn-order-and-scheduler.md
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { attachEndTurn, confirmEndTurn, endTurnVoices, mayEndTurn } from "../../module/engine/end-turn.mjs";

beforeAll(prepareSubjects, 60_000);

const field = [
  { from: "cu-chulainn", id: "cu", owner: "p1", state: { factionId: "A" }, panel: { i: 2, j: 2 } },
  { from: "drake", id: "drake", state: { factionId: "B" }, panel: { i: 9, j: 9 } },
];
const factions = [
  { id: "A", name: "Red", userIds: ["p1", "p2"] }, { id: "B", name: "Blue", userIds: ["p3"] },
];
const opts = {
  tokens: true,
  combat: { round: 2, started: true, system: { globalTurn: 4, factions }, actingFactionId: "A", factions: ["A", "B"] },
};
const seat = () => {
  for (const id of ["p2", "p3"]) game.users.set(id, { ...game.users.get("p1"), id, name: id });
};

describe("End Turn", () => {
  it("waits for the Faction's other player, and ends on their word", async () => {
    await withSubjects(field, async ({ world: w }) => {
      seat();
      expect(await confirmEndTurn(w.combat, "p1")).toMatchObject({ ended: false, unmet: [] });
      expect(w.combat.turnsEnded ?? 0).toBe(0);
      const voices = endTurnVoices(w.combat);
      expect(voices.confirmed.map((u) => u.id)).toEqual(["p1"]);
      expect(voices.awaited.map((u) => u.id)).toEqual(["p2"]);
      expect(await confirmEndTurn(w.combat, "p2")).toMatchObject({ ended: true });
      expect(w.combat.actingFactionId).toBe("B");
      expect(endTurnVoices(w.combat).confirmed, "a word is for one Turn").toEqual([]);
    }, opts);
  });

  it("does not wait for a player who is not connected", async () => {
    await withSubjects(field, async ({ world: w }) => {
      seat();
      game.users.get("p2").active = false;
      expect(await confirmEndTurn(w.combat, "p1")).toMatchObject({ ended: true });
    }, opts);
  });

  it("ends when the last one awaited leaves, and a card says why", async () => {
    await withSubjects(field, async ({ world: w }) => {
      seat();
      attachEndTurn();
      await confirmEndTurn(w.combat, "p1");
      const real = globalThis.setTimeout;
      globalThis.setTimeout = (work, ms) => real(work, Math.min(ms ?? 0, 20));
      try {
        game.users.get("p2").active = false;
        Hooks.callAll("userConnected", game.users.get("p2"), false);
        await expect.poll(() => w.combat.turnsEnded ?? 0).toBe(1);
      } finally {
        globalThis.setTimeout = real;
      }
      expect([...w.messages.values()].map((m) => m.content).join()).toContain("FGT.EndTurn.LeftLast");
    }, opts);
  });

  it("two last words together end one Turn", async () => {
    await withSubjects(field, async ({ world: w }) => {
      seat();
      await confirmEndTurn(w.combat, "p1");
      await Promise.all([confirmEndTurn(w.combat, "p2"), confirmEndTurn(w.combat, "p2")]);
      expect(w.combat.turnsEnded).toBe(1);
    }, opts);
  });

  it("is the acting Faction's players' to say", async () => {
    await withSubjects(field, async ({ world: w }) => {
      seat();
      const may = (id) => mayEndTurn(w.combat, game.users.get(id));
      expect([may("p1"), may("p2"), may("p3"), may("u1")]).toEqual([true, true, false, true]);
    }, opts);
  });

  it("in the GM's slot is no player's to say", async () => {
    await withSubjects(field, async ({ world: w }) => {
      seat();
      expect(mayEndTurn(w.combat, game.users.get("p1"))).toBe(false);
    }, { ...opts, combat: { ...opts.combat, actingFactionId: null } });
  });
});
