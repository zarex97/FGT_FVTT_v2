/**
 * @file With no GM at the screen, a copier's player is offered every Skill.
 * @see module/engine/copy.mjs#offerOwed, docs/17-abilities.md
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { markCopyPicksDue, offerCopies } from "../../module/engine/copy.mjs";

beforeAll(prepareSubjects, 60_000);

const scathach = { from: "scathach", id: "scathach", owner: "p1", state: { factionId: "A" }, panel: { i: 2, j: 2 } };
const drake = { from: "drake", id: "drake", state: { factionId: "B" }, panel: { i: 6, j: 6 } };
const cu = { from: "cu-chulainn", id: "cu", state: { factionId: "B" }, panel: { i: 8, j: 6 } };
const opts = {
  tokens: true, worldSettings: { gmAnswerPolicy: "clock" },
  combat: { round: 1, started: true, system: { globalTurn: 1 }, actingFactionId: "B" },
};
const said = (w) => [...w.messages.values()].map((m) => m.content).join("\n");

describe("a copy pick under the `clock` policy", () => {
  it("asks its player for the whole offer, and grants what they took", async () => {
    await withSubjects([scathach, drake, cu], async ({ world: w }) => {
      // No compendium in this world: a Skill's public text is read off the copy.
      game.packs = new Map();
      const offered = offerCopies({ copierId: "scathach" }).map((c) => c.ability.id);
      expect(offered.length).toBeGreaterThan(2);
      const title = [...w.actor("scathach").items.values()].find((i) => i.name.startsWith("Wisdom of")).name;
      w.answer({ title, by: "p1", pick: offered.slice(0, 2) });
      await markCopyPicksDue();
      await expect.poll(() => w.actor("scathach").system.copyPick.due, { timeout: 4000 }).toBe(false);
      expect(w.asked.map((a) => [a.by, a.options.length])).toEqual([["p1", offered.length]]);
      expect(said(w)).toContain("FGT.Copy.Taken");
      expect([...w.actor("scathach").items.values()].filter((i) => i.system.copiedFrom)).toHaveLength(2);
    }, opts);
  });

  it("with nothing to copy is settled, on a line", async () => {
    await withSubjects([scathach], async ({ world: w }) => {
      await markCopyPicksDue();
      await expect.poll(() => w.actor("scathach").system.copyPick.due, { timeout: 4000 }).toBe(false);
      expect(w.asked).toEqual([]);
      expect(said(w)).toContain("FGT.Copy.Taken");
    }, opts);
  });
});
