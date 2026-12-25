/**
 * @file An End Turn warning about the other side's Unit names it publicly (found live, #256).
 * @see module/engine/end-turn.mjs#unmetFor, module/rules/budget.mjs#copyPicksOwed
 *
 * Pressed live: Red's player read *"Scáthach must pick the two Skills Wisdom of
 * Dún Scáith copies before this Turn ends."* and *"Karna must choose which effect
 * a Skill starts with"*, about two Blue Lancers whose True Names were hidden.
 * The gate reads the whole board, so the other side's choice blocks this side's
 * Turn, and its message was built for the Unit's own player. The panel is a
 * Foundry application the test world does not stand in for, so this reads the
 * source; the press is in #256.
 */

import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

const SRC = readFileSync("module/apps/hud/turn-panel.mjs", "utf8").replace(/\r\n/g, "\n");
const COMBAT = readFileSync("module/documents/combat.mjs", "utf8");
const END_TURN = readFileSync("module/engine/end-turn.mjs", "utf8").replace(/\r\n/g, "\n");
const LANG = JSON.parse(readFileSync("lang/en.json", "utf8"));

describe("End Turn warnings, as the viewer reads them", () => {
  it("the panel, the refused press and the refused word pass through unmetFor", () => {
    expect(SRC).toMatch(/unmet: unmetFor\(verdict\.unmet, board\)/);
    expect(SRC).toMatch(/ui\.notifications\.warn\(unmetFor\(verdict\.unmet, currentBoard\(\)\)\[0\]\.message\)/);
    expect(COMBAT).toMatch(/ui\.notifications\.warn\(unmetFor\(unmet\)\[0\]\.message\)/);
    for (const src of [SRC, COMBAT]) expect(src).not.toMatch(/ui\.notifications\.warn\((verdict\.)?unmet\[0\]\.message\)/);
  });

  it("a Unit the viewer does not own is named by shownNameById, with no Skill", () => {
    const fn = END_TURN.slice(END_TURN.indexOf("export function unmetFor("), END_TURN.indexOf("/** One word at a time"));
    expect(fn).toMatch(/\.isOwner/);
    expect(fn).toMatch(/FGT\.HUD\.UnmetOther", \{ name: shownNameById\(w\.unitId, board\) \}/);
    expect(LANG["FGT.HUD.UnmetOther"]).toBe("{name} owes a choice before this Turn ends.");
  });
});
