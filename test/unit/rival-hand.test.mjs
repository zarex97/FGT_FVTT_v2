/**
 * @file A rival's cursor, ruler, pings, targets and planned moves are not drawn (live 2026-12-25).
 * @see module/apps/canvas/rival-hand.mjs
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const war = { closedInfo: true };
vi.mock("../../module/engine/war.mjs", () => ({ warRule: (key) => war[key] }));
vi.mock("../../module/engine/board.mjs", () => ({
  factionOfUser: (id) => ({ isa: { id: "red" }, ivo: { id: "red" }, ana: { id: "blue" } })[id] ?? null,
}));
const { isRivalHand, registerRivalHand } = await import("../../module/apps/canvas/rival-hand.mjs");

const user = (id, isGM = false) => ({ id, isGM });

describe("whose hand is a rival's", () => {
  beforeEach(() => { war.closedInfo = true; });

  it("is the other Faction's, and never one's own or an ally's", () => {
    expect(isRivalHand(user("isa"), user("ana"))).toBe(true);
    expect(isRivalHand(user("isa"), user("ivo"))).toBe(false);
    expect(isRivalHand(user("ana"), user("ana"))).toBe(false);
  });

  it("is nobody's for the GM, of the GM, for a Watcher, or with the information open", () => {
    expect(isRivalHand(user("isa"), user("gm", true))).toBe(false);
    expect(isRivalHand(user("gm", true), user("ana"))).toBe(false);
    expect(isRivalHand(user("isa"), user("watcher"))).toBe(false);
    war.closedInfo = false;
    expect(isRivalHand(user("isa"), user("ana"))).toBe(false);
  });
});

describe("the ways in", () => {
  const saved = { CONFIG: globalThis.CONFIG, game: globalThis.game };
  afterEach(() => Object.assign(globalThis, saved));

  it("hand Foundry nothing of a rival's, and an ally's as it came", async () => {
    war.closedInfo = true;
    const got = [];
    class Controls {
      drawCursor() { return { visible: true }; }
      updateCursor(u, p) { got.push(["cursor", u.id, p]); }
      updateRuler(u, d) { got.push(["ruler", u.id, d]); }
      async handlePing(u) { got.push(["ping", u.id]); return true; }
    }
    class Tokens { _updatePlannedMovements(u, m) { got.push(["plan", u.id, m]); } }
    class User { constructor(id) { this.id = id; } _onUpdateTokenTargets(ids) { got.push(["targets", this.id, ids]); } }
    globalThis.CONFIG = { Canvas: { layers: { controls: { layerClass: Controls }, tokens: { layerClass: Tokens } } }, User: { documentClass: User } };
    globalThis.game = { user: user("ana") };
    registerRivalHand();
    const controls = new CONFIG.Canvas.layers.controls.layerClass();
    const tokens = new CONFIG.Canvas.layers.tokens.layerClass();
    const all = async (id) => {
      const u = new CONFIG.User.documentClass(id);
      controls.updateCursor(u, "p"); controls.updateRuler(u, "r"); await controls.handlePing(u);
      tokens._updatePlannedMovements(u, "m"); u._onUpdateTokenTargets(["t"]);
      return { drawn: controls.drawCursor(u).visible, got: got.splice(0) };
    };
    expect(await all("isa")).toEqual({ drawn: false, got: [["cursor", "isa", null], ["ruler", "isa", null], ["plan", "isa", null], ["targets", "isa", []]] });
    expect(await all("ana")).toEqual({ drawn: true, got: [["cursor", "ana", "p"], ["ruler", "ana", "r"], ["ping", "ana"], ["plan", "ana", "m"], ["targets", "ana", ["t"]]] });
  });
});
