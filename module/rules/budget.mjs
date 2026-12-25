import { pursuitOf } from "./compulsion.mjs";
import { hasGranted, GRANTS } from "./granted.mjs";
import { unitWeight } from "./linked-group.mjs";
import { EffectRegistry } from "./registry.mjs";
import { shownNameOf } from "./identity.mjs";
import { gmControlled } from "./control.mjs";

/**
 * @file The turn budget: four pools, per-unit limits, prevention and compulsion.
 * @see docs/19-action-economy.md
 *
 * Layer 2 (rules). Pure. Every function takes a budget and a unit snapshot and
 * returns a verdict or a new budget; nothing here reads a document or writes
 * one. The engine owns the flag the budget lives on.
 *
 * Three rules interact and are easy to conflate:
 *
 * 1. **The faction budget** — four independent pools (D18.1). Up to 4 Servants
 *    may move, up to 3 Masters may move, up to 2 Servants may attack, and any
 *    number of Masters may attack.
 * 2. **The per-unit limit** — a unit may move once and attack once, whatever
 *    the pools allow.
 * 3. **The unit-counting rule** (D18.3) — the budget counts *units*, not
 *    actions. A Servant that moves and then uses an Active Skill has consumed
 *    **one** `servantMove`, not two. Attacks are the documented exception: they
 *    draw from `servantAttack` *in addition* to the unit having been counted.
 */

/**
 * How many parts one Unit is, on the budget. Sixty is the least number every
 * weight a sheet prints divides exactly: a half (Castor and Pollux, Hundred-Faced
 * Hassan), a third (Babbage's 0.33), a quarter (Edison's 0.25), a fifth
 * (Avicebron's Golem, 0.2). A weight is rounded to the nearest part, so 0.33 is a
 * third exactly (#291).
 */
export const BUDGET_PARTS = 60;

/**
 * A stored pool read in parts. A budget written before parts were (in halves)
 * is read too, so a world reloaded mid-Turn keeps its count rather than reading
 * every pool as unlimited.
 *
 * @param {object} p a pool as stored
 * @returns {{usedParts: number, maxParts: number|null}}
 */
export function poolParts(p) {
  if (!p) return { usedParts: 0, maxParts: null };
  if ("usedParts" in p || "maxParts" in p) return { usedParts: p.usedParts ?? 0, maxParts: p.maxParts ?? null };
  const half = BUDGET_PARTS / 2;
  return {
    usedParts: (p.usedHalves ?? 0) * half,
    maxParts: p.maxHalves === null || p.maxHalves === undefined || p.maxHalves === Infinity ? null : p.maxHalves * half,
  };
}

/**
 * A count of parts as a player reads it: `1`, `0.2`, `1.33`.
 *
 * @param {number} parts
 * @returns {string}
 */
function asUnits(parts) {
  return String(Math.round((parts / BUDGET_PARTS) * 100) / 100);
}

/**
 * The parts a Unit's action costs: its weight, in sixtieths.
 *
 * @param {object} unit
 * @returns {number}
 */
export function costParts(unit) {
  return Math.round(unitWeight(unit) * BUDGET_PARTS);
}

/** The default maxima, from the rulebook's Faction Turn paragraph. */
export const DEFAULT_MAXIMA = Object.freeze({
  servantMove: 4,
  masterMove: 3,
  servantAttack: 2,
  masterAttack: Infinity,
});

/** Effects that stop a unit acting at all. */
export const PREVENT_ALL = Object.freeze([
  "stun", "stop", "freeze", "petrify", "sleep", "nightmare", "coma", "webbed", "crystalfreeze",
  // Enki's price: *"Proto Gil cannot Act for 1◈ Turns after this NP is
  // Activated"* (#232).
  "cannotAct",
]);

/** Effect → what it prevents, for the partial preventions. */
export const PREVENTS = Object.freeze({
  // A Riding Attack is a Move as well as an Attack (#114): `canConsume` asked
  // only about `ridingAttack` and Immobilize does not list it, so an Immobilized
  // rider could ride away.
  immobilize: ["move", "ridingAttack"],
  // *"Can only use the Move action."* -- Appendix A, and the complement of
  // `immobilize` directly above, which prevents only movement.
  //
  // `spell`, `gather` and `mark` were missing, so a Disabled Unit could still
  // cast. The row says one action is permitted and names it, which makes every
  // other kind in ACTION_KINDS a member of this list by construction.
  disable: ["attack", "skill", "np", "spell", "ridingAttack", "gather", "mark"],
  seal: ["attack", "skill", "np"],
  silence: ["spell"],
  skillSeal: ["skill", "spell"],
  npSeal: ["np"],
  // *"Cannot use Active Skills or Spells"*, Skill Seal's reach (#374). Its second
  // clause is `scheduler.mjs#fireEvent`'s.
  addle: ["skill", "spell"],
  // Avalon placed, taken back or passed on: *"both Arturia and her Master
  // cannot Attack on the same Turn, and cannot Move after"* (#230).
  itemRite: ["move", "attack", "np", "spell", "ridingAttack"],
});

