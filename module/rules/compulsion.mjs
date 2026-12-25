/**
 * @file Compulsions — being forced to attack a particular unit.
 * @see docs/19-action-economy.md, docs/10-rule-elements.md Group 4
 *
 * Layer 2 (rules). Pure.
 *
 * Two halves that had never met. `budget.unmetCompulsions` has read a `hatred`
 * effect since it was written and **nothing applied one**; and Ch. 46 records
 * that the four targeting executors *"write keys that nothing in the targeting
 * resolver reads"*. A compulsion could therefore be neither acquired nor
 * obeyed, from either end.
 *
 * A compulsion is **positional** — it holds while somebody is standing nearby,
 * and lifts the moment they are not. That makes it the same shape as an aura,
 * and it is settled in the same board pass for the same reason: only the board
 * knows who is standing where.
 */

import { chebyshevBetween, inAttackRangeBetween, occupiedPanels } from "../domain/geometry.mjs";
import { test as testPredicate } from "./predicate.mjs";
import { rollOptionsFor } from "./options.mjs";

/**
 * Give every unit the compulsions it is currently under.
 *
 * @param {object[]} units
 * @param {object} board
 * @returns {void} mutates `unit.compulsions`
 */
export function annotateCompulsions(units, board) {
  const decoys = decoysOn(units);

  for (const unit of units ?? []) {
    unit.compulsions = compulsionsFor(unit, board);
    // *"When the Gigantic Horror Attacks, it always Attacks the nearest Unit"*
    // (#323 reading 12c): any Unit, any side, Masters and summons included; on
    // a tie the system picks one at random (#330 ruling 19). When it ATTACKS: his Evil Gaze is a Skill
    // and aims where the GM turns it. His 3x3 must hold the nearest, and hits
    // every other Unit in it as well (11g), as Karna's area need only hold
    // Arjuna (live: it narrowed both).
    const nearest = unit.attacksNearest ? nearestUnits(unit, units, { seed: board?.tick ?? 0, range: unit.range ?? 0 }) : [];
    if (nearest.length > 0) {
      unit.compulsions = [...unit.compulsions, {
        id: "nearest", forcesTarget: true, forcesSkill: null, targetIds: nearest, source: "Gigantic Horror",
        attacksOnly: true, areaMustInclude: true,
      }];
    }

    // Decoy pulls the OTHER way round from every other compulsion in the game.
    // A `Compulsion` rule element describes something its own bearer is under;
    // Decoy sits on the decoy and constrains everybody else, which is why
    // nothing carried it and the effect had been authorable-but-inert.
    const pull = decoyPullOn(unit, decoys, board);
    if (!pull) {
      unit.decoy = null;
      continue;
    }
    // Read by `apps/canvas/overlay-layer.mjs#drawDecoyPull`, which has drawn
    // an arrow from `unit.decoy.sourceUnitId` since it was written against a
    // projection that never had one -- and by `rules/movement.mjs`, which
    // refuses a step that increases the distance.
    unit.decoy = { sourceUnitId: pull.id, radius: pull.radius };
    unit.compulsions = [
      ...unit.compulsions,
      { id: "decoy", forcesTarget: true, forcesSkill: null, targetIds: [pull.id], source: pull.source },
    ];
  }
}

/**
 * The Units nearest this one, nearest first, `count` of them. Platforms and
 * structures are stood on, not attacked; a defeated body is no Unit.
 *
 * A tie is broken at random by the system (#330 ruling 19): the Gigantic
 * Horror's *"the nearest Unit"* and Legend of Dracula's *"the closest Unit"*
 * alike. Seeded, so every client and every read in one Turn draws the same
 * Unit, and the next Turn may draw another. With a `range`, a tie is between
 * the Units in it: from Range 3 a Unit on the clipped corner is as near as one
 * straight ahead and cannot be Attacked (found live, 2026-12-24).
 *
 * Pure.
 *
 * @param {object} unit
 * @param {object[]} units
 * @param {{count?: number, seed?: number|string, range?: number|null}} [opts]
 * @returns {string[]}
 */
export function nearestUnits(unit, units, { count = 1, seed = 0, range = null } = {}) {
  if (!unit?.panel) return [];
  const others = (units ?? []).filter((u) => u.id !== unit.id && u.panel && !u.defeated
    && u.kind !== "platform" && u.kind !== "structure");
  if (others.length === 0) return [];
  const from = occupiedPanels(unit);
  const d = (u) => chebyshevBetween(from, occupiedPanels(u));
  const out = (u) => (range === null || inAttackRangeBetween(from, occupiedPanels(u), range) ? 0 : 1);
  const draw = (u) => tieDraw(`${seed}|${unit.id}|${u.id}`);
  return [...others]
    .sort((a, b) => d(a) - d(b) || out(a) - out(b) || draw(a) - draw(b) || String(a.id).localeCompare(String(b.id)))
    .slice(0, Math.max(1, count))
    .map((u) => u.id);
}

