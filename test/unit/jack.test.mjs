/**
 * Jack the Ripper — the clauses that needed engine.
 *
 * @see packs/_source/servants/jack-the-ripper.yml, docs/D-servant-data-sheets.md §D.18
 */
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { interiorModifiers, isExempt, hasCategory } from "../../module/rules/bounded-fields.mjs";
import { collectContributions, empty } from "../../module/rules/elements.mjs";
import { detectRangeOf } from "../../module/rules/identity.mjs";
import { meetsRequirement } from "../../module/rules/items.mjs";
import { Rank } from "../../module/domain/rank.mjs";
import { functionBody } from "../helpers/source.mjs";

const mist = (interior) => ({
  id: "jack-the-mist",
  ownerId: "jack",
  ownerFaction: "f1",
  geometry: { kind: "freeform" },
  panels: [{ i: 0, j: 0 }, { i: 0, j: 1 }],
  interior,
});

const unit = (over = {}) => ({
  id: "victim", kind: "servant", faction: "f2", panel: { i: 0, j: 0 },
  mov: 7, abilities: [], effects: [], ...over,
});

const board = (units) => ({ units, alliances: {} });

describe("The Mist — interior rules (Ch. 28)", () => {
  it("halves an enemy's MOV rather than subtracting a fixed number", () => {
    // The whole reason `factor` had to exist: half of 7 and half of 4 are
    // different numbers, so a delta cannot say "halved".
    const rules = interiorModifiers(
      mist([{ key: "MovDelta", factor: 0.5, minimum: 1, relations: ["enemy"] }]),
      unit(), board([unit()]),
    );
    expect(rules).toHaveLength(1);
    expect(rules[0].factor).toBe(0.5);
  });

  it("scopes the Evade clause to Servants, as the sheet does", () => {
    // "Whenever an enemy SERVANT within the Mist Rolls for Evade" -- the
    // sentence beside it says "all enemy Units", so the kind is a real filter.
    const field = mist([{
      key: "CheckModifier", check: "evade", direction: "outgoing",
      value: 3, relations: ["enemy"], kinds: ["servant"],
    }]);
    const master = unit({ id: "m", kind: "master" });
    expect(interiorModifiers(field, unit(), board([unit()]))).toHaveLength(1);
    expect(interiorModifiers(field, master, board([master]))).toHaveLength(0);
  });

  it("caps Detect instead of subtracting from it", () => {
    // `detect` on a snapshot is the authored OVERRIDE, null on almost
    // everybody, so a subtraction would work for the Golden Hind and silently
    // do nothing for every Servant in the game.
    const capped = {
      classContainer: "saber", kind: "servant", effects: [],
      suppressions: [{ scope: "detect", maximum: 1 }],
    };
    const plain = { classContainer: "saber", kind: "servant", effects: [] };
    expect(detectRangeOf(capped)).toBe(1);
    expect(detectRangeOf(plain)).toBeGreaterThan(1);
  });
});

describe("The Instinct exemption — a rule keyed on a CATEGORY", () => {
  const instinct = (over = {}) => ({
    id: "eom", name: "Eye of the Mind (True)", rank: Rank.parseOrNull("B"),
    categorizedAs: ["instinct"], categorizedWhile: [], ...over,
  });

  it("exempts a Servant holding an Instinct-categorised skill at B or better", () => {
    const holder = unit({ abilities: [instinct()] });
    expect(hasCategory(holder, "instinct", "B")).toBe(true);
    expect(isExempt({ categorizedAs: "instinct", minRank: "B" }, holder, board([holder]))).toBe(true);
  });

  it("refuses one below the stated Rank", () => {
    const holder = unit({ abilities: [instinct({ rank: Rank.parseOrNull("C") })] });
    expect(hasCategory(holder, "instinct", "B")).toBe(false);
  });

  it("honours `categorizedWhile` — Eye of the Mind counts only while its buffs stand", () => {
    const gated = instinct({ categorizedWhile: ["dodge", "atkUp"] });
    expect(hasCategory(unit({ abilities: [gated], effects: [] }), "instinct", "B")).toBe(false);
    expect(hasCategory(unit({ abilities: [gated], effects: ["atkUp"] }), "instinct", "B")).toBe(true);
  });

  it("lends the exemption one panel to an adjacent ally, for effect 4 only", () => {
    const holder = unit({ id: "holder", faction: "f2", panel: { i: 0, j: 1 }, abilities: [instinct()] });
    const bare = unit({ id: "bare", faction: "f2", panel: { i: 0, j: 0 } });
    const b = board([holder, bare]);

    // Effect 4 lends it…
    expect(isExempt({ categorizedAs: "instinct", minRank: "B", orAdjacentToAlly: true }, bare, b)).toBe(true);
    // …3 and 5 do not.
    expect(isExempt({ categorizedAs: "instinct", minRank: "B" }, bare, b)).toBe(false);
  });

  it("does not lend it to an enemy standing next door", () => {
    const holder = unit({ id: "holder", faction: "f1", panel: { i: 0, j: 1 }, abilities: [instinct()] });
    const bare = unit({ id: "bare", faction: "f2", panel: { i: 0, j: 0 } });
    const spec = { categorizedAs: "instinct", minRank: "B", orAdjacentToAlly: true };
    expect(isExempt(spec, bare, board([holder, bare]))).toBe(false);
  });

  it("drops an exempt unit's rule out of the interior list entirely", () => {
    const field = mist([{
      key: "MovDelta", factor: 0.5, relations: ["enemy"],
      exemptIf: { categorizedAs: "instinct", minRank: "B" },
    }]);
    const exempt = unit({ abilities: [instinct()] });
    expect(interiorModifiers(field, unit(), board([unit()]))).toHaveLength(1);
    expect(interiorModifiers(field, exempt, board([exempt]))).toHaveLength(0);
  });
});