/**
 * Which actions a named effect refuses, for a test or a tooltip.
 *
 * Exported because the table is the authority and Appendix A's prose is the
 * source: a row saying *"can only use the Move action"* and a table that let
 * the Unit cast a Spell disagreed with each other silently for as long as
 * nothing could ask.
 *
 * @param {string} id an effect id
 * @returns {string[]} the action kinds it prevents
 */
export function PREVENTS_FOR(id) {
  return [...(PREVENTS[id] ?? [])];
}

/** Human-readable names, for the refusal messages the HUD prints. */
export const LABELS = Object.freeze({
  servantMove: "Servant moves",
  masterMove: "Master moves",
  servantAttack: "Servant attacks",
  masterAttack: "Master attacks",
});

/**
 * Every kind of action the economy bills, as DATA rather than only a typedef.
 *
 * A typedef cannot be tested. `test/unit/actions.test.mjs` holds this against
 * `rules/actions.mjs`'s registry in both directions, which is the guard that
 * would have caught `mark`, `gather` and `ridingAttack` shipping with complete
 * engines and no caller anywhere.
 *
 * @type {ReadonlyArray<string>}
 */
/**
 * May this Unit Move now that it has Attacked?
 *
 * Ruled (#189 reading 15): without Double Move a Unit may Move then Attack, or
 * Attack then Move -- never Move, Attack and Move again. Double Move is what
 * allows that. The engine had refused every Move after an Attack, so a Unit
 * that stood still to Attack could not walk away afterwards.
 *
 * Several drags before the Attack are one Move, and several after it are one
 * Move, all within MOV (`rules/movement.mjs#segmentCheck` measures that).
 *
 * @param {object} state the Unit's Turn Record
 * @param {object} unit
 * @returns {boolean}
 */
export function mayMoveAfterAttack(state, unit) {
  if (!state?.attacked) return true;
  if (hasGranted(unit, GRANTS.doubleMove)) return true;
  return !state.movedBeforeAttack;
}

export const ACTION_KINDS = Object.freeze([
  "move", "attack", "skill", "np", "spell", "ridingAttack", "gather", "mark",
]);

/** The actions that are an Attack: they draw on the attack pools. */
export const ATTACK_ACTIONS = Object.freeze(["attack", "np", "spell", "ridingAttack", "mark"]);

/**
 * @typedef {"move"|"attack"|"skill"|"np"|"spell"|"ridingAttack"|"gather"|"mark"} ActionKind
 */

/**
 * The budget action an ability **kind** spends.
 *
 * An ability's kind (`normal`, `attackSkill`, `damageSpell`, …) and the action
 * a budget understands (`attack`, `spell`, …) are two different vocabularies,
 * and this is the only bridge between them. It lives here, beside
 * `ACTION_KINDS` and `poolFor`, because the vocabulary does — two call sites
 * kept their own copies and one of them invented a synonym.
 *
 * `engine/skill-use.mjs` passed the KIND `"normal"` straight to `poolFor`,
 * which does not know it and so answered "no pool at all" — and a null pool is
 * `{ok: true, free: true}`. Every attack-shaped ability that reaches `useSkill`
 * was therefore checked against nothing and charged nothing, on a full pool as
 * readily as an empty one. It failed **open**, so the only symptom was a
 * Servant who could act slightly more than they should: Raikou's Goō
 * Shōrai・Tenmōkaikai, a Noble Phantasm classified as a mode, cost her nothing
 * to raise (Ch. 46 §46.4-AY).
 *
 * A kind with no entry falls to `attack` rather than to nothing, which is the
 * conservative direction: an unrecognised attack-shaped ability should cost a
 * Servant its attack, not be free.
 *
 * @param {string} kind an ability kind, from `rules/ability-use.mjs#abilityKind`
 * @returns {ActionKind}
 */
