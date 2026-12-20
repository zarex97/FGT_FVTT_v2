/**
 * @file Six rules of the Normal War that were authored or written and never answered.
 * @see char_orig_sheets/extra docs/Normal Great Holy Grail War.md, docs/29-environment.md, docs/32-relationships.md
 *
 * Each was read on the live board of fgt2026 (2026-12-20) before it was changed: the Archer's Close Combat Penalty
 * raised 129 to 193.5; an Attack inside its own Home Base ran stage 4 with no modifier; an enemy's Contract of the
 * Normal Archer asked one roll; both line Noble Phantasms offered four directions; a concealed Assassin's Attack was
 * Evaded with no +4; and a Unit at home had an empty `zones`, which Escape reads.
 */

import { describe, it, expect, beforeAll } from "vitest";
import { withSubjects, prepareSubjects } from "../helpers/subject.mjs";
import { installClientNamespace } from "../helpers/client-namespace.mjs";
import { computeDamage } from "../../module/rules/damage/pipeline.mjs";
import { rollsFor } from "../../module/rules/preview.mjs";
import { rollsRequired } from "../../module/rules/contract.mjs";
import { checkPlan } from "../../module/rules/checks.mjs";
import { legalPlacements } from "../../module/rules/targeting/resolve.mjs";
import { canSpend } from "../../module/rules/command-spells.mjs";
import { rollOptionsFor } from "../../module/rules/options.mjs";
import yaml from "js-yaml";
import { readFileSync } from "node:fs";

beforeAll(prepareSubjects, 120_000);

const RED = "normRedAttacker1";
const BLUE = "normBlueDefend01";
const MASTER = "normRedMaster001";
const rows = (from, to) => Array.from({ length: to - from + 1 }, (_, r) => r + from)
  .flatMap((i) => Array.from({ length: 13 }, (_, j) => ({ i, j })));
const ZONES = { base: { faction: "A", panels: rows(0, 2), secondary: false } };

const war = (from, at, defender, more = {}) => [
  { from, id: RED, state: { factionId: "A", masterId: MASTER }, panel: at, ...more },
  { from: "normal-saber", id: BLUE, state: { factionId: "B" }, panel: defender },
  { from: "master-normal", id: MASTER, state: { factionId: "A" }, panel: { i: at.i, j: at.j + 1 } },
];

/** Stage 4 of RED's Normal Attack on BLUE, as the preview computes it: its contributors and the ratio it makes. */
const stage4 = (specs) => withSubjects(specs, async ({ unit, board }) => {
  installClientNamespace();
  const { previewContext } = await import("../../module/engine/attack.mjs");
  const ctx = previewContext({ caster: unit(RED), defender: unit(BLUE), ability: null, board, isNP: false });
  const stage = computeDamage({ ...ctx, rolls: rollsFor("max", { isCrit: false }) }).breakdown.find((s) => s.index === 4);
  return { said: stage.contributors.map((c) => [c.source, c.value, c.note]), ratio: stage.after.phys / stage.before.phys };
}, { settings: { zones: ZONES } });

describe("Close Combat Penalty", () => {
  it("halves the Archer's Attack at a Range of 1", async () => {
    const out = await stage4(war("normal-archer", { i: 6, j: 5 }, { i: 5, j: 5 }));
    expect(out.said).toEqual([["atkDwn", -50, "Close Combat Penalty"]]);
    expect(out.ratio).toBe(0.5);
  });

  it("leaves his Attack at a Range of 2 alone", async () => {
    expect((await stage4(war("normal-archer", { i: 6, j: 5 }, { i: 4, j: 5 }))).said).toEqual([]);
  });
});

describe("the Home Base's +20% (E4)", () => {
  it("is given when both Units stand in the attacker's own base", async () => {
    const out = await stage4(war("normal-saber", { i: 1, j: 5 }, { i: 2, j: 5 }));
    expect(out.said).toEqual([["atkUp", 20, "Home Base"]]);
    expect(out.ratio).toBeCloseTo(1.2);
  });

  it("is not given against a Unit outside it", async () => {
    expect((await stage4(war("normal-saber", { i: 2, j: 5 }, { i: 3, j: 5 }))).said).toEqual([]);
  });

  it("is not given to the intruder", async () => {
    const specs = war("normal-saber", { i: 1, j: 5 }, { i: 2, j: 5 });
    specs[0].state.factionId = "B";
    specs[1].state.factionId = "A";
    expect((await stage4(specs)).said.filter(([source]) => source === "atkUp")).toEqual([]);
  });
});

describe("the Normal Archer's Contract Denial", () => {
  it("asks an enemy two rolls, an ally one", async () => {
    const out = await withSubjects(war("normal-archer", { i: 6, j: 5 }, { i: 4, j: 5 }),
      ({ unit }) => [rollsRequired(unit(RED), true), rollsRequired(unit(RED), false), rollsRequired(unit(BLUE), true)]);
    expect(out).toEqual([2, 1, 1]);
  });
});

describe("a line Noble Phantasm in any direction", () => {
  const panels = (from, abilityId) => withSubjects(war(from, { i: 6, j: 6 }, { i: 0, j: 0 }), ({ unit, board, world }) => {
    const spec = world.actor(RED).items.find((i) => i.system.contentId === abilityId).system.targeting;
    return Object.fromEntries(legalPlacements(spec, unit(RED), board).map((p) => [p.placement.direction, p.resolved.panels.length]));
  });

  it("offers the Lancer's 1x4, and 1x3 on a diagonal", async () => {
    expect(await panels("normal-lancer", "normal-lancer-np-a")).toEqual({ n: 4, e: 4, s: 4, w: 4, ne: 3, se: 3, sw: 3, nw: 3 });
  });

  it("offers the Rider's line both ways, shorter on a diagonal", async () => {
    const out = await panels("normal-rider", "normal-rider-np");
    expect(Object.keys(out).sort()).toEqual(["e", "n", "ne", "nw", "s", "se", "sw", "w"]);
    expect(out.ne).toBeLessThan(out.n);
  });
});

describe("Hidden Strike", () => {
  const imposed = (effects) => withSubjects(war("normal-assassin", { i: 6, j: 5 }, { i: 5, j: 5 }, { effects }), ({ unit }) => checkPlan(
    unit(RED), "evade", { direction: "imposed", options: rollOptionsFor({ attacker: unit(RED), defender: unit(BLUE) }) },
  ).modifiers.map((m) => m.value));

  it("adds 4 to the Evade roll against the concealed Assassin's Attack, and nothing without it", async () => {
    expect(await imposed([{ defId: "normalPresenceConcealment" }])).toEqual([4]);
    expect(await imposed([])).toEqual([]);
  });
});

describe("Escape and the Home Base", () => {
  const command = yaml.load(readFileSync("packs/_source/command-spells/cs-escape.yml", "utf8"));
  const asked = (at) => withSubjects(war("normal-saber", at, { i: 9, j: 9 }), ({ unit, board }) => {
    const pair = { master: { ...unit(MASTER), commandSpells: 3 }, servant: unit(RED), board };
    return [unit(RED).zones, canSpend(command, pair).ok];
  }, { settings: { zones: ZONES } });

  it("is offered to a pair outside it and refused to a pair inside", async () => {
    expect(await asked({ i: 6, j: 5 })).toEqual([[], true]);
    expect(await asked({ i: 1, j: 5 })).toEqual([["homeBase"], false]);
  });
});