describe("Murderer of the Misty Night — pre-emption", () => {
  it("collects an AttackFirst declaration with the phases that charge a Luck Check", () => {
    const out = collectContributions([{
      id: "murderer", name: "Murderer of the Misty Night",
      passiveRules: [{ key: "AttackFirst", withinOwnRange: true, requiresLuckCheckIn: ["day"] }],
    }]);
    expect(out.preemptions).toHaveLength(1);
    expect(out.preemptions[0].withinOwnRange).toBe(true);
    // Phases, not a boolean: free at night and paid by day is the whole clause.
    expect(out.preemptions[0].requiresLuckCheckIn).toEqual(["day"]);
  });

  it("has an empty bucket on a unit with no such clause", () => {
    expect(empty().preemptions).toEqual([]);
  });
});

describe("Maria the Ripper — the Night gate", () => {
  const ctx = (phase, cycle = true) => ({
    unit: unit(), board: { phase, dayNightCycle: cycle, units: [] },
  });

  it("opens at night and refuses by day", () => {
    expect(meetsRequirement({ kind: "roundPhase", is: "night" }, ctx("night"))).toBe(true);
    expect(meetsRequirement({ kind: "roundPhase", is: "night" }, ctx("day"))).toBe(false);
  });

  it("is satisfied outright with no Day-Night cycle in play", () => {
    // "(automatically fulfilled if playing without Day-Night cycle)" -- a gate
    // that can never open would be worse than one that is always open.
    expect(meetsRequirement({ kind: "roundPhase", is: "night" }, ctx("none", false))).toBe(true);
  });
});

describe("The Mist — the High Rank Master exemption", () => {
  const spec = { masterTier: "high" };
  const master = (tier) => unit({ id: `m-${tier}`, kind: "master", masterTier: tier });

  it("spares a High Rank Master and poisons everyone else", () => {
    expect(isExempt(spec, master("high"), board([master("high")]))).toBe(true);
    expect(isExempt(spec, master("low"), board([master("low")]))).toBe(false);
    expect(isExempt(spec, master("rankless"), board([master("rankless")]))).toBe(false);
  });

  it("drops the contact clause out of the interior list for a High Rank Master", () => {
    // The clause is an interiorEvent rather than an interior rule, but the
    // exemption predicate is the same one -- this proves `isExempt` reads a
    // tier the way it reads a category.
    const field = mist([{ key: "MovDelta", factor: 0.5, relations: ["enemy"], exemptIf: spec }]);
    const high = unit({ kind: "master", faction: "f2", masterTier: "high" });
    const low = unit({ kind: "master", faction: "f2", masterTier: "low" });
    expect(interiorModifiers(field, high, board([high]))).toHaveLength(0);
    expect(interiorModifiers(field, low, board([low]))).toHaveLength(1);
  });
});