export function budgetActionFor(kind) {
  // A non-attack skill draws from the MOVE pool (D18.2), so it must not fall
  // through to the attack default — that would cost the Servant its attack.
  return { np: "np", damageSpell: "spell", attackSkill: "attack", normal: "attack", skill: "skill" }[kind]
    ?? "attack";
}

/**
 * @typedef {object} Budget
 * @property {Record<string, {used: number, max: number}>} pools
 * @property {string[]} countedUnits units already counted against a move pool
 * @property {string[]} attackedUnits units that have attacked this turn
 */

/**
 * A fresh budget for one faction's turn.
 *
 * @param {object} [maxima] overrides, for a ruleset that changes the pools
 * @returns {Budget}
 */
export function emptyBudget(maxima = {}) {
  const limits = { ...DEFAULT_MAXIMA, ...maxima };
  return {
    // Stored in PARTS, sixtieths of a Unit, as integers. Ch. 45 names
    // floating-point accumulation as the risk of a fractional weight; integers
    // remove it rather than manage it, and `used` below is derived for display
    // only. Halves served while the only weight was 0.5, and made Avicebron's
    // 0.2 Golem cost nothing (#291, #394).
    //
    // `Infinity * 60` is `Infinity`, so an unlimited pool stays unlimited.
    pools: Object.fromEntries(Object.entries(limits).map(([k, max]) => [k, {
      usedParts: 0,
      maxParts: Number.isFinite(max) ? max * BUDGET_PARTS : Infinity,
      used: 0,
      max,
    }])),
    countedUnits: [],
    attackedUnits: [],
  };
}

/**
 * Which pool an action draws from, or `null` when it draws from none.
 *
 * Summons and Platforms are explicitly exempt: *"Bašmu do not count towards the
 * number of Units who Move/Attack in a Turn"*. Reactions — Counter, Evade,
 * Block — happen on somebody else's turn and cost nothing.
 *
 * @param {object} unit a `UnitSnapshot`
 * @param {ActionKind} action
 * @returns {string|null}
 */
export function poolFor(unit, action) {
  if (unit?.exemptFromBudget) return null;
  // A PLATFORM is never a combatant taking a slot; it is equipment its owner
  // operates, and no clause anywhere makes one count. A summon usually is not
  // either -- but `countsTowardBudget` is a field its sheet may set, and this
  // was an unconditional `kind` test, so the field had no reader and a summon
  // that counted could not have been authored. All four summons in the corpus
  // say `false`, so nothing changes for them.
  if (unit?.kind === "platform") return null;
  if (unit?.kind === "summon" && unit?.countsTowardBudget !== true) return null;
  const master = unit?.kind === "master";

  switch (action) {
    case "attack":
    case "np":
    case "spell":
    case "ridingAttack":
    case "mark":
      // "Using the 'Mark' Action places a Bloodmark ... and COUNTS AS HER
      // ATTACK FOR THE TURN." Billed to the attack pool rather than given one
      // of its own, so the mutual exclusion with attacking and with a Riding
      // Attack is the one the budget already enforces.
      return master ? "masterAttack" : "servantAttack";
    // D18.2: an Active Skill consumes a MOVE slot, not an attack slot. Reading
    // (b) would leave Scáthach and Karna nearly unusable.
    case "move":
    case "gather":
    case "skill":
      return master ? "masterMove" : "servantMove";
    default:
      return null;
  }
}

/**
 * Is this unit stopped by an effect before the budget is even consulted?
 *
 * A prevented action never happens, so it never costs budget — which is why
 * this is checked first and separately.
 *
 * @param {object} unit
 * @param {ActionKind} action
 * @returns {{prevented: boolean, by: string|null}}
 */
/**
 * What a player reads for a prevention's source: an effect's name, or the
 * words for a standing one that is no effect (`actionsEnded`, #300).
 *
 * @param {string|null} by `preventedBy`'s `by`
 * @param {(id: string) => string|null|undefined} effectName the effect registry's name for an id
 * @returns {string|null}
 */
export function preventerName(by, effectName) {
  if (by === "actionsEnded") return globalThis.game?.i18n?.localize?.("FGT.Budget.Prevented.actionsEnded") ?? by;
  return effectName(by) ?? by;
}

