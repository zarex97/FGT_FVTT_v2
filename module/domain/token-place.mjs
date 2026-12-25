/**
 * @file Where a token stands, as stored.
 * @see docs/17-movement-engine.md
 *
 * Layer 1. A `TokenDocument`'s own `x`, `y`, `elevation`, `width` and `height`
 * follow its picture: while a token walks, Foundry writes every frame's place
 * onto the document (`Token##animateFrame`), and the walk ends there only when
 * the last frame is drawn. A window nobody looks at draws no frames. So the GM
 * window of a War read a Lancer four panels from where it had stopped, and
 * refused its Attack as out of Range. `_source` holds the place that was saved.
 */

const PLACE = Object.freeze(["x", "y", "elevation", "width", "height", "depth", "shape", "level"]);

/**
 * The place fields of a token as they were saved, for Foundry's own readers to
 * take in place of the drawn ones (`getOccupiedGridSpaceOffsets(data)`).
 *
 * @param {object|null} doc a `TokenDocument`
 * @returns {{x?: number, y?: number, elevation?: number, width?: number, height?: number,
 *   depth?: number, shape?: number, level?: string}} the document's own where nothing is saved
 */
export function storedPlace(doc) {
  const from = doc?._source ?? doc ?? {};
  return Object.fromEntries(PLACE.filter((k) => from[k] !== undefined).map((k) => [k, from[k]]));
}
