/**
 * @file The draft of a War: what it opens on, how its slots are drawn, and building one with no wizard.
 * @see docs/31-war-setup-and-summoning.md
 *
 * Layer 3. The wizard (`apps/setup-wizard.mjs`) kept its draw and its opening values to itself, so a
 * caller that is not a window could not build a War: `commitWar` takes a `random` slot with nothing in
 * it for ready and fails half-way, at the summon. Both callers draw, open and refuse through here.
 */

import { blank, candidatesFor, defaultContainers, grantsOf, validateRoster } from "../rules/war-setup.mjs";
import { normalizeFactions } from "../rules/factions.mjs";
import { ESSENCE_LIMITS, grantsParameter } from "../rules/master-essence.mjs";
import { WAR_RULE_KEYS, coerceWarRule, warRuleProblem, warRuleSpec } from "../domain/war-rules.mjs";
import { worldDefaults } from "./war.mjs";
import { servantCatalogue, prepareSummon } from "./summon.mjs";
import { essenceCatalogue, essenceDraftOptions } from "./master-essence.mjs";
import { commitWar, plannedBases } from "./war-setup.mjs";

/** Turns per round, defaulted from the war type (Ch. 04). */
export const TURNS_BY_WAR = Object.freeze({ greatHolyGrailWar: 3, holyGrailWar: 8, custom: 3 });

/**
 * A War nobody has configured yet: the world's defaults for a new War, every War
 * Rule and the roster (`engine/war.mjs#worldDefaults`), and the slots empty.
 *
 * The world settings ARE only that -- the defaults a new War starts from -- and
 * the War built here keeps its own copy (`commitWar`). Without this the wizard
 * opened on Advanced in a world whose default said Normal.
 *
 * @returns {object}
 */
export function openingDraft() {
  const d = worldDefaults();
  return {
    ...d,
    homeBaseDepth: 3,
    region: d.region ?? "",
    turnsPerRound: Number(d.turnsPerRound ?? TURNS_BY_WAR[d.warType] ?? 3),
    sceneId: "",
    sceneName: "",
    // The new War's own roster (a War Rule). Seeded from the world's default
    // roster and written onto the War at commit, never onto the War the GM is
    // looking at while building this one.
    factions: normalizeFactions(d.factions ?? []),
    containers: [],
    prepared: {},
    // A custom war's own Essence limits (#241 reading 1). The published ones
    // otherwise.
    essenceLimits: { ...ESSENCE_LIMITS },
  };
}

/**
 * Pick a Servant for this container and roll its plan, onto the draft.
 *
 * A fixed container keeps the pick it was given and is never drawn away from
 * it; `force` only re-rolls its dice. A slot nothing can fill is left as it is:
 * `draftRefusals` says so.
 *
 * @param {object} draft written: `prepared`, and the container's own fields
 * @param {object} container one of `draft.containers`
 * @param {object[]} catalogue
 * @param {{force?: boolean}} [options]
 * @returns {Promise<void>}
 */
export async function drawContainer(draft, container, catalogue, { force = false } = {}) {
  let contentId = container.contentId;

  if (container.fill !== "fixed" && (force || !contentId)) {
    const taken = draft.drawPolicy === "unique"
      ? draft.containers.filter((c) => c.id !== container.id).map((c) => c.contentId).filter(Boolean)
      : [];
    const candidates = candidatesFor(container, catalogue,
      { policy: draft.drawPolicy, taken, grandOrder: Boolean(draft.grandOrder) });
    if (candidates.length === 0) return;
    const roll = await new Roll(`1d${candidates.length}`).evaluate();
    contentId = candidates[roll.total - 1];
    container.contentId = contentId;
  }

  if (!contentId) return;
  // No `masterId` here: the Master does not exist until commit, and its rank
  // grant applies AFTER the rolls, so nothing about it can change a die
  // already thrown. That is the summon dialog's rule, for its reason.
  const prepared = await prepareSummon({
    contentId, region: draft.region || null, masterGrants: grantsOf(container),
  });
  if (!prepared) return;
  draft.prepared[container.id] = prepared;

  // Recorded on the CONTAINER so `validateRoster` -- which is pure and takes
  // no documents -- can refuse a war whose choice was never made.
  const offered = [...(prepared.sheet?.npChoice ?? [])];
  container.npOptions = offered;
  if (!offered.includes(container.npChoice)) container.npChoice = null;
}

/**
 * Everything wrong with this draft, each with the line a person reads.
 *
 * @param {object} draft
 * @param {object[]} catalogue
 * @param {object[]} essences
 * @returns {Array<{containerId: string|null, code: string, message: string, text: string}>}
 */