export function preventedBy(unit, action, { categorizedOnly = false, ignoring = [] } = {}) {
  // A failed use that ended every action this Turn (Merlin, `UseFailure then:
  // endActions`, #300): every action, as a blanket effect would.
  if (unit?.turnState?.actionsEnded) return { prevented: true, by: "actionsEnded" };
  const held = unit?.effects ?? [];
  const blanket = PREVENT_ALL.find((id) => held.includes(id));
  if (blanket) return { prevented: true, by: blanket };

  // An allied Servant's Unparalleled: *"This Turn, no other allied Servants can
  // Attack other than U-Olga Marie"* (#328 ruling 11). Annotated by
  // `rules/named-units.mjs#annotateAllies`; a Master or a summon is never barred.
  if (unit?.attackBarredBy && ATTACK_ACTIONS.includes(action)) return { prevented: true, by: unit.attackBarredBy };

  for (const [id, actions] of Object.entries(PREVENTS)) {
    if (!held.includes(id)) continue;
    // An ability its sheet says the effect does not reach: Face of the King
    // *"is not affected by Skill Seal"* (#362 reading 9).
    if (ignoring.includes(id)) continue;
    // `seal` spares Spells; `silence` spares everything but them. The two are
    // complements and the table above says so directly.
    if (actions.includes(action)) return { prevented: true, by: id };
  }

  // A STANDING prevention, from a suppression rather than from an effect.
  // Innocent World clause 6: *"the Servant is affected with NP Seal ... the
  // effects of Innocent World cannot be prevented or removed as long as a Unit
  // is within Doomsday Come."*
  //
  // An interior annotation rather than an applied effect, which is what makes
  // the second half free: it is present exactly while the Unit stands inside,
  // gone the moment it leaves, and there is nothing for Dispel or a Cure to
  // find. Read against the SAME table the effects are, so a scope and an
  // effect id that share a name prevent the same actions.
  for (const suppression of unit?.suppressions ?? []) {
    // God's Curse: *"Does not affect Attacks/Skills/Spells that are only
    // Categorized as Noble Phantasms."* A suppression that says so spares an
    // ability that is only categorized as one; EMIYA's Overedge was refused
    // inside Ramesseum Tentyris (#189).
    if (categorizedOnly && suppression?.sparesCategorizedNP) continue;
    const actions = PREVENTS[suppression?.scope];
    if (actions?.includes(action)) return { prevented: true, by: suppression.scope };
  }

  return { prevented: false, by: null };
}

/**
 * May this unit take this action right now?
 *
 * @param {Budget} budget
 * @param {object} unit
 * @param {ActionKind} action
 * @returns {{ok: boolean, reason: string|null, pool: string|null, free: boolean}}
 */