/**
 * A number in [0, 1) from a string, the same on every client (FNV-1a).
 *
 * @param {string} text
 * @returns {number}
 */
function tieDraw(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h / 0x100000000;
}

/**
 * Every Unit currently acting as a Decoy, with the radius it declares.
 *
 * *"Inert while the bearer is concealed"* (Appendix A §A.10): a decoy nobody
 * can see is not drawing anybody, and the alternative is an enemy compelled to
 * attack a Unit it is not allowed to target.
 *
 * @param {object[]} units
 * @returns {Array<{id: string, radius: number, source: string, panel: object|null, factionId: unknown}>}
 */
function decoysOn(units) {
  /** @type {Array<{id: string, radius: number, source: string, panel: object|null, factionId: unknown}>} */
  const out = [];
  for (const unit of units ?? []) {
    // A defeated Decoy draws nobody: its token stays on the board, and the
    // enemy it pulled would be compelled to attack a corpse the resolver no
    // longer offers (#168).
    if (unit.concealed || unit.defeated) continue;
    for (const sup of unit.suppressions ?? []) {
      if (sup?.scope !== "targeting" || !sup.decoy) continue;
      out.push({
        id: unit.id,
        radius: sup.radius ?? 3,
        source: sup.source ?? "Decoy",
        panel: unit.panel ?? null,
        factionId: unit.factionId ?? null,
      });
    }
  }
  return out;
}

/**
 * The Decoy this Unit is pulled toward, or `null`.
 *
 * > *"Enemies within `max(3, their Range)`."*
 *
 * The reach is the LARGER of the effect's own radius and the pulled Unit's own
 * Range, which is why it is measured per enemy rather than once per decoy: a
 * sniper standing at Range 4 is caught by a 3-panel Decoy, and a Servant at
 * Range 1 standing four panels away is not.
 *
 * The NEAREST, when two enemies both carry one: the rule does not say which,
 * and an arbitrary answer is one that changes when a token is re-placed.
 *
 * @param {object} unit
 * @param {Array<object>} decoys
 * @param {object} board
 * @returns {object|null}
 */
function decoyPullOn(unit, decoys, board) {
  if (decoys.length === 0 || !unit.panel) return null;
  // A decoy does not pull itself, and does not pull its own side.
  let best = null;
  let bestDistance = Infinity;
  const reach = typeof unit.range === "number" ? unit.range : (unit.range?.panels ?? 1);

  for (const decoy of decoys) {
    if (decoy.id === unit.id || !decoy.panel) continue;
    const allied = board?.alliances?.[unit.factionId]?.includes(decoy.factionId)
      ?? (decoy.factionId != null && decoy.factionId === unit.factionId);
    if (allied) continue;
    // Footprint to footprint: a 2x2 Decoy reaches from every panel she covers
    // (Summer Habetrot in her Shisarot Form, #359).
    const distance = chebyshevBetween(occupiedPanels(decoy), occupiedPanels(unit));
    if (distance > Math.max(decoy.radius, reach) || distance >= bestDistance) continue;
    best = decoy;
    bestDistance = distance;
  }
  return best;
}

/**
 * The units this caster is forced to attack, if any.
 *
 * The targeting resolver narrows to these: a compelled unit *"will ignore all
 * orders/Player commands"*, so offering it a free choice of target would be
 * offering something the rules have already taken away.
 *
 * @param {object} unit
 * @returns {string[]}
 */
export function compelledTargetsOf(unit) {
  return (unit?.compulsions ?? [])
    .filter((c) => c.forcesTarget)
    .flatMap((c) => c.targetIds ?? []);
}

/* -------------------------------------------------------------------------- */

/**
 * @param {object} unit
 * @param {object} board
 * @returns {object[]}
 */
