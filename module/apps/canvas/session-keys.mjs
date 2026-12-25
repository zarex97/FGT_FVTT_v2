/**
 * @file The keys an aiming session takes for itself.
 * @see docs/36-canvas-layers.md
 *
 * Layer 4. Foundry hears the same keydown on the same window: Escape opened its
 * main menu over the cancelled aim, and Tab turned to the next token.
 */

const TAKEN = new Set(["Escape", "Enter", " ", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/**
 * The key of this event when the session has it, and then nobody else does.
 * Every other key is reported and left alone. `null` while the player types.
 *
 * @param {KeyboardEvent} event
 * @returns {string|null}
 */
export function sessionKey(event) {
  const at = event.target;
  if (at?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(at?.tagName)) return null;
  if (TAKEN.has(event.key)) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  return event.key;
}
