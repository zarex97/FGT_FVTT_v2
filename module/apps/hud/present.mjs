/**
 * @file The action bar's view-model.
 * @see docs/34-action-bar.md
 *
 * Layer 4, and deliberately PURE: no Foundry globals, no documents. The bar
 * renders exactly what this returns, so every state the design names is
 * testable against literals. Same split, and the same reason, as
 * `apps/actor-sheet/present.mjs`.
 */

import { ticksLabel, isBlankPortrait } from "../actor-sheet/present.mjs";
import { ticks } from "../../domain/tick.mjs";

// One reader of "no face", the sheet's; re-exported for the bar's callers.
export { isBlankPortrait };

/**
 * How far the board must slide up for a Unit to stand clear of the bar, with one panel of the board below it to spare.
 *
 * @param {{left: number, right: number, bottom: number}} unit the Unit's footprint on the screen, in pixels
 * @param {{left: number, right: number, top: number}} bar the bar's place on the screen
 * @param {number} panel one panel's side on the screen
 * @returns {number} pixels, 0 when the bar does not reach it
 */
export function slideClearOf(unit, bar, panel) {
  if (unit.right <= bar.left || unit.left >= bar.right || unit.bottom <= bar.top) return 0;
  return unit.bottom + panel - bar.top;
}

/** The rows, in the order they are shown. */
const ROW_ORDER = Object.freeze(["pinned", "actions", "skills", "np", "modes", "fields", "effects"]);

/** Which row an ability's group lands in. */
const GROUP_ROW = Object.freeze({ skill: "skills", np: "np", mode: "modes" });

/** Foundry's default Item icon, which every authored ability carries. */
const DEFAULT_ITEM_ICON = "icons/svg/item-bag.svg";

/**
 * The glyph a kind of ability shows when it has no art of its own (#364).
 * Shared with the actor sheet's skill rows, so a kind reads the same on both.
 */
export const GROUP_GLYPH = Object.freeze({
  skill: "fa-solid fa-bolt", np: "fa-solid fa-star", mode: "fa-solid fa-toggle-on",
});

/**
 * An ability's picture: its own art, or its kind's glyph in place of
 * Foundry's item bag (#364). Every one of the roster's abilities carries the
 * bag, so a row of them said nothing about which was which.
 *
 * @param {{img?: string|null, group?: string}} ability
 * @returns {{img: string|null, icon: string|null}}
 */
export function abilityArt(ability) {
  const img = ability?.img && ability.img !== DEFAULT_ITEM_ICON ? ability.img : null;
  return { img, icon: img ? null : (GROUP_GLYPH[ability?.group] ?? GROUP_GLYPH.skill) };
}

/**
 * The portrait block: which face and which name the viewer is entitled to.
 *
 * Mirrors `apps/actor-sheet/context.mjs`'s `portraitImg` and
 * `rules/identity.mjs#publicNameOf`. Concealment applies to an unrevealed
 * SERVANT and to nothing else, and never to the unit's own owner — the
 * concealment is from opponents, not from the player running it.
 *
 * @param {object} unit
 * @param {{img: string, defaultImage: string|null, publicName: string, trueName: string, isOwner: boolean}} view
 * @returns {{img: string, name: string, subtitle: string|null}}
 */
export function portraitBlock(unit, { img, defaultImage, publicName, trueName, isOwner }) {
  const concealed = unit?.kind === "servant" && !unit?.identityRevealed && !isOwner;
  // No face of its own (Foundry's silhouette): its authored class image, so
  // the medal shows a crest and not a placeholder (#364).
  const own = isBlankPortrait(img) && defaultImage ? defaultImage : img;
  return {
    img: concealed ? (defaultImage || img) : own,
    name: concealed ? publicName : trueName,
    subtitle: concealed ? null : (publicName === trueName ? null : publicName),
  };
}

/**
 * Which verdict a MODE's slot shows: the one its press would act on.
 *
 * The sheet's switch (`FGTActorSheet.toggleMode`) asks `rules/modes.mjs#
 * canToggleMode` either way, and only a mode `pricedOnEntry` then goes through
 * the use path. The bar asked the use gate for every switch ON, so it greyed
 * Invisible Air "Ready from Round 2" while the press went through, and lit it
 * through Strike Air's lockout while the press refused (#230, found live).
 *
 * @param {object} args
 * @param {boolean} args.ending the mode is on and the press switches it off
 * @param {{ok: boolean}} args.toggle `canToggleMode`'s verdict for this press
 * @param {boolean} args.priced `rules/modes.mjs#pricedOnEntry`
 * @param {() => {ok: boolean}} args.use the use gate, asked only when the press would ask it
 * @returns {{ok: boolean}}
 */
export function modeSlotVerdict({ ending, toggle, priced, use }) {
  if (ending || toggle?.ok === false || !priced) return toggle;
  return use();
}

/**
 * How much of a Cooldown is still to run, 0-100, for the slot's closing wipe
 * (#364). `cooldownMax` is the authored ◈ expression ("4◈"), not a number. A
 * Cooldown longer than its own maximum (one that was increased) reads full; a
 * maximum that cannot be read reads full too, since the label beside it still
 * says how long is left.
 *
 * @param {number} remaining turns
 * @param {string|number|null} max the authored Cooldown
 * @param {number} turnsPerRound
 * @returns {number}
 */
