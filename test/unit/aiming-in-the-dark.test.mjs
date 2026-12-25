/**
 * @file Aiming tells no player where a Unit they cannot see stands.
 * @see docs/20-targeting.md
 *
 * Found live (2026-12-24): a Saber of Range 1 aimed, and a red panel lay under
 * every enemy on the board, the ones in the dark too.
 */

import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { nearestFirst, optionsShown } from "../../module/apps/canvas/seen-here.mjs";

const token = (id, isVisible) => ({ actor: { id }, isVisible });
const option = (unitId, legal) => ({ legal, placement: { unitId } });

describe("the Unit picker's options on a dark board", () => {
  const tokens = [token("near", true), token("far", true), token("dark", false)];

  it("leaves out a refused Unit this viewer cannot see, and one with no token", () => {
    const shown = optionsShown([option("near", true), option("far", false), option("dark", false), option("gone", false)], tokens);
    expect(shown.map((o) => o.placement.unitId)).toEqual(["near", "far"]);
  });

  it("keeps a legal target whatever is seen of it: the rules let the use name it", () => {
    expect(optionsShown([option("dark", true)], tokens)).toHaveLength(1);
  });

  it("keeps an option that names no Unit: a panel is not a secret", () => {
    expect(optionsShown([{ legal: false, placement: { panel: { i: 1, j: 1 } } }], tokens)).toHaveLength(1);
  });

  it("is what the picker paints and answers a click by", () => {
    const src = readFileSync("module/apps/canvas/targeting-layer.mjs", "utf8");
    const picker = src.slice(src.indexOf("async #unitPicker("), src.indexOf("/* ── Drawing"));
    expect(picker).toContain("for (const option of optionsShown(options))");
    expect(picker).toContain("optionsShown(options).find((o) => !o.legal && at(o))");
    // The refusal of an aim with no target named three enemies in the dark, with their Range (live).
    const report = src.slice(src.indexOf("function reportNothingLegal("), src.indexOf("function factionColor("));
    expect(report).toContain("nearestFirst(optionsShown(options), caster,");
  });

  it("reads its reasons from the nearest rival, and from the caster's own side last", () => {
    const at = (id, factionId, j) => ({ id, factionId, panel: { i: 5, j } });
    const units = [at("ownMaster", "red", 4), at("farRival", "blue", 12), at("nearRival", "blue", 9)];
    const options = units.map((u) => option(u.id, false));
    expect(nearestFirst(options, at("me", "red", 5), units).map((o) => o.placement.unitId)).toEqual(["nearRival", "farRival", "ownMaster"]);
  });
});