export function canConsume(budget, unit, action, { ignoring = [] } = {}) {
  const prevention = preventedBy(unit, action, { ignoring });
  if (prevention.prevented) {
    // Named as the player reads it: the bar printed "prevented by itemRite"
    // (#230, live). A suppression's scope has no effect of its name, and stays.
    // A standing one in words too (`actionsEnded`, #300, live).
    const by = preventerName(prevention.by, (id) => EffectRegistry.get(id)?.name);
    return { ok: false, reason: `prevented by ${by}`, pool: null, free: false };
  }

  // A Servant summoned onto the board mid-War acts from her side's next Turn,
  // never in the Turn she arrives in (Sita by Rama's Curse, #348 ruling 11).
  if (unit?.arrivedThisTurn) {
    return { ok: false, reason: "this unit arrived this Turn and acts from its side's next Turn", pool: null, free: false };
  }

  const state = unit?.turnState ?? {};
  const isAttack = ATTACK_ACTIONS.includes(action);

  // "During Semiramis' Turn, the HGoB can Move/Attack once per Turn ... does
  // not count towards number of Units who Move or Act in a Turn" (Ch. 27),
  // and Bašmu's "can only Move/Attack once per Turn" (Ch. 27/summons) --
  // exempt from every pool below, but not from a PER-UNIT cap, which is a
  // separate rule (see the module docstring's rule 2 vs. rule 1). A platform
  // is not a combatant taking a slot; it is equipment its owner operates, so
  // it spends nothing -- but "spends nothing" is not "acts without limit",
  // which the unconditional `free: true` this replaced could not tell apart.
  // A mount its RIDER drives (`replacesRiderAction`) needs no pool special case
  // here, and the absence is deliberate rather than missing: Quetzalcoatl is a
  // Servant, so she takes her own pool slot down this function's ordinary path,
  // and the Quetzalcoatlus is carried by `movePlatform` as a forced
  // displacement, which returns before any budget is spent -- adding one would
  // bill her twice. The per-unit CAP below is another matter, and it is shared:
  // while she rides they have ONE Move and ONE Attack a Turn between them
  // (ruled, 2026-10-01). Nothing here knows that; the Turn Record does, because
  // whatever either does is stamped on both (`rules/platforms.mjs#turnPartnersOf`),
  // so this cap trips on the shared record in either order. An earlier version
  // of this comment said "one action, charged once" and was true of the pool
  // only: the mount's own button was free and so was a second Normal Attack.
  if (unit?.kind === "platform" || unit?.actsOncePerTurn) {
    const already = isAttack ? state.attacked : (action === "move" ? state.moved : false);
    if (already) {
      return { ok: false, reason: "this unit has already acted this Turn", pool: null, free: false };
    }
    // The cap sits ON TOP of the per-unit limit (Ch. 19: exempt units "still
    // obey their per-unit limits"), so the no-Move-after-Attack rule below
    // holds here too. Returning first let a Bašmu Move after its Attack
    // (Ch. 46 §46.4-BK).
    if (action === "move" && !mayMoveAfterAttack(state, unit)) {
      return { ok: false, reason: "this unit moved, then attacked, and cannot move again", pool: null, free: false };
    }
    // ...and on top of the POOL, for a Unit that both acts once and counts.
    // Avicebron's Golem *"can only Move/Attack once per Turn"* and *"counts as
    // 0.2 of a Servant"*: returning free here charged it nothing (#291, #394).
    if (poolFor(unit, action) === null) return { ok: true, reason: null, pool: null, free: true };
  }

  if (isAttack && state.attacked) {
    // Several Attacks a Turn, for a Unit allowed them: Unparalleled's *"can
    // Attack up to three times this Turn"* (#328 ruling 11). Counted on the
    // budget, which records one entry per Attack; an extra one draws nothing
    // more from the pool, the Unit having been charged for the first.
    const made = Math.max(1, (budget?.attackedUnits ?? []).filter((id) => id === unit.id).length);
    if (made >= (unit?.attacksPerTurn ?? 1)) {
      return { ok: false, reason: "this unit has already attacked this turn", pool: null, free: false };
    }
    return { ok: true, reason: null, pool: null, free: true, repeat: true };
  }
  // GATHER, twice over. The game's author states two rules and they are
  // separable, so both are written:
  //
  //   1. *"A unit can only use Gather once per turn"* — on its own, whatever
  //      else is true.
  //   2. *"Using 'Gather' counts as a Unit's 'Move' for that Turn"*, read
  //      strictly: Gather **is** the Move, so a Unit that has already Moved has
  //      no Move left to spend on one.
  //
  // Neither was enforced. `poolFor` bills `gather` to the MOVE pool, but the
  // post-attack guard below tests `action === "move"` by NAME, so Gather was a
  // Move for costing and not a Move for refusing; and `alreadyCounted` further
  // down then makes every later non-attack action free. Four Gathers in one
  // Turn took Semiramis' Construction 10 → 30, against a Noble Phantasm gated
  // at 100 that the sheet spends many Rounds reaching (Ch. 46 §46.4-BA).
  //
  // Rule 1 first, so the refusal names the rule a player actually broke.
  if (action === "gather" && state.gathered) {
    return { ok: false, reason: "this unit has already gathered this turn", pool: null, free: false };
  }
  if (action === "gather" && state.moved) {
    return { ok: false, reason: "this unit has moved and cannot gather this turn", pool: null, free: false };
  }
  // The other direction of rule 2. Gather writes `attacked` as well, so the
  // guard below already refuses this today — stated explicitly anyway, because
  // that is a consequence of how Gather spends the Attack rather than of what
  // this rule says, and a change to one should not silently repeal the other.
  if (action === "move" && state.gathered) {
    return { ok: false, reason: "this unit gathered and cannot move again", pool: null, free: false };
  }

  // A Unit may Move as many times as its MOV allows -- the allowance is a
  // distance, and `segmentCheck` is what measures it. What the budget refuses
  // is a Move after an Attack that a Move came before, which Double Move alone
  // permits (#189 reading 15). (The superseded rules were one Move per Turn,
  // and then no Move after any Attack.)
  if (action === "move" && !mayMoveAfterAttack(state, unit)) {
    return { ok: false, reason: "this unit moved, then attacked, and cannot move again", pool: null, free: false };
  }
  // Riding Attack is terminal: *"neither can it Move a second time after using
  // a Riding Attack"*.
  if (action === "move" && state.usedRidingAttack) {
    return { ok: false, reason: "Riding Attack ends this unit's turn", pool: null, free: false };
  }

  const pool = poolFor(unit, action);
  if (pool === null) return { ok: true, reason: null, pool: null, free: true };

  // D18.3 — already counted against a move pool, so a second non-attack action
  // by the same unit is free.
  const alreadyCounted = !isAttack && budget.countedUnits.includes(unit.id);
  if (alreadyCounted) return { ok: true, reason: null, pool, free: true };

  // A Master attacks at most once, which is a per-unit limit wearing an
  // unlimited pool's clothing.
  if (pool === "masterAttack" && budget.attackedUnits.includes(unit.id)) {
    return { ok: false, reason: "this Master has already attacked this turn", pool, free: false };
  }

  const p = budget.pools[pool];
  // The weight this action would add, in parts (sixtieths). A linked member is
  // 30; an ordinary unit is 60; a Golem 12. Integer throughout, so the boundary
  // case is exact: at 3.5 of 4 a twin may still move (210 + 30 <= 240) and a
  // whole Servant may not (210 + 60 > 240). Correct, slightly surprising, and
  // explained in the HUD.
  const cost = costParts(unit);
  // An unlimited pool's maximum is Infinity, which the Combat flag stores as
  // `null` (JSON has no Infinity) -- and `x > null` compares against 0, so every
  // Master read "exhausted (0/0)" once the budget had been written (§46.4-CF).
  const { usedParts, maxParts } = poolParts(p);
  const unlimited = maxParts === null || maxParts === Infinity;
  if (p && !unlimited && usedParts + cost > maxParts) {
    return {
      ok: false,
      reason: `${LABELS[pool] ?? pool} exhausted (${asUnits(usedParts)}/${asUnits(maxParts)})`,
      pool,
      free: false,
    };
  }
  return { ok: true, reason: null, pool, free: false };
}

