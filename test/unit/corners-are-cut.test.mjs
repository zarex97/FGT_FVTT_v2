/**
 * @file Corners are cut, never rounded.
 * @see DESIGN.md (Shapes), styles/src
 */
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

describe("the Nocturne stylesheet", () => {
  it("rounds nothing: a corner is square, or the whole shape is a circle", () => {
    const files = readdirSync("styles/src").filter((f) => f.endsWith(".scss"));
    const scss = files.map((f) => readFileSync(`styles/src/${f}`, "utf8")).join("\n");
    const radii = [...scss.matchAll(/(?:border-radius|--fgt-radius):\s*([^;]+);/g)].map((m) => m[1].trim());
    expect(radii.length).toBeGreaterThan(40);
    expect([...new Set(radii)].sort()).toEqual(["0", "50%"]);
  });
});
