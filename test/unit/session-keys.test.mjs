/**
 * @file An aiming session's keys are its own (live, 2026-12-24: Escape
 * cancelled the aim and opened Foundry's main menu too).
 * @see module/apps/canvas/session-keys.mjs, docs/36-canvas-layers.md
 */
/* global EventTarget, Event */
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { sessionKey } from "../../module/apps/canvas/session-keys.mjs";

/** Press a key on a window that Foundry listens to as well. */
function press(key, target = null) {
  const window = new EventTarget();
  let foundry = 0;
  let got;
  window.addEventListener("keydown", (e) => { got = sessionKey(e); }, true);
  window.addEventListener("keydown", () => { foundry += 1; });
  const event = new Event("keydown", { cancelable: true });
  Object.defineProperty(event, "key", { value: key });
  if (target) Object.defineProperty(event, "target", { value: target });
  window.dispatchEvent(event);
  return { got, foundry };
}

describe("an aiming session's keys", () => {
  it("keeps Escape, Enter, Space, Tab and the arrows from Foundry", () => {
    for (const key of ["Escape", "Enter", " ", "Tab", "ArrowLeft"]) expect(press(key)).toEqual({ got: key, foundry: 0 });
  });
  it("reports any other key and leaves it alone", () => {
    expect(press("r")).toEqual({ got: "r", foundry: 1 });
  });
  it("takes nothing while the player types", () => {
    expect(press("Enter", { tagName: "TEXTAREA" })).toEqual({ got: null, foundry: 1 });
    expect(press(" ", { isContentEditable: true })).toEqual({ got: null, foundry: 1 });
  });
  it("is how both of the layer's key handlers read a key", () => {
    const src = readFileSync("module/apps/canvas/targeting-layer.mjs", "utf8");
    expect(src.match(/addEventListener\("keydown"/g)).toHaveLength(2);
    expect(src.match(/= sessionKey\(event\)/g)).toHaveLength(2);
    expect(src).not.toContain("event.key");
  });
});