/**
 * Spend the budget for an action. Returns a **new** budget; the caller writes it.
 *
 * @param {Budget} budget
 * @param {object} unit
 * @param {ActionKind} action
 * @returns {{ok: boolean, reason: string|null, budget: Budget}}
 */
export function consume(budget, unit, action, { alsoCountsAsAttackFor = null, board = null, ignoring = [] } = {}) {
  const verdict = canConsume(budget, unit, action, { ignoring });
  if (!verdict.ok) return { ok: false, reason: verdict.reason, budget };
  // A further Attack of a Unit allowed several: free, and counted (#328).
  if (verdict.repeat) return { ok: true, reason: null, budget: { ...budget, attackedUnits: [...budget.attackedUnits, unit.id] } };
  if (verdict.free || verdict.pool === null) return { ok: true, reason: null, budget };

  const isAttack = ATTACK_ACTIONS.includes(action);
  const p = budget.pools[verdict.pool];

  // *"Counts as both Castor and Pollux's Attack for the Turn."* Both members
  // are charged and both are recorded as having attacked, so the pair spends
  // ONE of the faction's two Servant attacks (0.5 + 0.5) and neither twin may
  // swing again this Turn.
  //
  // Read off the ABILITY by the caller, not off the unit: it is a property of
  // the joint Noble Phantasm, and the twins' other attacks charge one twin each.
  const partners = alsoCountsAsAttackFor === "partner"
    ? (board?.units ?? []).filter(
      (u) => [...(unit.linkedGroup?.memberIds ?? [])].includes(u.id))
    : [];

  const { usedParts: before, maxParts } = poolParts(p);
  const usedParts = before + [unit, ...partners].reduce((sum, u) => sum + costParts(u), 0);
  const partnerIds = partners.map((u) => u.id);
  // Rewritten in parts whatever it was read in, so a half-era pool is carried
  // over once and never mixed.
  const { usedHalves: _uh, maxHalves: _mh, ...rest } = p ?? {};

  const next = {
    pools: { ...budget.pools, [verdict.pool]: { ...rest, usedParts, maxParts, used: usedParts / BUDGET_PARTS } },
    countedUnits: isAttack
      ? [...budget.countedUnits]
      : [...budget.countedUnits, unit.id, ...partnerIds],
    attackedUnits: isAttack
      ? [...budget.attackedUnits, unit.id, ...partnerIds]
      : [...budget.attackedUnits],
  };
  return { ok: true, reason: null, budget: next };
}

