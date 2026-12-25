/**
 * Building a War with no wizard (`engine/war-draft.mjs#buildFromDraft`): what it draws, what it refuses before it
 * writes, and what it does once the board stands. `commitWar` itself needs a canvas and is pressed live.
 */
import { describe, it, expect, beforeAll, vi } from "vitest";
import { withWorld, prepareWorld } from "../helpers/world.mjs";
import { loadSource } from "../../tools/lib/load.mjs";
import { compileCorpus } from "../../tools/lib/content.mjs";

/** The shipped Normal Servants, compiled as the pack holds them. */
let servants;
let advanced;
let essences;
beforeAll(async () => {
  await prepareWorld();
  const { files } = await loadSource("packs/_source");
  const { compiled } = compileCorpus(files);
  const docs = (pack) => compiled.filter((c) => c.pack === pack).map((c) => c.doc);
  [servants, advanced, essences] = [docs("servants-normal"), docs("servants").filter((d) => d.type === "servant"), docs("master-essences")];
}, 60_000);

const factions = [{ id: "red", name: "Red", userIds: ["p1"] }, { id: "blue", name: "Blue", userIds: ["p2"] }];
const picks = Object.fromEntries(["red", "blue"].map((f) => [f, {
  "normal-archer": "normal-archer-np-a", "normal-berserker": "normal-berserker-np-b", "normal-caster": "normal-caster-np-b",
}]));

/** A world whose one Actor pack is the Normal roster, or the one it is given. */
const inWorld = (fn, settings = {}, held = servants, collection = "fgt.servants-normal") => withWorld({
  settings: { ruleset: "normal", ...settings },
  actors: held.map(({ _id, name, type, system }) => ({ id: _id, name, type, system })),
}, async (w) => {
  const pack = {
    collection, metadata: { type: "Actor", label: "Servants" },
    getIndex: async () => Object.assign(held.map(({ _id, name, type, system }) => ({ _id, name, type, system })), { get: () => null }),
    getDocument: async (id) => {
      const { doc } = w.actor(id);
      return { id, name: doc.name, pack: collection, system: doc.system, items: [], toObject: () => doc.toObject() };
    },
  };
  const essencePack = { collection: "fgt.master-essences", metadata: { type: "Item" }, getIndex: async () => essences };
  game.packs = Object.assign([pack, essencePack], { get: (id) => game.packs.find((p) => p.collection === id) ?? null });
  game.togglePause = vi.fn(async () => {});
  const { buildFromDraft } = await import("../../module/engine/war-draft.mjs");
  const built = [];
  const combat = { id: "war1", startCombat: vi.fn(async () => {}) };
  const commit = vi.fn(async (draft) => { built.push(draft); return { combat }; });
  await fn({ build: (chosen) => buildFromDraft(chosen, commit), built, combat, commit });
});

describe("buildFromDraft", () => {
  it("fills all fourteen slots, applies each side's picks, begins the War and lifts the pause", () => inWorld(async ({ build, built, combat }) => {
    game.paused = true;
    const mixed = { ...picks, blue: { ...picks.blue, "normal-archer": "normal-archer-np-b" } };
    expect(await build({ factions, picks: mixed })).toEqual({ ok: true, combatId: "war1" });
    const [draft] = built;
    expect(draft.containers).toHaveLength(14);
    for (const c of draft.containers) {
      expect(c.contentId, c.id).toBe(`normal-${c.classContainer}`);
      expect(draft.prepared[c.id].plan, c.id).toBeTruthy();
    }
    const np = (id) => draft.containers.find((c) => c.id.startsWith(id)).npChoice;
    expect([np("red-archer"), np("blue-archer"), np("red-caster"), np("red-saber")])
      .toEqual(["normal-archer-np-a", "normal-archer-np-b", "normal-caster-np-b", null]);
    expect(draft.factions.map((f) => f.userIds)).toEqual([["p1"], ["p2"]]);
    expect(combat.startCombat).toHaveBeenCalledOnce();
    expect(game.togglePause).toHaveBeenCalledWith(false, { broadcast: true });
  }));

  it("writes the rules it was given in their own type, over the world's", () => inWorld(async ({ build, built }) => {
    await build({ factions, picks, rules: { boardSize: 25, difficulty: "expert" } });
    expect(built[0]).toMatchObject({ boardSize: 25, difficulty: "expert", ruleset: "normal", homeBaseDepth: 3 });
  }));

  it("refuses before it writes: a missing pick, a rule with no such value, a War of one side", () => inWorld(async ({ build, commit }) => {
    const unpicked = await build({ factions, picks: { ...picks, blue: {} } });
    expect(unpicked).toEqual({ ok: false, stage: "validate", message: "FGT.Setup.Refusal.noNPChoice" });
    const strange = await build({ factions, picks: { ...picks, red: { ...picks.red, "normal-archer": "normal-caster-np-a" } } });
    expect(strange.message).toBe("FGT.Setup.Refusal.noNPChoice");
    for (const rules of [{ boardSize: 14 }, { noSuchRule: 1 }, { factions: [] }, { npGateRound: 0 }]) {
      expect(await build({ factions, picks, rules })).toMatchObject({ stage: "validate", message: "FGT.Setup.Refusal.badRule" });
    }
    expect(await build({ factions: factions.slice(0, 1), picks })).toMatchObject({ stage: "validate", message: expect.stringMatching(/two/i) });
    expect(commit).not.toHaveBeenCalled();
  }));

  it("refuses a draw that runs out: one of each Servant cannot fill two sides", () => inWorld(async ({ build, commit }) => {
    const answer = await build({ factions, picks, rules: { drawPolicy: "unique" } });
    expect(answer).toEqual({ ok: false, stage: "validate", message: "FGT.Setup.Refusal.noneLeft" });
    expect(commit).not.toHaveBeenCalled();
  }));

  it("says that a War may stand in part when the write failed", () => inWorld(async ({ build, commit }) => {
    commit.mockRejectedValueOnce(new Error("the disk is full"));
    expect(await build({ factions, picks })).toEqual({ ok: false, stage: "write", message: "the disk is full" });
  }));

  it("draws in the Advanced ruleset nothing from a Normal pack", () => inWorld(async ({ build, commit }) => {
    const answer = await build({ factions, picks, rules: { ruleset: "advanced", masterMode: "coinFlip" } });
    expect(answer).toMatchObject({ stage: "validate", message: "FGT.Setup.Refusal.noCandidates" });
    expect(commit).not.toHaveBeenCalled();
  }));
});