describe("The Mist as authored — the exemption is on contact only", () => {
  const mistDoc = parse(readFileSync(
    join(process.cwd(), "packs/_source/abilities/jack-the-mist.yml"), "utf8",
  ));
  const masterEvents = mistDoc.field.interiorEvents
    .filter((e) => (e.kinds ?? []).includes("master"));

  it("exempts a High Rank Master from the CONTACT clause", () => {
    const contact = masterEvents.find((e) => e.event === "contact");
    expect(contact.exemptIf).toEqual({ masterTier: "high" });
  });

  it("does NOT exempt them from the standing turn-end clauses", () => {
    // "Upon contact" qualifies walking in, not standing there. A High Rank
    // Master who parks in the fog is still Poisoned at the end of their Turn.
    for (const event of masterEvents.filter((e) => e.event !== "contact")) {
      expect(event.exemptIf).toBeUndefined();
    }
    expect(masterEvents.filter((e) => e.event !== "contact").length).toBeGreaterThan(0);
  });
});

describe("the pre-emption's Luck Check reads Jack's own phase (#185 reading 12)", () => {
  it("off the pre-empter's projection, not the board's clock", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/attack.mjs", "utf8");
    expect(src).toMatch(/const phase = defender\?\.phase \?\? board\.phase;/);
    expect(src).toMatch(/requiresLuckCheckIn \?\? \[\]\)\.includes\(phase\)/);
  });

  it("her phase is the one at her panel, and none without a cycle", async () => {
    const { phaseAt } = await import("../../module/rules/environment.mjs");
    const board = { phase: "night", terrainAreas: [] };
    expect(phaseAt({ i: 1, j: 1 }, board)).toBe("night");
  });
});

describe("Jack sees every Unit inside her Mist (#185 reading 6)", () => {
  const mist = { id: "jack-the-mist", ownerId: "jack", isolation: { ownerSeesInside: true } };
  const jack = { id: "jack", panel: { i: 0, j: 0 }, classContainer: "assassin", fields: [] };
  const far = { id: "far", panel: { i: 9, j: 9 }, fields: ["jack-the-mist"] };
  const out = { id: "out", panel: { i: 9, j: 9 }, fields: [] };

  it("wherever she stands, and only inside", async () => {
    const { sees } = await import("../../module/rules/identity.mjs");
    const board = { fields: [mist], units: [jack, far, out] };
    expect(sees(jack, far, board)).toBe(true);
    expect(sees(jack, out, board)).toBe(false);
    // Nobody else borrows her sight.
    expect(sees({ ...jack, id: "other" }, far, board)).toBe(false);
  });

  it("every seen/unseen rule asks it", async () => {
    const { readFileSync } = await import("node:fs");
    expect(readFileSync("module/rules/weak-point.mjs", "utf8")).toMatch(/const seen = sees\(defender, attacker, board\);/);
    expect(readFileSync("module/engine/concealment.mjs", "utf8")).toMatch(/if \(!sees\(watcher, unit, board\)\) continue;/);
    expect(readFileSync("module/rules/identity.mjs", "utf8")).toMatch(/if \(!sees\(watcher, concealedUnit, board\)\) continue;/);
    expect(readFileSync("module/apps/canvas/token.mjs", "utf8")).toMatch(/seenThroughFields\(\)\.has\(actor\.id\)/);
  });

  it("the Mist authors it", async () => {
    const { readFileSync } = await import("node:fs");
    const { parse } = await import("yaml");
    const np = parse(readFileSync("packs/_source/abilities/jack-the-mist.yml", "utf8"));
    expect(np.field.isolation.ownerSeesInside).toBe(true);
  });
});

