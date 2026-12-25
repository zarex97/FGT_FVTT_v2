/**
 * @file A card's clock stands while its player is away, and the hit is taken at
 * the cap.
 * @see module/engine/await-timeout.mjs, module/engine/player-wait.mjs, docs/23-reactions.md
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { attachAwaitTimeouts, countdownFor } from "../../module/engine/await-timeout.mjs";
import { OPERATIONS } from "../../module/net/operations.mjs";

beforeAll(prepareSubjects, 60_000);

const field = [
  { from: "drake", id: "drake", state: { factionId: "A" }, panel: { i: 2, j: 2 } },
  { from: "test-use-bench", id: "foe", owner: "p1", state: { factionId: "B" }, panel: { i: 2, j: 3 } },
];
const opts = (offlinePauseCap, gmAnswerPolicy = "clock") => ({
  tokens: true, worldSettings: { gmAnswerPolicy, offlinePauseCap },
  combat: { round: 6, started: true, system: { globalTurn: 16 }, actingFactionId: "A", factions: ["A", "B"] },
});
const presence = (id, active) => {
  game.users.get(id).active = active;
  Hooks.callAll("userConnected", game.users.get(id), active);
};
const attack = async (w) => {
  attachAwaitTimeouts();
  const { resolveAttack } = await import("../../module/engine/attack.mjs");
  await resolveAttack({ attackerId: "drake", abilityId: null, placement: { unitId: "foe", chosenIds: ["foe"] } });
  const card = [...w.messages.values()].find((m) => m.getFlag("fgt", "kind") === "attack");
  return { card, state: () => JSON.parse(card.getFlag("fgt", "process")).state };
};
const lines = (w) => [...w.messages.values()].map((m) => m.content ?? "").join("\n");

describe("a Reaction whose player went away", () => {
  it("stands, names them, refuses a teammate, and runs on when they are back", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { card, state } = await attack(w);
      const before = state();
      game.users.set("p2", { ...game.users.get("p1"), id: "p2", name: "Player2" });
      w.actor("foe").ownership.p2 = 3;
      const press = (userId) => OPERATIONS.advanceProcess.authorize({ messageId: card.id, event: "block", respondingUnitId: "foe" }, userId);
      expect(countdownFor(card).offline).toBe(null);
      expect(press("p2").allowed, "with its player there, any owner may answer").toBe(true);

      presence("p1", false);
      expect(card.getFlag("fgt", "promptClock").awayAt).toBeGreaterThan(0);
      expect(countdownFor(card)).toMatchObject({ offline: "FGT.Await.Offline", label: expect.stringMatching(/^(5:00|4:59)$/) });
      expect(press("p2")).toEqual({ allowed: false, reason: "FGT.Await.OfflineRefused" });
      expect(press("u1").allowed, "the GM may still decide").toBe(true);

      presence("p1", true);
      expect(card.getFlag("fgt", "promptClock").awayAt).toBe(null);
      expect(countdownFor(card).offline).toBe(null);
      expect(state(), "nothing was decided").toBe(before);
    }, opts(300));
  });

  it("takes the hit at the cap, and a line says why", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { state } = await attack(w);
      const before = state();
      presence("p1", false);
      await expect.poll(state, { timeout: 4000 }).not.toBe(before);
      expect(lines(w)).toContain("FGT.Await.HitAway");
    }, opts(1));
  });

  it("under `ask` runs on, as it did", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { card } = await attack(w);
      presence("p1", false);
      expect(card.getFlag("fgt", "promptClock").awayAt).toBe(null);
      expect(countdownFor(card).offline).toBe(null);
    }, opts(300, "ask"));
  });
});