describe("buildFromDraft with a side's own slots", () => {
  const CORE = ["saber", "archer", "lancer", "rider", "caster", "assassin", "berserker"];
  /** 1 A, 2 B, 2 C, 2 D. */
  const RANKED = ["me-formalcraft", "me-gandr", "me-antumbra", "me-pendant", "me-crystal", "me-flash", "me-oracle"];
  const side = (change = {}) => CORE.map((classContainer, i) => ({ classContainer, essenceId: RANKED[i], ...change[i] }));
  const inAdvanced = (fn) => inWorld(fn, { ruleset: "advanced" }, advanced, "fgt.servants");
  const rules = { ruleset: "advanced", masterMode: "essences" };

  it("keeps what the Host fixed, draws the rest, and gives each Master its Essence and its +", () => inAdvanced(async ({ build, built }) => {
    const red = side({ 0: { contentId: "siegfried", paramPlus: "agi" }, 6: { classContainer: "extra", paramPlus: "str" } });
    expect(await build({ factions, rules, slots: { red, blue: side() } })).toMatchObject({ ok: true });
    const [{ containers, prepared }] = built;
    expect(containers).toHaveLength(14);
    expect(containers[0]).toMatchObject({ factionId: "red", fill: "fixed", contentId: "siegfried", essenceId: "me-formalcraft", paramPlus: "agi" });
    expect(prepared[containers[0].id].source.name).toBe("Siegfried");
    expect(containers[6]).toMatchObject({ classContainer: "extra", fill: "random" });
    expect(containers[6].paramPlus, "a Rank D Master grants no +").toBeNull();
    const classes = advanced.find((d) => d.system.contentId === containers[6].contentId).system.servantClasses;
    expect(classes.filter((c) => CORE.includes(c))).toEqual([]);
    expect(containers.map((c) => c.contentId).filter((id) => id.startsWith("test-"))).toEqual([]);
  }));

  it("refuses a Servant its slot does not take, a test Servant, a Master without an Essence, and one Essence too many", () => inAdvanced(async ({ build, commit }) => {
    const refusal = async (change) => (await build({ factions, rules, slots: { red: side(change), blue: side() } })).message;
    expect(await refusal({ 0: { contentId: "medea" } })).toBe("FGT.Setup.Refusal.wrongSlot");
    expect(await refusal({ 0: { contentId: "test-intel-hider" } })).toBe("FGT.Setup.Refusal.wrongSlot");
    expect(await refusal({ 3: { essenceId: null } })).toBe("FGT.Setup.Refusal.noEssence");
    expect(await refusal({ 1: { essenceId: "me-kaleidoscope" } })).toBe("FGT.Setup.Refusal.essenceLimit");
    expect(commit).not.toHaveBeenCalled();
  }));

  it("offers a test Servant to no draw, though the catalogue the summon dialog reads still holds it", () => inAdvanced(async () => {
    const { servantCatalogue } = await import("../../module/engine/summon.mjs");
    const { candidatesFor } = await import("../../module/rules/war-setup.mjs");
    const all = await servantCatalogue({ ruleset: "advanced" });
    expect(all.filter((e) => e.test).length).toBeGreaterThan(5);
    const offered = [...CORE, "extra"].flatMap((classContainer) => candidatesFor({ classContainer }, all));
    expect(offered.filter((id) => id.startsWith("test-"))).toEqual([]);
    expect(offered).toContain("siegfried");
  }));
});