describe("the pre-emptive strike goes through the miss check (#185)", () => {
  it("runPreemption hands its Process to runMissCheck before the card", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/attack.mjs", "utf8");
    const at = src.indexOf("async function runPreemption");
    const body = src.slice(at, at + 2500);
    expect(body).toMatch(/const state = await runMissCheck\(process\.advance\(/);
  });
});

describe("the attack Jack pre-empts comes back (#185)", () => {
  it("a resumed declaration is not asked for a budget it already paid", async () => {
    const { readFileSync } = await import("node:fs");
    // The budget is asked through the press gate since #244, told not to bill a resumed one.
    expect(readFileSync("module/engine/attack-preflight.mjs", "utf8")).toMatch(/billsBudget: !free && !resume,/);
    // `resume` still goes in; since #208 reading 8 (window-only abilities) the call also carries
    // `atWindow`, a resumed declaration having passed that gate when it was first made.
    expect(readFileSync("module/engine/attack.mjs", "utf8"))
      .toMatch(/attackPreflight\(\{\s*attacker, abilityId, placement, board: b, combat, resume, atWindow: atWindow \|\| resume,?\s*\}\)/);
  });
});

describe("an area that catches Jack alone still flips the coin (#185)", () => {
  // Live: Rain of Light's 3x3 centred on her caught no one else, so `isAoE`
  // (distinct defenders) was false and the full 525 landed with no coin.
  it("the resolver's catch rides on the Process and the coin reads it", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/attack.mjs", "utf8");
    expect(src).toMatch(/filter\(\(t\) => t\.concealedAoE\)/);
    // ...save against an attack only its own check avoids (#204 reading 15).
    // `!state.steppedIn` since #249: a Unit that stepped into the Attack while concealed takes it whole.
    // Either concealment (`veiledFromAttacks`): the Normal one flips the same coin (#418).
    expect(src).toMatch(/if \(\(state\.isAoE \|\| state\.caughtConcealed\) && veiledFromAttacks\(defender\) && !state\.attack\?\.unavoidable && !state\.steppedIn\) \{/);
  });
});

describe("concealing starts a visibility pass Foundry accepts (#185)", () => {
  // Live: every conceal and reveal threw '"refreshVisibility" is not defined
  // as a supported RenderFlag option', and the pass never ran.
  it("names only flags the v14 PerceptionManager defines", async () => {
    const { readFileSync, existsSync } = await import("node:fs");
    const src = readFileSync("module/engine/token-vision.mjs", "utf8");
    const used = [...src.matchAll(/perception\?\.update\(\{([^}]*)\}\)/g)]
      .flatMap((m) => [...m[1].matchAll(/(\w+):/g)].map((x) => x[1]));
    expect(used).toContain("refreshVision");
    const { locateFoundry } = await import("../../tools/lib/foundry.mjs");
    const pm = `${locateFoundry().app}/client/canvas/perception/perception-manager.mjs`;
    expect(existsSync(pm)).toBe(true);
    const defined = readFileSync(pm, "utf8");
    for (const flag of used) expect(defined).toContain(`    ${flag}: {`);
  });
});

describe("a failed requirement is refused in words (#185)", () => {
  // Live: Maria Method 2 by day read "Cannot use this ability: roundPhase".
  it("the preflight words a requirement kind the way the sheet does", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/attack-preflight.mjs", "utf8");
    expect(src).toMatch(/const key = `FGT\.Ability\.Refused\.\$\{usage\.reason\}`;/);
    const lang = JSON.parse(readFileSync("lang/en.json", "utf8"));
    expect(lang["FGT.Ability.Refused.roundPhase"]).toBeTruthy();
  });
});

describe("the preflight knows who was aimed at (#185)", () => {
  // Live: Maria Method 2 on Medea, Female, both inside the Mist, at Night, was
  // refused "Its conditions are not met right now". The canvas names the aimed
  // Unit `unitId`, and the preflight read only `targetId`, so every `target:`
  // requirement was false from the interface.
  it("reads unitId first, then targetId, for both the target and the predicate", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/attack-preflight.mjs", "utf8");
    expect(src).toMatch(/const aimedId = placement\?\.unitId \?\? placement\?\.targetId \?\? null;/);
    expect(src).toMatch(/target: aimed,/);
    // The predicate reads the aimed Unit as the defender inside the press gate (#244).
    expect(readFileSync("module/engine/press-gate.mjs", "utf8")).toMatch(/defender: target/);
    expect(src).not.toMatch(/placement\?\.targetId \? unitFrom/);
  });
});

describe("an Instakill rider after the damage defeats (#185)", () => {
  // Live: Maria Method 2 at Range 3 dealt 0 and its 50% Instakill landed;
  // Medusa sat at 0 Health, undefeated, still on the board. Only a phase
  // BEFORE the damage was followed by the emptied-defender check.
  it("asks the defeat chain after the after-damage riders too, once", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/attack.mjs", "utf8");
    // The after-damage riders, with what a broken barrier released first (#208, 2026-10-16).
    // ...and refused on a Fire hit that broke Freeze, "no damage or effects" (#258).
    const riders = src.indexOf("const applied = (skipped || veiled || freezeBroken) ? [] : [");
    const check = src.indexOf("if (applied.length > 0) await resolveEmptiedDefender(state);");
    expect(riders).toBeGreaterThan(0);
    expect(check).toBeGreaterThan(riders);
    expect(check - riders).toBeLessThan(600);
    const fn = functionBody(src, "async function resolveEmptiedDefender");
    expect(fn).toMatch(/if \(defender\?\.defeated \|\| doc\.system\?\.defeated\) return;/);
  });
});

