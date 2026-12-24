/**
 * The file a page outside Foundry sets a War up from (`tools/build-lobby-manifest.mjs`).
 */
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync } from "node:fs";
import { loadSource } from "../../tools/lib/load.mjs";
import { compileCorpus } from "../../tools/lib/content.mjs";
import { lobbyManifest } from "../../tools/lib/lobby-manifest.mjs";
import { WAR_RULE_KEYS, warRuleProblem } from "../../module/domain/war-rules.mjs";

describe("lobbyManifest", () => {
  let manifest;
  beforeAll(async () => {
    const { files } = await loadSource("packs/_source");
    manifest = lobbyManifest(compileCorpus(files).compiled, JSON.parse(readFileSync("lang/en.json", "utf8")));
  }, 60_000);

  it("holds every War Rule but the two that name factions, each with a label a person reads", () => {
    expect(manifest.rules.map((r) => r.key)).toEqual(WAR_RULE_KEYS.filter((k) => !["factions", "chaldeaFaction"].includes(k)));
    for (const r of manifest.rules) {
      expect(r.label, r.key).not.toMatch(/^FGT\./);
      for (const o of r.options ?? []) expect(o.label, r.key).not.toMatch(/^FGT\./);
    }
  });

  it("offers only values the build takes, and a default among them", () => {
    for (const r of manifest.rules) {
      expect(warRuleProblem(r.key, r.default), r.key).toBeNull();
      for (const o of r.options ?? []) expect(warRuleProblem(r.key, o.value), `${r.key} ${o.value}`).toBeNull();
    }
  });

  it("has one Normal Servant per Class, and the two Noble Phantasms of the three who choose", () => {
    expect(manifest.rosters.normal.map((s) => s.classes)).toHaveLength(7);
    expect(new Set(manifest.rosters.normal.flatMap((s) => s.classes))).toEqual(new Set(manifest.classes.map((c) => c.id)));
    const choosers = manifest.rosters.normal.filter((s) => s.npChoice.length > 0);
    expect(choosers.map((s) => s.name)).toEqual(["Archer", "Berserker", "Caster"]);
    const [a, b] = choosers[0].npChoice;
    expect([a.name, b.name]).toEqual(["Noble Phantasm (a)", "Noble Phantasm (b)"]);
    expect(a.text).toMatch(/^\(Active\) Range=2 to 5 panels\. Hits a 3x3 panel area/);
    expect(a.text).not.toMatch(/[<[]/);
  });
});
