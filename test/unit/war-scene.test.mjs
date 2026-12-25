/**
 * The scene a War is built on is the one the GM's screen shows: everything after
 * `ensureScene` reads the board off the canvas (`engine/war-setup.mjs#boardDrawn`).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { ensureScene, boardDrawn, GRID_REQUIREMENTS } from "../../module/engine/war-setup.mjs";

const saved = {};
beforeEach(() => { for (const k of ["game", "foundry", "canvas"]) saved[k] = globalThis[k]; });
afterEach(() => { Object.assign(globalThis, saved); });

function sceneOf(active) {
  const scene = { id: "s1", active, activate: vi.fn(), view: vi.fn(), update: vi.fn() };
  globalThis.game = { scenes: new Map([["s1", scene]]), settings: { get: () => false }, i18n: { localize: (k) => k } };
  globalThis.foundry = { utils: { getProperty: (_o, key) => GRID_REQUIREMENTS[key] } };
  return scene;
}

describe("a War on a scene that exists already", () => {
  it("is viewed when it is active already and the GM looks elsewhere", async () => {
    const scene = sceneOf(true);
    await ensureScene({ size: 13, name: "x", sceneId: "s1" });
    expect(scene.activate).not.toHaveBeenCalled();
    expect(scene.view).toHaveBeenCalledOnce();
  });

  it("is activated when it is not", async () => {
    const scene = sceneOf(false);
    await ensureScene({ size: 13, name: "x", sceneId: "s1" });
    expect(scene.activate).toHaveBeenCalledOnce();
  });

  it("is only viewed when another War is in play", async () => {
    const scene = sceneOf(false);
    await ensureScene({ size: 13, name: "x", sceneId: "s1", activate: false });
    expect(scene.activate).not.toHaveBeenCalled();
    expect(scene.view).toHaveBeenCalledOnce();
  });

  it("waits for its own board, and says so when it never comes", async () => {
    const scene = sceneOf(true);
    globalThis.canvas = { ready: true, scene: { id: "another" } };
    await expect(boardDrawn(scene, { seconds: 0.05 })).rejects.toThrow("FGT.Setup.BoardNotDrawn");
    setTimeout(() => { globalThis.canvas.scene = { id: "s1" }; }, 50);
    await boardDrawn(scene, { seconds: 5 });
  });
});

it("a release builds and ships the lobby manifest a Room reads", () => {
  const flow = readFileSync(".github/workflows/release.yml", "utf8");
  expect(flow).toMatch(/npm run build:lobby/);
  expect(flow).toMatch(/cp -r .*\blobby-manifest\.json\b.* dist\/fgt/);
});