/**
 * Unmet compulsions, evaluated over the whole turn.
 *
 * Both `Berserk` and `Decoy` carry the qualifier *"if there are multiple Units
 * on the board capable of Attacking in the same Turn **and the player performs
 * any Attacks**, the Unit affected must be one of the Attackers"* — so the
 * compulsion is conditional on the player having attacked at all, and cannot be
 * validated action by action. That is why it lands here, at turn end (D18.4).
 *
 * @param {object[]} units the acting faction's units, as snapshots
 * @returns {Array<{unitId: string, unitName: string, effect: string, message: string}>}
 */
export function unmetCompulsions(units, board = null) {
  // A Unit the GM drives, and every summon of it, is a side of its own: the
  // Faction it came from cannot make it Attack, so it owes that Faction's Turn
  // nothing (#422).
  const mine = (units ?? []).filter((u) => !gmControlled(u, board));
  const attackers = mine.filter((u) => u.turnState?.attacked);
  const anyoneAttacked = attackers.length > 0;
  /** @type {Array<{unitId: string, unitName: string, effect: string, message: string}>} */
  const unmet = [];

  for (const unit of mine) {
    const held = unit.effects ?? [];
    // Two sources. A held effect (Berserk, Decoy) and a POSITIONAL compulsion
    // annotated onto the unit by `rules/compulsion.mjs` -- which is what
    // Penthesilea's Hatred of Achilles is, and what this loop could never see
    // before, because nothing ever applied a `hatred` effect.
    // A compulsion that only RESTRICTS who may be attacked obliges nothing:
    // Karna's Fated Rivals (#206 reading 2) never makes him Attack.
    const compelled = held.find((id) => ["berserk", "decoy:target", "hatred"].includes(id))
      ?? (unit.compulsions ?? []).find((c) => !c.restrictsOnly)?.id;
    if (!compelled) continue;
    if (unit.turnState?.attacked) continue;
    // A unit that could not have attacked is not in breach.
    if (preventedBy(unit, "attack").prevented) continue;
    if (unit.canAct === false) continue;

    // Hatred of Achilles is not conditional on anybody else attacking: she
    // Moves towards him with all her MOV and Attacks him once she can
    // (ruled 2026-10-06, #190 Q10).
    const pursuit = pursuitOf(unit);
    if (pursuit) {
      const breach = pursuitBreach(unit, pursuit, board);
      // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
      if (breach) unmet.push({ unitId: unit.id, unitName: unit.name, effect: "Hatred", message: breach });
      continue;
    }

    if (compelled === "berserk") {
      // Berserk is unconditional -- "has to Move and Attack on its Turn if able"
      // -- but the multi-unit clause below softens it to the same conditional
      // form when the player attacked with nobody at all.
      if (!anyoneAttacked && !unit.turnState?.moved) {
        unmet.push({
          // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
          unitId: unit.id, unitName: unit.name, effect: "Berserk",
          // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
          message: `${unit.name} is Berserked and must Move and Attack this turn.`,
        });
        continue;
      }
      if (anyoneAttacked) {
        unmet.push({
          // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
          unitId: unit.id, unitName: unit.name, effect: "Berserk",
          // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
          message: `${unit.name} is Berserked. You attacked with ${attackers.length} unit(s) this turn, so ${unit.name} must be one of the attackers.`,
        });
      }
      continue;
    }

    if (anyoneAttacked) {
      unmet.push({
        // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
        unitId: unit.id, unitName: unit.name, effect: compelled === "hatred" ? "Hatred" : "Decoy",
        // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
        message: `${unit.name} must attack the unit compelling it. You attacked with ${attackers.length} unit(s) this turn, so ${unit.name} must be one of the attackers.`,
      });
    }
  }
  return unmet;
}

/**
 * Why a pursuing Unit may not end its Turn yet, or null.
 *
 * In Range of him and not yet Attacked: she must Attack. Out of Range with MOV
 * left: she must Move towards him. Out of Range with none left: she did all
 * she could.
 *
 * @param {object} unit
 * @param {object} pursuit
 * @param {object|null} board
 * @returns {string|null}
 */
