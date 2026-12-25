/**
 * @file The war's container roster — which slots exist and what may fill them.
 * @see docs/29-environment.md, docs/06-units-and-stats.md
 *
 * Layer 2 (rules). Pure: it takes the catalogue as an argument and returns the
 * candidates, and the caller rolls. That split is what lets the setup wizard
 * show every draw before committing, with a per-container re-draw — the same
 * reason `prepareSummon` returns a plan rather than an actor.
 *
 * A **container** is the unit of setup. `ServantData.classContainer` has always
 * recorded which container a Servant occupies; nothing recorded that the war
 * HAS containers, which faction owns them, or that one is empty. That last is
 * the case this module exists for: the reference roster holds no Saber at all,
 * so every war built today has a slot the pool cannot fill, and Ch. 34 requires
 * that be shown with its reason rather than silently skipped.
 */

import { STANDARD_CLASSES } from "../domain/enums.mjs";
import { essenceRefusals } from "./master-essence.mjs";

/**
 * The seven classes a war always has a container for.
 *
 * A slice of `SERVANT_CLASSES` rather than a second list: the enum already
 * orders the seven first and the extras after, and two lists would drift.
 */
export const CORE_CLASSES = STANDARD_CLASSES;

/**
 * The catch-all container.
 *
 * *"Extra classes will all be counted towards the same slot: if you assign a
 * slot for extra, any Servant that is not from the seven regular classes could
 * be summoned."* So this is a **container, not a class** — nothing is ever *of*
 * class `extra`, and no Servant sheet may state it.
 */
export const EXTRA = "extra";

/**
 * @typedef {object} Container
 * @property {string} id
 * @property {string} factionId
 * @property {string} classContainer one of `CORE_CLASSES`, or `EXTRA`
 * @property {"random"|"fixed"} fill
 * @property {string|null} contentId the Servant drawn or chosen
 * @property {string|null} servantId the actor, after commit
 * @property {string|null} masterId the actor, after commit
 * @property {string|null} npChoice Normal's "select NP (a) or (b)"
 * @property {number} [legionOpening] how many bodies of a legion start in the Home Base (#226)
 * @property {string|null} [essenceId] the Master's Essence (#241)
 * @property {string|null} [paramPlus] the High Rank Master's `+`, a parameter key (#241)
 */

/**
 * @typedef {object} CatalogueEntry
 * @property {string} contentId
 * @property {string} name
 * @property {string[]} [servantClasses]
 * @property {string|null} [classContainer] the slot the sheet sits in
 * @property {boolean} [summonTogether] summoned in one commit with its partners
 * @property {boolean} [companion] seated in a partner's slot rather than its own: never drawn alone
 * @property {boolean} [test] content made for our own presses: no slot of a War takes it
 * @property {string} [packId]
 */

/**
 * The catalogue row of one Servant, from the compendium index entry the picker
 * fetched. The one place a row is built, so the picker and the tests read the
 * same fields (`engine/summon.mjs#servantCatalogue` asks the index for them).
 *
 * **The companion is a role of the relationship, not of a class** (#209 reading
 * 8, ruled 2026-10-14): a Servant summoned together with its partners whose
 * slot is not one of its own classes -- Castor, an Avenger who sits in his
 * twin's Saber slot. He is the partner of the Servant the war draws, so he is
 * never a candidate for any container of his own: drawing Pollux summons him
 * (`engine/summon.mjs#commitSummon`).
 *
 * @param {object} entry a compendium index entry
 * @returns {CatalogueEntry}
 */
export function catalogueEntryOf(entry) {
  // A `SetField` arrives from the index as an array already, but a document
  // that never stated any arrives as `undefined`.
  const servantClasses = [...(entry.system?.servantClasses ?? [])];
  const classContainer = entry.system?.classContainer || null;
  const summonTogether = Boolean(entry.system?.linkedGroup?.summonTogether);
  const contentId = entry.system?.contentId ?? entry._id;
  return {
    contentId,
    // Ruled 2026-12-25: neither a draw nor a War's own list offers a test Servant.
    // The summon dialog does, which is where they are pressed.
    test: contentId.startsWith("test-"),
    name: entry.name,
    servantClasses,
    classContainer,
    summonTogether,
    companion: summonTogether && Boolean(classContainer) && !servantClasses.includes(classContainer),
  };
}

