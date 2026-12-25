/**
 * @file The surface a chat card sits on, and whose card it is to the reader.
 * @see docs/37-chat-and-log.md, DESIGN.md
 *
 * Pure: it reads and writes only what it is handed.
 */

/**
 * Mark a message that holds one of this system's cards (#364).
 *
 * Core draws every message on its parchment with near-black ink, and forces
 * the chat log light. `fgt` carries the `--fgt-*` tokens; `themed theme-dark`
 * turns core's own variables dark inside the card, so its buttons and links
 * agree with the plate; `fgt-message` is what the stylesheet keys the
 * message's frame on. A line the engine posts as plain paragraphs is a card
 * too: the Grail's coming stood on white parchment among dark cards
 * (2026-12-25). A player's chat line is left on core's parchment.
 *
 * The Classic look (`night: false`, `apps/ui-style.mjs`) keeps #366's card:
 * no forced night, so it follows the interface's theme as it did then.
 *
 * @param {HTMLElement} html the `li.chat-message` from `renderChatMessageHTML`
 * @param {object} [options]
 * @param {object|null} [options.message] the ChatMessage, to know the engine's own lines by
 * @param {boolean} [options.night] Nocturne's night palette; on by default
 * @returns {boolean} whether it was marked
 */
export function markSystemCard(html, { night = true, message = null } = {}) {
  if (!html?.querySelector?.(".fgt-card")) {
    const body = isEngineLine(message) ? html?.querySelector?.(".message-content") : null;
    if (!body) return false;
    body.classList.add("fgt-card");
  }
  html.classList.add("fgt", "fgt-message");
  if (night) html.classList.add("themed", "theme-dark");
  return true;
}

/** Core's style for a message nobody typed: a typed line is out of character, in character or an emote. */
const STYLE_OTHER = 0;

/**
 * Is this a line the engine wrote? It has core's plain style, no dice, and opens
 * with a block of its own; a typed whisper has the same style and is bare text.
 *
 * @param {object|null} message
 * @returns {boolean}
 */
function isEngineLine(message) {
  return Boolean(message) && (message.style ?? STYLE_OTHER) === STYLE_OTHER && !message.isRoll
    && /^\s*<(p|h\d|ul|ol|div)\b/i.test(message.content ?? "");
}

/**
 * Whose card this is, to the one reading it (#364): the banner across its top,
 * the frame's hue, and which side of the duel is marked YOU.
 *
 * A GM runs every side, so a GM reads `gm` whatever they own. A player who
 * holds both sides (one table, two factions) reads `both`.
 *
 * @param {object} viewer
 * @param {boolean} viewer.isGM
 * @param {boolean} viewer.ownsActor the attacker, or a Skill's caster
 * @param {boolean} viewer.ownsTarget the defender, or one a Skill landed on
 * @returns {"gm"|"both"|"attacker"|"defender"|"observer"}
 */
/**
 * Is this attack card closed to this reader?
 *
 * An area Attack that caught a Unit its attacker could not see (#381): an Evade or
 * Heads leaves no trace on the attacker's side, for only the defender's side and
 * the GM saw it. Its card opens when the damage lands, which is Tails, since that
 * ends Presence Concealment.
 *
 * @param {object} args
 * @param {object} args.state the Process
 * @param {object|null} [args.result] the damage result
 * @param {boolean} [args.isGM]
 * @param {boolean} [args.seesDefender] the reader may observe the defender
 * @returns {boolean}
 */
export function unseenCard({ state, result = null, isGM = false, seesDefender = false } = {}) {
  if (!state?.unseenByAttacker || isGM || seesDefender) return false;
  return !result || result.flags?.concealmentVeil?.heads === true;
}

/**
 * The reader's role on a card.
 *
 * @param {{isGM?: boolean, ownsActor?: boolean, ownsTarget?: boolean}} [args]
 * @returns {string}
 */
export function viewerRole({ isGM = false, ownsActor = false, ownsTarget = false } = {}) {
  if (isGM) return "gm";
  if (ownsActor && ownsTarget) return "both";
  if (ownsActor) return "attacker";
  if (ownsTarget) return "defender";
  return "observer";
}
