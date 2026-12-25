/**
 * @file What a Watcher's board shows, and whom a line names as the one who runs the War.
 * @see module/documents/index.mjs#FGTScene, docs/36-canvas-layers.md
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import yaml from "js-yaml";
import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllGlobals());

describe("a Watcher's client", () => {
  const viewedBy = async (flags) => {
    for (const name of ["Actor", "Item", "ActiveEffect", "Combat", "Combatant", "TokenDocument"]) vi.stubGlobal(name, class {});
    vi.stubGlobal("Scene", class { tokenVision = true; prepareBaseData() {} });
    vi.stubGlobal("game", { user: flags && { getFlag: (scope, key) => flags[`${scope}.${key}`] } });
    vi.resetModules();
    const { FGTScene } = await import("../../module/documents/index.mjs");
    const scene = new FGTScene();
    scene.prepareBaseData();
    return scene.tokenVision;
  };

  it("reads a Scene as one without token vision, and no other client does", async () => {
    expect(await viewedBy({ "fgt.watcher": true })).toBe(false);
    expect(await viewedBy({})).toBe(true);
    expect(await viewedBy(null), "before the User is known").toBe(true);
  });
});

const NAMED = /\bGMs?\b|game ?master|foundry|\bf?vtt\b/i;

describe("the one who runs the War", () => {
  it("is the Overseer in every string, and the program under the System is not named", () => {
    const strings = JSON.parse(readFileSync("lang/en.json", "utf8"));
    expect(Object.keys(strings).length).toBeGreaterThan(1000);
    expect(Object.entries(strings).filter(([, text]) => NAMED.test(text))).toEqual([]);
  });

  it("is the Overseer in every text the content prints", () => {
    const files = readdirSync("packs/_source", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".yml"));
    expect(files.length).toBeGreaterThan(900);
    expect(files.filter((f) => NAMED.test(yaml.load(readFileSync(join("packs/_source", f), "utf8"))?.description ?? ""))).toEqual([]);
  });
});
