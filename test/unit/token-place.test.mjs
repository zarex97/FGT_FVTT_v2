/**
 * @file The board reads where a token was saved, not where its picture is.
 * @see module/domain/token-place.mjs, docs/surprises/2026-12-25-gm-window-reads-the-drawn-place.md
 *
 * Seen live on 2026-12-25: Red's Lancer walked beside Blue's, the GM window was
 * covered and drew no frame, and the Attack was refused as out of Range.
 */

import { describe, it, expect, beforeAll } from "vitest";
import { withWorld, prepareWorld } from "../helpers/world.mjs";
import { storedPlace } from "../../module/domain/token-place.mjs";

beforeAll(prepareWorld, 60_000);

describe("storedPlace", () => {
  it("answers the saved place while the document follows the picture", () => {
    expect(storedPlace({ x: 500, y: 300, elevation: 0, _source: { x: 500, y: 600, elevation: 0, width: 1 } }))
      .toEqual({ x: 500, y: 600, elevation: 0, width: 1 });
  });

  it("names no field nobody saved, so Foundry's reader falls back to its own", () => {
    expect(Object.keys(storedPlace({ x: 1, y: 2 }))).toEqual(["x", "y"]);
    expect(storedPlace(null)).toEqual({});
  });
});

describe("the board while a token walks", () => {
  it("has the Unit where its walk ended", async () => {
    await withWorld({
      actors: [{ id: "lancer", name: "Lancer", type: "servant" }],
      tokens: [{ id: "tLancer", actorId: "lancer", x: 500, y: 600 }],
    }, async (w) => {
      // What `Token##animateFrame` writes on the first frame of the walk.
      w.tokens.get("tLancer").doc.y = 300;
      const { currentBoard } = await import("../../module/engine/board.mjs");
      expect(currentBoard().units.find((u) => u.id === "lancer").panel).toMatchObject({ i: 6, j: 5 });
    });
  });
});
