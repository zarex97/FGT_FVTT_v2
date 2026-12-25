/**
 * @file Who opens an ability gets the sheet meant for them.
 * @see module/apps/ability-editor/editor.mjs, module/apps/sheet-choice.mjs, docs/35-sheets-and-editor.md
 */
import { describe, it, expect, beforeAll } from "vitest";
import { withWorld, prepareWorld } from "../helpers/world.mjs";

beforeAll(prepareWorld, 60_000);

const world = {
  actors: [{ id: "saber", name: "Saber", type: "servant", system: {}, items: [{ id: "np", name: "Excalibur", type: "noblePhantasm", system: {} }] }],
  tokens: [{ id: "t1", actorId: "saber" }],
};

/** Open the ability as this kind of user: what the read sheet was asked, and what the editor itself drew. */
async function opened(isGM) {
  return withWorld(structuredClone(world), async (w) => {
    const { AbilityEditor } = await import("../../module/apps/ability-editor/editor.mjs");
    const read = [];
    class FGTItemSheet { constructor({ document }) { this.document = document; } async render(options) { read.push([this.document.name, options]); return this; } }
    const before = [CONFIG.Item, game.user];
    CONFIG.Item = { ...CONFIG.Item, sheetClasses: { noblePhantasm: { "fgt.FGTItemSheet": { cls: FGTItemSheet }, "fgt.AbilityEditor": { cls: AbilityEditor } } } };
    game.user = { ...game.user, isGM };
    // Foundry's own render, which the stand-in base class leaves out.
    const base = Object.getPrototypeOf(AbilityEditor.prototype);
    let drew = false;
    base.render = async function render() { drew = true; return this; };
    try {
      const editor = new AbilityEditor({ document: w.actor("Saber").items.find((i) => i.name === "Excalibur") });
      await editor.render({ force: true });
      await editor.render({ force: true });
      return { read, drew };
    } finally { delete base.render; [CONFIG.Item, game.user] = before; }
  });
}

describe("an ability's sheet", () => {
  it("is the read sheet for a player, and the editor never draws", async () => {
    const { read, drew } = await opened(false);
    expect(read[0]).toEqual(["Excalibur", { force: true }]);
    expect(drew).toBe(false);
  });

  it("is the editor for a GM", async () => {
    const { read, drew } = await opened(true);
    expect(read).toEqual([]);
    expect(drew).toBe(true);
  });
});