describe("an attack card lists its riders and their rolls (#185)", () => {
  // Live: Maria's 50% Instakill, landed or resisted, was in the message's
  // `effects` flag and nowhere on the card; the card read
  // `state.appliedEffects`, which nothing writes.
  it("words each outcome, with the roll when a chance decided it", async () => {
    const { effectLine } = await import("../../module/rules/card-visibility.mjs");
    expect(effectLine({ name: "Instakill", outcome: "applied", reason: null, chance: "rolled 12 vs 50%" })).toBe("Instakill (rolled 12 vs 50%)");
    expect(effectLine({ name: "Instakill", outcome: "resisted", reason: "rolled 59 vs 50%", chance: "rolled 59 vs 50%" })).toBe("Instakill: resisted, rolled 59 vs 50%");
    expect(effectLine({ name: "Def Dwn", outcome: "applied", reason: null, chance: null })).toBe("Def Dwn");
  });

  it("the card reads the flag the engine writes, and the applier keeps a landed roll", async () => {
    const { readFileSync } = await import("node:fs");
    const cards = readFileSync("module/apps/chat/cards.mjs", "utf8");
    // The flag, read once; a skipped damage step reads it too (#208, live).
    expect(cards).toMatch(/const effectRows = message\?\.getFlag\?\.\("fgt", "effects"\) \?\? \[\];/);
    expect(cards).toMatch(/viewerVisibility\(state, result \?\? \{ total: 0 \}, effectRows\b/);
    expect(cards.includes("(state.appliedEffects ?? [])")).toBe(false);
    expect(readFileSync("module/engine/attack.mjs", "utf8")).toMatch(/await message\.setFlag\("fgt", "effects"/);
    const applier = readFileSync("module/engine/effect-applier.mjs", "utf8");
    expect(applier).toMatch(/return \{ outcome: "applied", reason: null, chance: rolled, intents, trace \};/);
  });
});

describe("a healing Skill's card says what it did (#185)", () => {
  // Live: Surgical Procedure healed 50 and restored 1 Agility under "No
  // effects were applied" -- the card counted effects only.
  it("words a stat change", async () => {
    const { statChangeLine } = await import("../../module/engine/skill-use.mjs");
    expect(statChangeLine({ t: "statDelta", stat: "agility.value", delta: 1 })).toBe("Agility +1");
    expect(statChangeLine({ t: "statDelta", stat: "health.max", delta: -50 })).toBe("Health max -50");
    expect(statChangeLine({ t: "statDelta", stat: "agility.value", delta: 0 })).toBe(null);
  });

  it("puts the heal and the stat change on the card's rows", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("module/engine/skill-use.mjs", "utf8");
    // The REAL change, before and after: Battle Retreat at full Health read
    // "Health +300" (#226, live, §46.4-NN).
    expect(src).toMatch(/summary: \{ id: "heal", name: `Health \$\{before\} → \$\{after\} \(\+\$\{after - before\}\)`/);
    // The row names whose stat it was, when it is not the caster's (#209, live).
    expect(src).toMatch(/summary: \{ id: "statChange", name: `\$\{whose\}\$\{line\}`/);
  });

  it("words a stat change with the numbers it read, so a clamp says so (#209, live)", async () => {
    const { statChangeLine } = await import("../../module/engine/skill-use.mjs");
    expect(statChangeLine({ t: "statDelta", stat: "luck.value", delta: 2 }, 9, 9)).toBe("Luck 9 (no change)");
    expect(statChangeLine({ t: "statDelta", stat: "agility.value", delta: 2 }, 14, 16)).toBe("Agility 14 → 16");
  });
});

describe("Eye of the Mind (False) counts as Instinct while its buffs stand (#185 reading 14)", () => {
  // Ruled 2026-10-05: her list names the family. Through the real projection,
  // so the tag has to survive the compile and the snapshot to count.
  it("Heracles is exempt from the Mist with Dodge on him, and not without", async () => {
    const { withSubjects, prepareSubjects } = await import("../helpers/subject.mjs");
    await prepareSubjects();
    const exempt = (effects) => withSubjects(
      [{ from: "heracles", id: "heraclesInMist1", effects }],
      ({ unit }) => hasCategory(unit("heraclesInMist1"), "instinct", "B"),
    );
    expect(await exempt([{ defId: "dodge" }])).toBe(true);
    expect(await exempt([])).toBe(false);
  }, 120_000);
});