export function draftRefusals(draft, catalogue, essences) {
  const classOf = (id) => draft.containers.find((c) => c.id === id)?.classContainer;
  return validateRoster(draft.containers, normalizeFactions(draft.factions ?? []), catalogue, {
    policy: draft.drawPolicy, essences: essenceDraftOptions(draft, essences), grandOrder: Boolean(draft.grandOrder),
  }).map((r) => ({
    ...r,
    text: game.i18n.format(r.message, {
      class: classOf(r.containerId) ? game.i18n.localize(`FGT.Class.${classOf(r.containerId)}`) : "", ...(r.detail ?? {}),
    }),
  }));
}

/**
 * @typedef {object} SlotChoice
 * @property {string} classContainer a core Class, or `extra`
 * @property {string|null} [contentId] the Servant it holds; left out, the slot is drawn
 * @property {string|null} [essenceId] its Master's Essence
 * @property {string|null} [paramPlus] the Parameter a High Rank Master adds a `+` to
 */

/**
 * One slot a table filled in, as a container of the draft.
 *
 * @param {string} factionId
 * @param {SlotChoice} slot
 * @param {number} index
 * @returns {object}
 */
function slotOf(factionId, { classContainer, contentId = null, essenceId = null, paramPlus = null }, index) {
  return { ...blank(factionId, classContainer, index), fill: contentId ? "fixed" : "random", contentId, essenceId, paramPlus };
}

/**
 * Build a War from what a table chose, with no window: draw every slot, build
 * the board, begin the War and lift Foundry's pause. The GM's client only.
 *
 * It answers rather than throws, and `stage` is what the caller needs to know:
 * after `validate` nothing was written, after `write` a part of a War may stand.
 *
 * @param {object} chosen
 * @param {Record<string, unknown>} [chosen.rules] War Rules by key; the world's defaults fill the rest
 * @param {object[]} chosen.factions the roster, with the players' user ids
 * @param {Record<string, Record<string, string>>} [chosen.picks] by faction id, then by
 *   Servant content id: which of its two Noble Phantasms that side plays
 * @param {Record<string, Array<SlotChoice>>} [chosen.slots] by faction id: that side's slots, in
 *   order, in place of the seven core Classes left to the draw
 * @param {(draft: object) => Promise<{combat: object}>} [commit] what builds the board
 * @returns {Promise<{ok: true, combatId: string}|{ok: false, stage: "validate"|"write", message: string}>}
 */
export async function buildFromDraft({ rules = {}, factions = [], picks = {}, slots = {} } = {}, commit = commitWar) {
  const refuse = (message) => ({ ok: false, stage: "validate", message });
  if (!game.user?.isGM) return refuse(game.i18n.localize("FGT.Setup.GMOnly"));

  /** @type {object} */
  let draft;
  try {
    for (const [key, value] of Object.entries(rules)) {
      if (!warRuleProblem(key, value)) continue;
      const name = warRuleSpec(key)?.name;
      return refuse(game.i18n.format("FGT.Setup.Refusal.badRule", { rule: name ? game.i18n.localize(name) : key, value: String(value) }));
    }
    draft = { ...openingDraft(), factions: normalizeFactions(factions) };
    for (const key of WAR_RULE_KEYS) if (key !== "factions" && key in rules) draft[key] = coerceWarRule(key, rules[key]);
    draft.containers = draft.factions.flatMap((f) => (slots[f.id]
      ? slots[f.id].map((slot, i) => slotOf(f.id, slot, i))
      : defaultContainers([f])));
    // Throws on a shape with no Home Bases: a Great Holy Grail War of one side.
    plannedBases(draft, draft.factions);

    const catalogue = await servantCatalogue({ ruleset: draft.ruleset });
    const essences = await essenceCatalogue();
    for (const container of draft.containers) {
      // Only a High Rank Master grants the `+`, whatever the caller sent.
      if (!grantsParameter(essences.find((e) => e.contentId === container.essenceId)?.rank ?? null)) container.paramPlus = null;
      await drawContainer(draft, container, catalogue);
      const pick = picks[container.factionId]?.[container.contentId];
      if ((container.npOptions ?? []).includes(pick)) container.npChoice = pick;
    }
    const refusals = draftRefusals(draft, catalogue, essences);
    if (refusals.length > 0) return refuse([...new Set(refusals.map((r) => r.text))].join(" "));
  } catch (err) {
    console.error("FGT | War draft:", err);
    return refuse(err.message);
  }

  try {
    const { combat } = await commit(draft);
    await combat.startCombat();
    // Foundry opens a world paused, and a paused player's token does not move.
    if (game.paused) await game.togglePause(false, { broadcast: true });
    return { ok: true, combatId: combat.id };
  } catch (err) {
    console.error("FGT | War setup:", err);
    return { ok: false, stage: "write", message: err.message };
  }
}
