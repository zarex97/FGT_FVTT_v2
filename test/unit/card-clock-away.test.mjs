/**
 * @file A card's clock stands while its player is away, and the hit is taken at
 * the cap.
 * @see module/engine/await-timeout.mjs, module/engine/player-wait.mjs, docs/23-reactions.md
 */
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { attachAwaitTimeouts, countdownFor, disarmTimeout } from "../../module/engine/await-timeout.mjs";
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
/** The hit is taken, then the Counter has its own cap. A run left on its way outlives its world and throws in the next one. */
const over = async (state, before) => {
  await expect.poll(state, { timeout: 4000 }).not.toBe(before);
  await expect.poll(state, { timeout: 4000 }).toBe("done");
};
/** The GM's page is gone: its clocks and its listeners with it, or it would take the cards the next page finds. */
const leavePage = (cards) => {
  for (const card of cards) disarmTimeout(card.id);
  for (const name of ["updateChatMessage", "renderChatMessageHTML", "userConnected"]) {
    for (const { id } of [...(Hooks.events[name] ?? [])]) Hooks.off(name, id);
  }
};
const lines = (w) => [...w.messages.values()].map((m) => m.content ?? "").join("\n");

describe("whose screen a Counter turns to its Unit", () => {
  it("is not the GM's while a player answers for the Unit", async () => {
    const { playerAnswersFor } = await import("../../module/engine/player-wait.mjs");
    await withSubjects(field, async ({ world: w }) => {
      expect(playerAnswersFor(w.actor("foe"))).toBe(true);
      presence("p1", false);
      expect(playerAnswersFor(w.actor("foe")), "waited for while away").toBe(true);
      expect(playerAnswersFor(w.actor("drake")), "a Unit no player owns").toBe(false);
      expect(playerAnswersFor(null)).toBe(false);
    }, opts(300));
    await withSubjects(field, async ({ world: w }) => {
      expect(playerAnswersFor(w.actor("foe"))).toBe(true);
      presence("p1", false);
      expect(playerAnswersFor(w.actor("foe")), "under `ask` the GM answers for them").toBe(false);
    }, opts(300, "ask"));
  });

  it("is asked before the bar is armed", () => {
    const src = readFileSync("module/apps/chat/cards.mjs", "utf8");
    const arm = src.slice(src.indexOf("function armCounterRung("), src.indexOf("ActionBar.armForCounter("));
    expect(arm).toContain("!(game.user.isGM && playerAnswersFor(actor))");
  });
});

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

  it("offers a teammate no button of theirs, and does again when they are back", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { card } = await attack(w);
      const { activateChatListeners } = await import("../../module/apps/chat/cards.mjs");
      activateChatListeners();
      game.users.set("p2", { ...game.users.get("p1"), id: "p2", name: "Player2" });
      const html = { style: { removeProperty() {} }, dataset: {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, ownerDocument: { createTreeWalker: () => ({ nextNode: () => null }) } };
      const mine = async () => {
        const gm = game.user, drawn = w.cards.length;
        game.user = game.users.get("p2");
        Hooks.callAll("renderChatMessageHTML", card, html);
        await expect.poll(() => w.cards.length).toBeGreaterThan(drawn);
        game.user = gm;
        return w.cards.at(-1).data.prompt.isMine;
      };
      expect(await mine()).toBe(true);
      presence("p1", false);
      expect(await mine()).toBe(false);
      presence("p1", true);
      expect(await mine()).toBe(true);
    }, opts(300));
  });

  it("takes the hit at the cap, and a line says why", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { state } = await attack(w);
      const before = state();
      presence("p1", false);
      await over(state, before);
      expect(lines(w)).toContain("FGT.Await.HitAway");
    }, opts(1));
  });

  it("takes it once, though the card is drawn again while it is taken", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { card, state } = await attack(w);
      const before = state();
      const create = ChatMessage.create;
      ChatMessage.create = async (...args) => {
        const made = await create.apply(ChatMessage, args);
        Hooks.callAll("renderChatMessageHTML", card, null);
        await new Promise((done) => setTimeout(done, 30));
        return made;
      };
      try {
        presence("p1", false);
        await over(state, before);
        await new Promise((done) => setTimeout(done, 200));
      } finally {
        ChatMessage.create = create;
      }
      expect(lines(w).match(/FGT\.Await\.HitAway/g)).toHaveLength(1);
    }, opts(1));
  });

  it("is not taken while the new clock is on its way back from the server, on either of two alike cards", async () => {
    const other = { ...field[0], id: "drake2", panel: { i: 3, j: 3 } };
    await withSubjects([...field, other], async ({ world: w }) => {
      const { card, state } = await attack(w);
      const { resolveAttack } = await import("../../module/engine/attack.mjs");
      await resolveAttack({ attackerId: "drake2", abilityId: null, placement: { unitId: "foe", chosenIds: ["foe"] } });
      const cards = [...w.messages.values()].filter((m) => m.getFlag("fgt", "kind") === "attack");
      expect(cards).toHaveLength(2);
      const page = await import("../../module/engine/await-timeout.mjs?slow");
      leavePage(cards);
      for (const c of cards) {
        const { key } = c.getFlag("fgt", "promptClock");
        await c.setFlag("fgt", "promptClock", { key, at: Date.now() - 600_000, awayMs: 0, awayAt: null });
      }
      const before = state();
      // Live, a flag is written once the server has answered, never at once.
      const held = cards.map((c) => { const set = c.setFlag; c.setFlag = (...args) => new Promise((go) => setTimeout(() => go(set.apply(c, args)), 60)); return () => { c.setFlag = set; }; });
      page.attachAwaitTimeouts();
      await new Promise((go) => setTimeout(go, 200));
      for (const back of held) back();
      // A default taken wrongly needs a moment to reach the card.
      await new Promise((go) => setTimeout(go, 1200));
      expect(state()).toBe(before);
      for (const c of cards) expect(page.countdownFor(c).label).toMatch(/^(1:00|0:5\d)$/);
      expect(card.getFlag("fgt", "promptClock").at).toBeGreaterThan(Date.now() - 10_000);
    }, opts(300));
  });

  it("has its whole time again when the GM's page loads", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const { card } = await attack(w);
      const { key } = card.getFlag("fgt", "promptClock");
      // Another copy of the module is another load of the page.
      const page = await import("../../module/engine/await-timeout.mjs?reload");
      leavePage([card]);
      await card.setFlag("fgt", "promptClock", { key, at: Date.now() - 600_000, awayMs: 0, awayAt: null });
      expect(page.countdownFor(card).expired).toBe(true);
      page.attachAwaitTimeouts();
      expect(page.countdownFor(card).label).toMatch(/^(1:00|0:59)$/);
    }, opts(300));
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