/**
 * A blank container.
 *
 * @param {string} factionId
 * @param {string} classContainer
 * @param {number} index
 * @returns {Container}
 */
export function blank(factionId, classContainer, index) {
  return {
    id: `${factionId}-${classContainer}-${index}`,
    factionId,
    classContainer,
    fill: "random",
    contentId: null,
    servantId: null,
    masterId: null,
    npChoice: null,
  };
}

/**
 * The default roster: `perFaction` containers for every faction.
 *
 * The first seven are the core classes in rulebook order, which is the order
 * `SERVANT_CLASSES` states them in. Beyond seven, every further container is an
 * `EXTRA` — a GM who wants an eighth slot wants somewhere to put a Ruler, not a
 * second Saber, and the class on the row can be changed either way afterwards.
 *
 * @param {Array<{id: string}>} factions
 * @param {number} [perFaction]
 * @returns {Container[]}
 */
export function defaultContainers(factions, perFaction = CORE_CLASSES.length) {
  /** @type {Container[]} */
  const out = [];
  for (const faction of factions ?? []) {
    for (let i = 0; i < perFaction; i++) {
      out.push(blank(faction.id, CORE_CLASSES[i] ?? EXTRA, i));
    }
  }
  return out;
}

/**
 * The Classes no Grand Order Full Campaign summons: *"The Servants in this
 * folder cannot be summoned in the Grand Order Full Campaign"*, the note in the
 * `Beast/` sheet folder (#328 ruling 1). A Beast in another pool, Draco's Alter
 * Ego, is filed under that pool's Class and is not barred.
 */
export const GRAND_ORDER_BARRED_CLASSES = Object.freeze(["beast"]);

/**
 * Is this catalogue entry barred from a Grand Order War?
 *
 * @param {CatalogueEntry|null|undefined} entry
 * @returns {boolean}
 */
export function barredInGrandOrder(entry) {
  return (entry?.servantClasses ?? []).some((c) => GRAND_ORDER_BARRED_CLASSES.includes(c));
}

/**
 * The container a seated Servant takes: the slot's, unless the slot is an
 * Extra one, which takes the Servant's own Extra Class. U-Olga Marie in an
 * Extra slot is a Beast, with the Beast's icon and name, not "Extra" (#328
 * ruling 1).
 *
 * @param {string} slot the container's `classContainer`
 * @param {string|null|undefined} own the Servant's authored `classContainer`
 * @returns {string}
 */
export function seatedContainer(slot, own) {
  if (slot !== EXTRA) return slot;
  return own && own !== EXTRA ? own : slot;
}

/**
 * Every catalogue entry that may fill this container.
 *
 * A core container matches on class membership, so Semiramis — Caster AND
 * Assassin — is a candidate for either. `EXTRA` matches the complement: any
 * Servant holding NO core class. A Servant with no classes at all is therefore
 * an `EXTRA` candidate, which is the right reading of a sheet that states none.
 *
 * A **companion** is a candidate for nothing (`catalogueEntryOf`): the Servant
 * he is summoned with fills the slot, and he arrives with it. So is a **test**
 * Servant.
 *
 * @param {Container} container
 * @param {CatalogueEntry[]} catalogue
 * @param {{policy?: string, taken?: string[]}} [options]
 * @returns {string[]} contentIds, in catalogue order
 */
export function candidatesFor(container, catalogue, { policy = "duplicates", taken = [], grandOrder = false } = {}) {
  const wanted = container?.classContainer;
  const excluded = policy === "unique" ? new Set(taken) : new Set();

  return (catalogue ?? [])
    .filter((entry) => {
      if (excluded.has(entry.contentId)) return false;
      if (entry.companion || entry.test) return false;
      const classes = entry.servantClasses ?? [];
      // *"The Servants in this folder cannot be summoned in the Grand Order
      // Full Campaign"* (the Beast folder, #328 ruling 1).
      if (grandOrder && barredInGrandOrder(entry)) return false;
      return wanted === EXTRA
        ? !classes.some((c) => CORE_CLASSES.includes(c))
        : classes.includes(wanted);
    })
    .map((entry) => entry.contentId);
}

/**
 * What each random container may be drawn from. The caller rolls.
 *
 * A fixed container produces no line at all — there is nothing to draw and
 * nothing to re-draw. An empty candidate list produces a line **with** a reason
 * rather than no line, because "this container cannot be filled" is a fact the
 * GM needs on screen; a missing line is indistinguishable from a filled one.
 *
 * @param {Container[]} containers
 * @param {CatalogueEntry[]} catalogue
 * @param {{policy?: string, taken?: string[]}} [options]
 * @returns {Array<{containerId: string, candidates: string[], reason: string|null}>}
 */