export function cooldownPct(remaining, max, turnsPerRound) {
  let total;
  try { total = ticks(max, { turnsPerRound }); } catch { return 100; }
  if (!(total > 0)) return 100;
  return Math.min(100, Math.round((remaining / total) * 100));
}

/**
 * One slot, with every state the bar draws.
 *
 * @param {object} ability a snapshot ability entry
 * @param {object} view
 * @param {{ok: boolean, reason?: string}} view.verdict from `rules/costs.mjs#canUseAbility`
 * @param {object|null} [view.cost] from `apps/actor-sheet/present.mjs#abilityCost`
 * @param {number} [view.turnsPerRound]
 * @param {{isAttack: boolean}|null} [view.counter] set while the bar is armed
 *   for a Ch. 21 Counter; `isAttack` is whether THIS ability could answer one
 * @returns {object}
 */
export function slotFor(ability, { verdict, cost = null, turnsPerRound = 3, counter = null }) {
  const remaining = ability?.cooldownRemaining ?? 0;
  const cooldown = remaining > 0
    ? { remaining, label: ticksLabel(remaining, turnsPerRound), pct: cooldownPct(remaining, ability?.cooldownMax, turnsPerRound) }
    : null;

  // A ring says "this is switched on", which is a different fact from "this is
  // unavailable" and must not be drawn as one.
  let ring = null;
  if (ability?.isNP && ability?.fieldOpen) ring = "built";
  else if (ability?.active) ring = "on";

  const refused = verdict?.ok === false;
  // Used ON its Cooldown at a price the gate accepted: Mana Burst inside the
  // ZON, its Master paying 20 (#230). The clock still shows; the slot is live.
  const overCooldown = !refused && verdict?.overCooldown ? verdict.overCooldown : null;
  // Ch. 21. While the bar is armed for a Counter, an ability that is not an
  // Attack is not a choice -- and it is DIMMED with a reason rather than
  // hidden, so a player can see that their buff exists and is simply not an
  // answer to being attacked.
  const notAnAttack = Boolean(counter) && counter.isAttack === false;

  return {
    id: ability?.id ?? null,
    name: ability?.name ?? "",
    img: ability?.img ?? null,
    cost,
    cooldown,
    ring,
    // The glow. True only for something that could actually answer, which is a
    // different question from whether it can be AFFORDED: an unaffordable
    // Noble Phantasm still glows, and still says why it is disabled.
    counter: Boolean(counter) && counter.isAttack === true,
    disabled: refused || (Boolean(cooldown) && !overCooldown) || notAnAttack,
    overCooldown,
    // A Mode's tally toward its end, while it is on (#288): "4/7".
    tally: ability?.active && Number(ability?.endsAfter?.count) > 0
      ? { tally: ability.tally ?? 0, count: Number(ability.endsAfter.count) } : null,
    // The reason travels with the slot so the tooltip can say it. A dead
    // control with no explanation is how a player concludes the system is
    // broken (`rules/modes.mjs` states the same rule for `cannotDeactivate`).
    reason: notAnAttack
      ? "notAnAttack"
      : (refused ? (verdict.reason ?? "unavailable") : (cooldown && !overCooldown ? "cooldown" : null)),
  };
}

/**
 * Every row the bar shows, in order, omitting the empty ones.
 *
 * A row that would be empty is left out rather than drawn blank: a Master has
 * three rows and Medusa has seven, and an empty "Noble Phantasms" heading on a
 * Civilian is noise.
 *
 * @param {object} args
 * @param {object[]} args.actions from `rules/actions.mjs#availableActions`
 * @param {object[]} args.abilities slot-shaped, each carrying a `group`
 * @param {object[]} [args.fields] slot-shaped
 * @param {object[]} [args.effects] slot-shaped
 * @param {string[]} [args.pins] ability ids
 * @returns {Array<{id: string, label: string, slots: object[]}>}
 */
export function rowsFor({ actions = [], abilities = [], fields = [], effects = [], pins = [] }) {
  /** @type {Record<string, object[]>} */
  const buckets = { pinned: [], actions: [], skills: [], np: [], modes: [], fields, effects };

  for (const action of actions) {
    // The same "switched on" ring a mode wears, for an action whose context
    // says it is on: Carry Master, and a resurface the Storm Border has waiting
    // (#191). `on` was computed for the pressed state and never drawn.
    buckets.actions.push({
      ...action, isAction: true, id: action.id, name: action.label, ring: action.context?.on ? "on" : null,
    });
  }
  const shown = abilities.map((ability) => ({ ...ability, ...abilityArt(ability) }));
  for (const ability of shown) {
    const row = GROUP_ROW[ability.group] ?? "skills";
    buckets[row].push(ability);
  }
  // A pin is a SHORTCUT into the rows below, never a replacement, so the same
  // ability appears twice by design and nothing can be hidden by pinning.
  for (const id of pins) {
    const found = shown.find((a) => a.id === id);
    if (found) buckets.pinned.push(found);
  }

  return ROW_ORDER
    .filter((id) => (buckets[id] ?? []).length > 0)
    .map((id) => ({ id, label: `FGT.HUD.Row.${id}`, slots: buckets[id] }));
}
