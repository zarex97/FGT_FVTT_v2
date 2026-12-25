/**
 * @file Whom a question goes to, and whose return it waits for.
 * @see module/engine/player-wait.mjs, module/engine/ask.mjs, docs/38-authority.md
 *
 * `fgt.gmAnswerPolicy`: `ask` keeps a table with a GM at the screen as it was,
 * and `clock` is a table whose GM is a hidden window, where a question belongs
 * to one player and is waited for, never handed to a teammate or to the GM.
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { askOwner } from "../../module/engine/ask.mjs";

beforeAll(prepareSubjects, 60_000);

const CU = "cu";
const field = [{ from: "cu-chulainn", id: CU, owner: "p1", state: { factionId: "A" }, panel: { i: 2, j: 2 } }];
const world = (worldSettings) => ({
  tokens: true, combat: { round: 1, started: true, system: { globalTurn: 1 }, actingFactionId: "A" }, worldSettings,
});
const CLOCK = world({ gmAnswerPolicy: "clock", offlinePauseCap: 1 });
const SPEC = { kind: "confirm", title: "Q", content: "" };
const spec = { kind: "choose", title: "Q", count: 1, options: [{ id: "a", name: "A" }] };

const goes = (id) => { game.users.get(id).active = false; Hooks.callAll("userConnected", game.users.get(id), false); };
const comes = (id) => { game.users.get(id).active = true; Hooks.callAll("userConnected", game.users.get(id), true); };
const soon = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));
/** A teammate who owns the Unit too, as every member of a Faction does. */
const teammate = (w) => {
  game.users.set("p2", { ...game.users.get("p1"), id: "p2", name: "Player2" });
  w.actor(CU).ownership.p2 = 3;
};
const lines = (w) => [...w.messages.values()].map((m) => m.content.replace(/<[^>]+>/g, ""));

describe("`ask`: a GM is at the screen", () => {
  it("an absent player's question is the GM's, at once", async () => {
    await withSubjects(field, async ({ world: w }) => {
      goes("p1");
      w.answer({ title: "Q", by: "u1", pick: ["a"] });
      expect(await askOwner(w.actor(CU), spec)).toEqual(["a"]);
    }, world());
  });
});

describe("`clock`: the question is its player's", () => {
  it("is asked of them while they are there", async () => {
    await withSubjects(field, async ({ world: w }) => {
      w.answer({ title: "Q", by: "p1", pick: ["a"] });
      expect(await askOwner(w.actor(CU), spec)).toEqual(["a"]);
    }, CLOCK);
  });

  it("waits for them to come back, and says so to every client", async () => {
    await withSubjects(field, async ({ world: w }) => {
      teammate(w);
      goes("p1");
      w.answer({ title: "Q", by: "p1", pick: ["a"] });
      const asked = askOwner(w.actor(CU), spec);
      await soon();
      expect(w.asked, "nobody is asked in their place, a teammate either").toEqual([]);
      expect(w.events.filter((e) => e.operation === "offlineWaits" || e.name === "offlineWaits" || e.event === "offlineWaits").at(-1)
        ?.payload.waits.map((x) => x.userId)).toEqual(["p1"]);
      comes("p1");
      expect(await asked).toEqual(["a"]);
    }, CLOCK);
  });

  it("declines for them after the cap, on a line", async () => {
    await withSubjects(field, async ({ world: w }) => {
      teammate(w);
      goes("p1");
      expect(await askOwner(w.actor(CU), spec)).toBe(null);
      expect(w.asked).toEqual([]);
      expect(lines(w)).toEqual(["FGT.Await.DeclinedAway"]);
    }, CLOCK);
  });

  it("is asked again of a player who left with it open", async () => {
    await withSubjects(field, async ({ world: w }) => {
      w.answer({ title: "Q", by: "p1", hold: true, kind: "confirm" });
      const asked = askOwner(w.actor(CU), SPEC);
      await soon();
      goes("p1");
      await soon();
      w.answer({ title: "Q", by: "p1", value: true, kind: "confirm" });
      comes("p1");
      expect(await asked).toBeTruthy();
      expect(w.asked).toHaveLength(2);
      for (const h of w.held) await h.app.close();
    }, CLOCK);
  });

  it("belongs to whoever last acted with the Unit, not to its first owner", async () => {
    await withSubjects(field, async ({ world: w }) => {
      teammate(w);
      Hooks.callAll("updateToken", { actorId: CU }, { x: 300 }, {}, "p2");
      await w.settle();
      w.answer({ title: "Q", by: "p2", pick: ["a"] });
      expect(await askOwner(w.actor(CU), spec)).toEqual(["a"]);
    }, CLOCK);
  });

  it("of a Unit no player owns is the GM's, and is announced with nothing it hides", async () => {
    await withSubjects([{ ...field[0], owner: undefined }], async ({ world: w }) => {
      const heard = [];
      Hooks.on("fgtGMQuestion", (q, open) => heard.push([open, q.title, q.publicTitle, q.mustAnswer, q.until !== null]));
      w.answer({ title: "Q", by: "u1", pick: ["a"] });
      expect(await askOwner(w.actor(CU), spec)).toEqual(["a"]);
      expect(heard).toEqual([
        [true, "Q", "FGT.Prompt.PublicTitle", false, true],
        [false, "Q", "FGT.Prompt.PublicTitle", false, true],
      ]);
    }, CLOCK);
  });
});