function compulsionsFor(unit, board) {
  /** @type {object[]} */
  const out = [];

  for (const rule of unit.compulsionRules ?? []) {
    const targetIds = [];

    // *"Vlad will always Attack (and Move towards) the closest Unit, including
    // allied Units"* (Legend of Dracula, #330 ruling 14): no reach, the nearest
    // as many as his Attack has targets (ruling 18), a tie at random.
    if (rule.nearest) {
      const pool = (board.units ?? []).filter((other) => other.id !== unit.id && !other.defeated
        && relationAllowed(rule, unit, other, board)
        && !(rule.spareAlliesInGrandOrder && board.grandOrder && allied(unit, other, board)));
      const ids = nearestUnits(unit, pool, { count: unit.maxTargets ?? 1, seed: board.tick ?? 0 });
      if (ids.length > 0) {
        out.push({
          id: rule.id, forcesTarget: Boolean(rule.forcesTarget), forcesSkill: rule.forcesSkill ?? null,
          pursues: Boolean(rule.pursues), targetIds: ids, source: rule.source,
          attacksOnly: Boolean(rule.attacksOnly), restrictsOnly: Boolean(rule.restrictsOnly),
          areaMustInclude: Boolean(rule.areaMustInclude), nearest: true,
          // Who it may name, for the Attack's own relations: an ally is a legal
          // target only because the compulsion names one (ruling 14).
          relations: [...(rule.relations ?? ["ally", "enemy"])],
        });
      }
      continue;
    }

    for (const other of board.units ?? []) {
      // A unit can never compel itself, however well it matches. Penthesilea
      // is Greek; without this she would be trapped by her own predicate.
      if (other.id === unit.id) continue;
      // ...nor can a corpse (#168).
      if (other.defeated) continue;
      if (chebyshevBetween(occupiedPanels(other), occupiedPanels(unit)) > reachOf(rule, unit)) continue;
      if (!relationAllowed(rule, unit, other, board)) continue;
      // *"No effect against allied Units"* in a Grand Order war.
      if (rule.spareAlliesInGrandOrder && board.grandOrder && allied(unit, other, board)) continue;
      if (rule.targetPredicate && !testPredicate(rule.targetPredicate, {
        options: rollOptionsFor({ attacker: unit, defender: other }),
      })) continue;

      targetIds.push(other.id);
    }

    if (targetIds.length > 0) {
      // *"She will constantly Move towards and Attack said Unit"*: the nearest
      // one, and the player picks between two at the same distance (ruled
      // 2026-10-06, #190 reading 2).
      const kept = rule.pursues ? nearestOf(unit, targetIds, board) : targetIds;
      out.push({
        id: rule.id, forcesTarget: Boolean(rule.forcesTarget), forcesSkill: rule.forcesSkill ?? null,
        pursues: Boolean(rule.pursues), targetIds: kept, source: rule.source,
        attacksOnly: Boolean(rule.attacksOnly), restrictsOnly: Boolean(rule.restrictsOnly),
        areaMustInclude: Boolean(rule.areaMustInclude),
      });
    }
  }

  return out;
}

/**
 * How far a compulsion reaches: its stated panels, or `range`, the bearer's
 * current Range. Karna's Fated Rivals holds *"within Range of Karna"*, ruled
 * his Range as it stands, not a fixed 2 (#206 reading 2).
 *
 * @param {object} rule
 * @param {object} unit
 * @returns {number}
 */
function reachOf(rule, unit) {
  if (rule.within === "range") return typeof unit.range === "number" ? unit.range : (unit.range?.panels ?? 1);
  // The editor writes a text field, so a number may arrive as "4".
  const panels = Number(rule.within);
  return Number.isFinite(panels) ? panels : 0;
}

/**
 * The compulsions narrowing this resolution, split by how they narrow it.
 *
 * `narrow`: the targets an attack must choose from. `include`: targets an
 * AREA must contain, whose other Units are still hit (Fated Rivals, #206
 * reading 2). A compulsion that binds Attacks only lets a Skill through.
 *
 * @param {object} unit the caster
 * @param {{isAttack: boolean, area: boolean}} use
 * @returns {{narrow: string[], include: string[]}}
 */
export function compulsionNarrowing(unit, { isAttack, area }) {
  /** @type {{narrow: string[], include: string[]}} */
  const out = { narrow: [], include: [] };
  for (const c of unit?.compulsions ?? []) {
    if (!c.forcesTarget) continue;
    if (c.attacksOnly && !isAttack) continue;
    const ids = c.targetIds ?? [];
    if (area && c.areaMustInclude) out.include.push(...ids);
    else out.narrow.push(...ids);
  }
  return out;
}

/**
 * Hatred of Achilles applies *"regardless of enemy or ally"*, which is what
 * makes it a liability rather than a targeting aid — so the relation list
 * defaults to both.
 *
 * @param {object} rule
 * @param {object} unit
 * @param {object} other
 * @param {object} board
 * @returns {boolean}
 */
function relationAllowed(rule, unit, other, board) {
  const relations = rule.relations ?? ["ally", "enemy"];
  return relations.includes(allied(unit, other, board) ? "ally" : "enemy");
}

/**
 * Are these two on the same side?
 *
 * @param {object} unit
 * @param {object} other
 * @param {object} board
 * @returns {boolean}
 */
function allied(unit, other, board) {
  return board.alliances?.[unit.faction]?.includes(other.faction) ?? other.faction === unit.faction;
}

/**
 * The targets at the least distance from the compelled Unit.
 *
 * @param {object} unit
 * @param {string[]} ids
 * @param {object} board
 * @returns {string[]}
 */
function nearestOf(unit, ids, board) {
  const far = (id) => chebyshevBetween(occupiedPanels((board.units ?? []).find((u) => u.id === id) ?? null), occupiedPanels(unit));
  const least = Math.min(...ids.map(far));
  return ids.filter((id) => far(id) === least);
}

/**
 * The pursuit a Unit is under, if any: Hatred of Achilles with a target in reach.
 *
 * @param {object} unit
 * @returns {object|null}
 */
export function pursuitOf(unit) {
  return (unit?.compulsions ?? []).find((c) => c.pursues && (c.targetIds ?? []).length > 0) ?? null;
}