function pursuitBreach(unit, pursuit, board) {
  const target = (board?.units ?? []).find((u) => u.id === pursuit.targetIds[0]);
  const name = shownNameOf(target, board) || "the Unit she hates";
  const range = unit.range?.panels ?? unit.range ?? 1;
  const reach = target?.panel && unit.panel ? chebyshevOf(unit.panel, target.panel) : 0;
  if (reach <= range) {
    // Not in a Round that forbids every Attack: she has closed on him, and that
    // is all she could do.
    if (board?.attacksForbidden) return null;
    // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
    return `${unit.name} must Attack ${name} (Hatred of Achilles).`;
  }
  const left = (unit.mov ?? 0) - (unit.turnState?.movedPanels ?? 0);
  if (left > 0 && !preventedBy(unit, "move").prevented) {
    // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
    return `${unit.name} must Move towards ${name} with all her MOV (Hatred of Achilles).`;
  }
  return null;
}

/**
 * May the turn be ended?
 *
 * @param {object[]} units the acting faction's units
 * @returns {{ok: boolean, unmet: object[]}}
 */
export function canEndTurn(units, board = null) {
  const unmet = [
    ...unmetCompulsions(units, board),
    ...copyPicksOwed(board?.units ?? units),
    ...openingChoicesOwed(board?.units ?? units),
  ];
  return { ok: unmet.length === 0, unmet };
}

/**
 * Wisdom of Dún Scáith's picks still owed, on EITHER side.
 *
 * *"If it is a war that is starting, before the 1st turn ends. If not, after
 * summoning"* (#204 reading 8): the Turn the pick falls due in cannot end until
 * it is made, whoever's Turn that is -- so this reads the whole board, not the
 * acting faction's Units the compulsions read.
 *
 * @param {object[]} units every Unit on the board
 * @returns {Array<{unitId: string, unitName: string, effect: string, message: string}>}
 */
export function copyPicksOwed(units) {
  return (units ?? []).filter((u) => u.copyPickDue && !u.defeated).map((u) => ({
    // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
    unitId: u.id, unitName: u.name, effect: "Wisdom of Dún Scáith",
    // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
    message: `${u.name} must pick the two Skills Wisdom of Dún Scáith copies before this Turn ends.`,
  }));
}

/**
 * Opening choices still owed, on EITHER side: Karna's Uncrowned Arms
 * Mastership starts on the effect his player picks, and the Turn the pick falls
 * due in cannot end until it is made (#206 reading 3), whoever's Turn it is.
 *
 * @param {object[]} units every Unit on the board
 * @returns {Array<{unitId: string, unitName: string, effect: string, message: string}>}
 */
export function openingChoicesOwed(units) {
  return (units ?? []).filter((u) => u.openingChoiceDue && !u.defeated).map((u) => ({
    // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
    unitId: u.id, unitName: u.name, effect: "Opening choice",
    // fgt-name-ok: a turn requirement shown to the acting player about their own Unit
    message: `${u.name} must make a Skill's opening choice (a starting effect, or where an area goes) before this Turn ends.`,
  }));
}

/**
 * The HUD's view of a budget: one row per pool, with the pips already counted.
 *
 * @param {Budget} budget
 * @returns {Array<{pool: string, label: string, used: number, max: number|null, pips: boolean[]}>}
 */
export function summarize(budget) {
  return Object.entries(budget.pools)
    .filter(([, p]) => Number.isFinite(p.max))
    .map(([pool, p]) => {
      const { usedParts } = poolParts(p);
      return {
        pool,
        label: LABELS[pool] ?? pool,
        used: Math.round((usedParts / BUDGET_PARTS) * 100) / 100,
        max: p.max,
        // One entry per WHOLE slot, valued 1, a fraction, or 0. A part-pip is
        // what a single moved twin (0.5) or a Golem (0.2) looks like, and
        // "2.5 / 4" reads as a bug without it. Numeric here, because this
        // module is pure and a CSS class name is not a rule;
        // `engine/budget.mjs#rows` names the three states for the view.
        pips: Array.from({ length: p.max }, (_, i) => {
          const remaining = usedParts - i * BUDGET_PARTS;
          if (remaining >= BUDGET_PARTS) return 1;
          return remaining > 0 ? Math.round((remaining / BUDGET_PARTS) * 100) / 100 : 0;
        }),
      };
    });
}

/**
 * Chebyshev distance between two panels.
 *
 * @param {{i: number, j: number}} a
 * @param {{i: number, j: number}} b
 * @returns {number}
 */
function chebyshevOf(a, b) {
  return Math.max(Math.abs(a.i - b.i), Math.abs(a.j - b.j));
}
