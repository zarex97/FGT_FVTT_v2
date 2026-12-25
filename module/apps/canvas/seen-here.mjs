/**
 * @file Whether this client's own board shows a Unit.
 * @see docs/20-targeting.md, docs/36-canvas-layers.md
 *
 * Layer 4. What an aiming overlay paints on a panel says that a Unit stands
 * there, so it asks the canvas what the viewer may see before it paints.
 */

/**
 * @param {string} unitId
 * @param {object[]} [tokens] the canvas's tokens
 * @returns {boolean}
 */
export function seenHere(unitId, tokens = globalThis.canvas?.tokens?.placeables ?? []) {
  return tokens.some((token) => token.actor?.id === unitId && token.isVisible);
}

/**
 * The options a Unit picker may show: every legal one, since the use may name
 * it, and a refused one only when its Unit is on this viewer's screen. Red
 * panels in the dark told a player where each enemy out of Range stood, and the
 * refusal of an aim with no target named them. One that names no Unit stays.
 *
 * @param {Array<{legal: boolean, placement: {unitId: string}}>} options
 * @param {object[]} [tokens]
 * @returns {object[]}
 */
export function optionsShown(options, tokens) {
  return options.filter((o) => o.legal || !o.placement?.unitId || seenHere(o.placement.unitId, tokens));
}