export function drawPlan(containers, catalogue, { policy = "duplicates", taken = [], grandOrder = false } = {}) {
  return (containers ?? [])
    .filter((c) => c?.fill !== "fixed")
    .map((c) => {
      const candidates = candidatesFor(c, catalogue, { policy, taken, grandOrder });
      return {
        containerId: c.id,
        candidates,
        reason: candidates.length === 0 ? "noCandidates" : null,
      };
    });
}

/**
 * Everything wrong with this roster, each with the code to show a reason for.
 *
 * Returns a list rather than throwing on the first problem: a GM fixing a war
 * wants every complaint at once, not one per attempt.
 *
 * @param {Container[]} containers
 * @param {Array<{id: string}>} factions
 * @param {CatalogueEntry[]} catalogue
 * @param {{policy?: string}} [options]
 * @returns {Array<{containerId: string|null, code: string, message: string}>}
 */
export function validateRoster(containers, factions, catalogue, { policy = "duplicates", essences = null, grandOrder = false } = {}) {
  /** @type {Array<{containerId: string|null, code: string, message: string}>} */
  const out = [];
  const rows = containers ?? [];
  const known = new Set((factions ?? []).map((f) => f.id));
  const say = (containerId, code) =>
    out.push({ containerId, code, message: `FGT.Setup.Refusal.${code}` });

  for (const c of rows) {
    if (!known.has(c.factionId)) say(c.id, "unknownFaction");
    if (c.fill === "fixed" && !c.contentId) say(c.id, "noFixedChoice");
    if (c.fill !== "fixed" && candidatesFor(c, catalogue, { policy, grandOrder }).length === 0) {
      say(c.id, "noCandidates");
    } else if (c.fill !== "fixed" && !c.contentId) {
      // A `unique` draw can run out: the Class exists, and other slots hold all of it.
      const taken = rows.filter((o) => o.id !== c.id).map((o) => o.contentId).filter(Boolean);
      if (candidatesFor(c, catalogue, { policy, taken, grandOrder }).length === 0) say(c.id, "noneLeft");
    }
    // A Beast picked by hand for a Grand Order War (#328 ruling 1).
    if (grandOrder && c.fill === "fixed" && c.contentId
      && barredInGrandOrder((catalogue ?? []).find((e) => e.contentId === c.contentId))) {
      say(c.id, "barredInGrandOrder");
    } else if (c.fill === "fixed" && c.contentId
      && !candidatesFor(c, catalogue, { grandOrder }).includes(c.contentId)) {
      // A pick by hand meets the slot's own rule: a caller with no picker could
      // seat a Caster in a Saber slot.
      say(c.id, "wrongSlot");
    }
    // "The unselected Noble Phantasm is unusable" only means something once one
    // IS selected (Ch. 17). A Servant offering the choice and given none would
    // reach the table with both usable, which is a Servant nobody agreed to.
    if ((c.npOptions ?? []).length > 0 && !c.npChoice) say(c.id, "noNPChoice");
  }

  // A faction with no containers has no Servants, which is not a war -- and it
  // is the failure a GM is most likely to carry to the Confirm tab without
  // noticing, because an empty list looks like a list that has not loaded.
  for (const faction of factions ?? []) {
    if (!rows.some((c) => c.factionId === faction.id)) {
      say(null, "emptyFaction");
    }
  }

  // The Master Essence draft, when the table plays with Essences (#241): one per
  // container, within the Faction's limits.
  if (essences) out.push(...essenceRefusals(rows, factions, essences));

  if (policy === "unique") {
    const seen = new Set();
    for (const c of rows) {
      if (!c.contentId) continue;
      if (seen.has(c.contentId)) say(c.id, "duplicateDraw");
      seen.add(c.contentId);
    }
  }

  return out;
}

/**
 * The Parameter steps a container's Master grants its Servant: the High Rank
 * Master's one `+` (#241 reading 17), or none.
 *
 * @param {object} container
 * @returns {Record<string, number>}
 */
export function grantsOf(container) {
  return container?.paramPlus ? { [container.paramPlus]: 1 } : {};
}