describe("`clock`: a player who is there and lets it run out", () => {
  it("is declined on a line, a Luck Check after the War's own time for one", async () => {
    await withSubjects(field, async ({ world: w }) => {
      w.answer({ title: "FGT.Prompt.luckCheck", kind: "confirm", by: "p1", hold: true });
      expect(await askOwner(w.actor(CU), { kind: "luckCheck", check: "prevention", unitId: CU })).toBe(null);
      expect(lines(w)).toEqual(["FGT.Await.DeclinedLate"]);
    }, world({ gmAnswerPolicy: "clock", offlinePauseCap: 1, interruptTimeout: 1 }));
  });
});

describe("a question the GM's client asks its own GM", () => {
  it("stays open when that client loses the server for a moment; one asked of it from elsewhere does not", async () => {
    const { renderPrompt, withdrawAll } = await import("../../module/apps/prompt.mjs");
    const { ChoiceDialog } = await import("../../module/apps/choice-dialog.mjs");
    const pick = ChoiceDialog.pick;
    const closed = [];
    ChoiceDialog.pick = (s, opened) => new Promise((resolve) => {
      opened?.({ close: async () => { closed.push(s.title); resolve(null); } });
    });
    try {
      void renderPrompt({ kind: "choose", title: "own" }, { askId: "a", own: true });
      void renderPrompt({ kind: "choose", title: "asked" }, { askId: "b" });
      await soon();
      await withdrawAll();
      expect(closed).toEqual(["asked"]);
    } finally {
      ChoiceDialog.pick = pick;
    }
  });
});

describe("`clock`: a question that must be answered", () => {
  it("is asked again when it is closed, while the answer is owed", async () => {
    await withSubjects(field, async ({ world: w }) => {
      w.answer({ title: "Q", by: "p1", decline: true });
      w.answer({ title: "Q", by: "p1", pick: ["a"] });
      expect(await askOwner(w.actor(CU), spec, { owed: () => true })).toEqual(["a"]);
    }, CLOCK);
  });

  it("waits again for a player who had it open longer than any clock and then left", async () => {
    await withSubjects(field, async ({ world: w }) => {
      w.answer({ title: "Q", by: "p1", hold: true, kind: "confirm" });
      const real = Date.now;
      const asked = askOwner(w.actor(CU), SPEC, { owed: () => true });
      await soon();
      try {
        Date.now = () => real() + 180_000;
        goes("p1");
        await soon();
      } finally {
        Date.now = real;
      }
      w.answer({ title: "Q", by: "p1", value: true, kind: "confirm" });
      comes("p1");
      expect(await asked).toEqual({ accepted: true });
      for (const h of w.held) await h.app.close();
    }, world({ gmAnswerPolicy: "clock", offlinePauseCap: 300 }));
  });

  it("falls to the GM, with no clock, when its player stays away", async () => {
    await withSubjects(field, async ({ world: w }) => {
      const heard = [];
      Hooks.on("fgtGMQuestion", (q, open) => { if (open) heard.push([q.mustAnswer, q.until]); });
      goes("p1");
      w.answer({ title: "Q", by: "u1", pick: ["a"] });
      expect(await askOwner(w.actor(CU), spec, { owed: () => true })).toEqual(["a"]);
      expect(heard).toEqual([[true, null]]);
      expect(lines(w), "nothing was declined").toEqual([]);
    }, CLOCK);
  });
});
