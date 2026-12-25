/**
 * @file The environment — Day/Night, Home Base and the Holy Grail.
 * @see docs/29-environment.md
 *
 * Layer 2 (rules). Pure: it takes the board and returns modifiers, effect
 * descriptors and new state values. Never intents — an intent is how layer 3
 * writes, and this layer does not.
 *
 * Three subsystems that share one property — they are facts about the *field*
 * rather than about any unit, so a unit projected alone can never know them.
 * That is the same shape as ZON, auras and terrain, and they are settled in the
 * same place for the same reason.
 */

import { chebyshev } from "../domain/geometry.mjs";
import { currentHealth } from "../domain/health.mjs";
import { terrainAt } from "./terrain.mjs";
import { polarityOf } from "./effect-instance.mjs";

/* -------------------------------------------------------------------------- */
/*  19.2 — the Day/Night cycle                                                */
/* -------------------------------------------------------------------------- */

/**
 * Which phase a Round is in.
 *
 * *"When the game starts, Flip a Coin. If Heads, the first Round is 'Day'. The
 * next Round will be 'Night' and so on."* One flip, at the start — so the phase
 * is a **pure function of the round number**, with no stored alternation to
 * drift and nothing a reconnect can lose.
 *
 * @param {number} round 1-based
 * @param {boolean} startedAtDay the opening coin flip
 * @returns {"day"|"night"}
 */
export function phase(round, startedAtDay) {
  const isOdd = round % 2 === 1;
  return isOdd === Boolean(startedAtDay) ? "day" : "night";
}

/**
 * The Round's phase, everything considered: the one deriver every reader asks.
 *
 * - **No cycle.** The War Rule `dayNightCycle` off, or a War whose opening is
 *   `none`, is *"playing without Day or Night Rounds"*: `none`.
 * - **An override.** Kuonji Alice's NP: *"the game state becomes Night until the
 *   end of the Round (next Round will still be Night as usual)"*; Tamamo Goth's:
 *   *"Day-Night progression is unaffected in this case"*. So an override names
 *   the Round it holds for and nothing else; every later Round is the flip's.
 * - **Otherwise** the alternation from the opening coin flip ({@link phase}).
 *
 * @param {object} args
 * @param {number} args.round 1-based
 * @param {"day"|"night"|"none"} [args.opening] the War's opening flip
 * @param {boolean} [args.cycle] the `dayNightCycle` War Rule
 * @param {{phase: "day"|"night", round: number}|null} [args.override] `MatchData.phaseOverride`
 * @returns {"day"|"night"|"none"}
 */
export function roundPhase({ round = 1, opening = "day", cycle = true, override = null }) {
  if (!cycle || opening === "none") return "none";
  if (override?.phase && override.round === round) return override.phase;
  return phase(round, opening === "day");
}

/**
 * Which phase a **panel** is in — Ch. 26, verbatim.
 *
 * The function above is a property of the Round. This one is a property of the
 * ground, and the chapter changed the model for exactly one reason:
 *
 * > *"Applies the 'Sol' buff to herself ... The 5x5 panel area around Quetz is
 * > 'Day', even if it is during a Night Round."* — Quetzalcoatl
 *
 * Ozymandias's *Pyramid Drop* leaves its blast area as Day for the same reason,
 * and the three terrain types are one mechanism rather than her special case.
 *
 * Precedence is the chapter's, and the order matters: **Indoors first**,
 * because *"there is no Day or Night when Indoors"* is an absence rather than a
 * value and has to beat both overrides rather than lose to whichever was
 * painted last.
 *
 * **Decision Q43** governs which panel a caller passes: the DEFENDER's for
 * damage-taken modifiers and the ATTACKER's for damage-dealt, since the clause
 * is phrased as two separate sentences about the `Dark` unit itself.
 * `darkModifiers` returns both from one unit's own panel, which satisfies both
 * halves at once — the dealt modifier belongs to that unit as attacker and the
 * taken modifier to the same unit as defender.
 *
 * @param {{i: number, j: number}} panel
 * @param {object} board
 * @returns {"day"|"night"|"none"}
 */
export function phaseAt(panel, board) {
  const here = terrainAt(panel, board);
  if (here.includes("indoors")) return "none";
  if (here.includes("sunlight")) return "day";
  if (here.includes("darkness")) return "night";
  return board?.phase ?? "day";
}

/**
 * What the phase does to a unit carrying the `Dark` attribute.
 *
 * Symmetric: *"During a Day Round, all damage received by Units with the 'Dark'
 * Attribute is increased by 25% including NP, while all damage dealt ... is
 * reduced by 25%. Vice versa during a Night Round."*
 *
 * **Including NP** is load-bearing — an `npValue` here would silently halve it,
 * which is the difference between the rule as written and a rule that looks
 * similar. None of the 12 reference Servants carry `Dark`, so nothing exercises
 * this in play yet; it is implemented because content will need it and because
 * an unimplemented rule that looks implemented is this project's worst outcome.
 *
 * @param {object} unit
 * @param {"day"|"night"} current
 * @returns {object[]} modifiers for the stage-4 bucket
 */
export function darkModifiers(unit, current) {
  if (!(unit?.attributes ?? []).includes("dark")) return [];
  const source = current === "day" ? "Day Round" : "Night Round";
  const good = current === "night";

  return [
    { key: good ? "atkUp" : "atkDwn", value: 25, direction: "dealt", source },
    { key: good ? "defUp" : "defDwn", value: 25, direction: "taken", source },
  ];
}

/* -------------------------------------------------------------------------- */
/*  19.1 — the Home Base                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The zone a unit is standing in that belongs to its own faction.
 *
 * @param {object} unit
 * @param {object} board
 * @returns {object|null}
 */
export function ownBaseOf(unit, board) {
  // A pocket dimension is somewhere else, not above the board: a Unit inside
  // the Storm Border is in no Home Base, whatever panel it stands on (ruled
  // 2026-10-03, #177). A Unit on an ordinary platform's Level over its own
  // rows IS inside, as (i, j) says -- the same ruling, the other half.
  if (inPocketDimension(unit, board)) return null;
  for (const zone of Object.values(board?.zones ?? {})) {
    if (zone.faction !== unit?.faction) continue;
    if ((zone.panels ?? []).some((p) => chebyshev(p, unit.panel) === 0)) return zone;
  }

  // ...and a PLATFORM that is one.
  //
  // > *"The HGoB counts as a second Home Base for Semiramis' Faction."*
  //
  // A platform rather than a Region, because the base MOVES: a drawn zone would
  // have to be repainted on every step of the garden, which is the following-
  // terrain problem again and with worse consequences when it drifts. Standing
  // on the thing is the membership test.
  //
  // `HomeBaseBehavior.isSecondary` was declared for this clause by name and
  // nothing ever created such a Region, so the clause did nothing: measured
  // live with Semiramis aboard her own Hanging Gardens, outside her ground
  // base, reporting `inHomeBase: false`. That silently cost her Territory
  // Creation's `6d20` home-base damage bonus and the `(3d10+30)` reduction it
  // gives allies -- the whole point of a fortress you can fly.
  //
  // Faction-scoped, like the loop above: an enemy who boards it is standing in
  // somebody else's base and gets nothing, which is what "its OWN" means.
  const platform = (board?.units ?? []).find((u) => u.id === unit?.platformId);
  if (platform?.countsAsHomeBase && platform.factionId === unit?.faction) {
    return { faction: unit.faction, panels: platform.panels ?? [], secondary: true, platformId: platform.id };
  }

  // ...and a FIELD that is one.
  //
  // > *"The Complex functions as a second Home Base for Ozymandias and his
  // > Master only."*
  //
  // UNIT-scoped, not faction-scoped, which is the whole difference from the
  // platform branch above: the Hanging Gardens is a base for Semiramis's
  // faction, and this is a base for exactly two Units. An allied Servant
  // sheltering in the Complex gets none of the five home-base effects, because
  // the sheet says "only".
  //
  // Roles rather than ids, for the same reason `recipientRoles` uses them: no
  // content file can know a document id, and the Master is not known until the
  // contract exists.
  for (const field of board?.fields ?? []) {
    const spec = field.countsAsHomeBase;
    if (!spec) continue;
    if (!(field.panels ?? []).some((p) => chebyshev(p, unit?.panel ?? {}) === 0)) continue;

    const roles = spec.units ?? ["owner"];
    const isOwner = roles.includes("owner") && unit?.id === field.ownerId;
    const isMaster = roles.includes("ownerMaster") && unit?.id === field.ownerMasterId;
    if (isOwner || isMaster) {
      return { faction: unit.faction, panels: field.panels ?? [], secondary: true, fieldId: field.id };
    }
  }

  return null;
}

/**
 * Is this unit standing in its OWN Home Base?
 *
 * Its own, not any: Medea's Territory Creation reduces damage taken by allies
 * "who are in **their** Home Base", so a unit sheltering in someone else's gets
 * nothing. The distinction is invisible until two allied factions share a map.
 *
 * @param {object} unit
 * @param {object} board
 * @returns {boolean}
 */
export function inOwnHomeBase(unit, board) {
  return ownBaseOf(unit, board) !== null;
}

/**
 * Is this Unit inside a pocket dimension -- aboard a platform that authors a
 * `dimension` block, the Storm Border's Imaginary Numbers Space?
 *
 * @param {object} unit
 * @param {object} board
 * @returns {boolean}
 */
export function inPocketDimension(unit, board) {
  // By the Level the token stands on: the Storm Border has no ground footprint
  // and so no token, and its passengers are never stamped with a `platformId`.
  if (unit?.levelId && (board?.dimensionLevels ?? []).includes(unit.levelId)) return true;
  if (!unit?.platformId) return false;
  return Boolean((board?.units ?? []).find((u) => u.id === unit.platformId)?.isDimension);
}

/**
 * E3 and E4 — the standing damage modifiers of being in your own base.
 *
 * E4 needs the *opponent*, because it applies only when both are inside:
 * *"both Units have to be in the Home Base"*. Passing the opponent in rather
 * than searching the board keeps this honest about what it needs.
 *
 * @param {object} unit
 * @param {object} board
 * @param {object} [ctx]
 * @param {object} [ctx.opponent] the other party to a Combat Process
 * @returns {object[]}
 */
export function homeBaseModifiers(unit, board, ctx = {}) {
  const base = ownBaseOf(unit, board);
  if (!base) return [];

  // E3 — "All damage taken by a Unit in its Home Base is reduced by 10%
  // including NP." No npValue, for the same reason as the Dark rule.
  const out = [{ key: "defUp", value: 10, direction: "taken", source: "Home Base" }];

  // E4 — and this one IS NP-reduced: "increased by 20%; if NP, 10%".
  const opponent = ctx.opponent;
  if (opponent && (opponent.panels ?? [opponent.panel]).some(
    (p) => p && (base.panels ?? []).some((q) => chebyshev(p, q) === 0),
  )) {
    out.push({ key: "atkUp", value: 20, npValue: 10, direction: "dealt", source: "Home Base" });
  }

  return out;
}

/**
 * The attacker with E4 on it, when both it and this defender stand in its own
 * Home Base: the half of {@link homeBaseModifiers} only a Combat Process can
 * ask for, since the board's pass over every Unit knows no opponent. Nothing
 * passed one, so the 20% was never given (live 2026-12-20). Every damage reader
 * asks here: the Damage Step, the preview and the counterfactual.
 *
 * @param {object} attacker a Unit view
 * @param {object|null} defender
 * @param {object} board
 * @returns {object} the same view, or a copy with the modifier added
 */
export function atHomeAgainst(attacker, defender, board) {
  if (!attacker || !defender) return attacker;
  const dealt = homeBaseModifiers(attacker, board, { opponent: defender }).filter((m) => m.direction === "dealt");
  return dealt.length === 0 ? attacker : { ...attacker, modifiers: [...(attacker.modifiers ?? []), ...dealt] };
}

/**
 * E1 and E2 — what the Home Base gives back at the end of a Round.
 *
 * E1's exclusion is narrower than it first reads: a unit is excluded only if
 * the combat happened **within the base**. One that sortied out, fought, and
 * came home still regenerates — which is why the flag is
 * `combatInBaseThisRound` rather than `foughtThisRound`.
 *
 * E2 is checked after E1 and needs three *consecutive* Rounds. The counter
 * resets on leaving, not on fighting.
 *
 * Returns **effect descriptors**, not intents: this is layer 2, and an intent
 * is how layer 3 writes. `scheduler.endRound` maps them, the same division the
 * `OnEvent` action table uses.
 *
 * @param {object[]} units
 * @param {object} board
 * @returns {object[]} descriptors
 */
/**
 * How each Unit's Home Base residency streak changes this Round.
 *
 * Separate from {@link endOfRoundHomeBase} because the streak has to be
 * updated for EVERY Unit -- resident or not, since leaving is what resets it
 * -- while E1/E2 only concern residents. Callers apply the returned `next`
 * value to the same `units` array before calling `endOfRoundHomeBase`, so
 * "three full Rounds" completes on the Round it reaches three rather than the
 * Round after.
 *
 * @param {object[]} units
 * @param {object} board
 * @returns {Array<{unitId: string, delta: number, next: number}>}
 */
export function homeBaseResidencyUpdates(units, board) {
  /** @type {Array<{unitId: string, delta: number, next: number}>} */
  const out = [];

  for (const u of units ?? []) {
    const prior = u.homeBase?.consecutiveRounds ?? 0;
    const next = ownBaseOf(u, board) ? prior + 1 : 0;
    if (next !== prior) out.push({ unitId: u.id, delta: next - prior, next });
  }

  return out;
}

export function endOfRoundHomeBase(units, board) {
  /** @type {object[]} */
  const out = [];

  for (const u of units ?? []) {
    if (!ownBaseOf(u, board)) continue;
    const residency = u.homeBase ?? { consecutiveRounds: 0, combatInBaseThisRound: false };

    // E1 — 100 Health and 1 Agility, unless it fought here.
    if (!residency.combatInBaseThisRound) {
      out.push({ kind: "heal", unitId: u.id, amount: 100, source: "Home Base" });
      out.push({ kind: "statDelta", unitId: u.id, stat: "agility.value", delta: 1 });
    }

    // E2 — three full Rounds cures every removable debuff.
    if ((residency.consecutiveRounds ?? 0) >= 3) {
      for (const e of u.effectInstances ?? []) {
        if (e.unremovable) continue;
        if (polarityOf(e) && polarityOf(e) !== "debuff") continue;
        out.push({ kind: "removeEffect", unitId: u.id, effectId: e.id ?? e.defId, reason: "Home Base" });
      }
    }
  }

  return out;
}

/* -------------------------------------------------------------------------- */
/*  19.4 — the Holy Grail                                                     */
/* -------------------------------------------------------------------------- */

/** How far from the Grail counts as "the Grail Area". */
export const GRAIL_AREA = 2;

/**
 * A fresh Grail.
 * @param {object} [opts]
 * @returns {object}
 */
export function grailState({ threshold = 9 } = {}) {
  return {
    threshold, defeatedCount: 0, materialized: false,
    position: null, contest: {}, destroyed: false,
  };
}

/**
 * Count a removal towards materialization.
 *
 * *"A disappeared Servant counts towards the number of Servants needed for the
 * Grail to materialize (but not if inflicted with Erase)."* So the cause
 * matters, and only Servants count.
 *
 * @param {object} state
 * @param {object} unit
 * @param {string} [cause]
 * @returns {object} a new state
 */
export function registerDefeat(state, unit, cause = "damage") {
  if (unit?.kind !== "servant") return state;
  if (cause === "erase") return state;

  const defeatedCount = state.defeatedCount + 1;
  return { ...state, defeatedCount, materialized: state.materialized || defeatedCount >= state.threshold };
}

/**
 * Every panel the Holy Grail may appear on.
 *
 * > *"the Holy Grail will appear on a random panel on the field **excluding
 * > Home Bases**."*
 *
 * `MatchData.grailPosition` has been declared and read since the schema was
 * written and **written by nothing**, so `grailContest` short-circuited on
 * `!state.position` for the whole of every match and the Grail could not be
 * obtained. The blocker was this clause itself: a board with no home bases
 * cannot evaluate "excluding Home Bases", and until the setup wizard existed
 * nothing had ever created one.
 *
 * Every zone is excluded, not only the enemy's. A Grail inside your own base is
 * a Grail you win with by standing still, which is not a contest.
 *
 * @param {object} board
 * @returns {Array<{i: number, j: number}>}
 */
export function grailPanelCandidates(board) {
  const bounds = board?.bounds ?? {};
  const excluded = new Set();
  for (const zone of Object.values(board?.zones ?? {})) {
    for (const panel of zone?.panels ?? []) excluded.add(`${panel.i},${panel.j}`);
  }

  /** @type {Array<{i: number, j: number}>} */
  const out = [];
  for (let i = bounds.iMin ?? 0; i <= (bounds.iMax ?? -1); i++) {
    for (let j = bounds.jMin ?? 0; j <= (bounds.jMax ?? -1); j++) {
      if (!excluded.has(`${i},${j}`)) out.push({ i, j });
    }
  }
  return out;
}

/**
 * Advance the acquisition contest by one Round.
 *
 * Two positions matter and they are **different distances**: a claimant must be
 * *"on a panel next to"* the Grail (Chebyshev 1), while a blocker need only be
 * within the Grail Area (Chebyshev 2). Conflating them would let a unit claim
 * the Grail with an enemy two panels away.
 *
 * Any enemy in the Area resets **every** contender, not just the ones it
 * threatens — and because each rival is an enemy for the other, two adjacent
 * claimants from different factions produce a standoff rather than a race.
 *
 * @param {object} state
 * @param {object[]} units
 * @returns {{contest: object, claimedBy: string|null}}
 */
export function grailContest(state, units) {
  if (!state.materialized || !state.position || state.destroyed) {
    return { contest: state.contest ?? {}, claimedBy: null };
  }

  const inArea = (units ?? []).filter((u) => chebyshev(u.panel, state.position) <= GRAIL_AREA);
  const adjacent = inArea.filter((u) => chebyshev(u.panel, state.position) <= 1);

  /** @type {Record<string, {unitId: string, roundsHeld: number}>} */
  const contest = {};
  let claimedBy = null;

  for (const u of adjacent) {
    // Anyone of another faction inside the Area denies this unit its Round.
    const contested = inArea.some((other) => other.faction !== u.faction);
    if (contested) continue;

    // "must remain on a panel next to the Grail for 1 FULL Round": from one
    // Round's end to the next. The end it is first seen beside the Grail starts
    // its count at 0; it won there, even on the Round's end the Grail appeared
    // (ruled 2026-12-20).
    const before = state.contest?.[u.id];
    const held = before ? (before.roundsHeld ?? 0) + 1 : 0;
    contest[u.id] = { unitId: u.id, faction: u.faction ?? null, roundsHeld: held };
    if (held >= 1) claimedBy = u.id;
  }

  return { contest, claimedBy };
}

/**
 * The Faction a contest counts for, before and after a Round's end. One at most: a second one beside the Grail denies
 * both.
 *
 * @param {object|null} before the contest as it stood
 * @param {object} after the contest as it stands
 * @returns {{faction: string|null, before: string|null}}
 */
export function grailHeldBy(before, after) {
  const of = (contest) => Object.values(contest ?? {})[0]?.faction ?? null;
  return { faction: of(after), before: of(before) };
}

/**
 * The chance an AoE Noble Phantasm destroys the Grail.
 *
 * *"The chance is X%, where X = the amount of damage dealt by the NP divided by
 * 20."* A 2,000-damage NP is therefore a guaranteed loss **for everyone**,
 * which is why Ch. 29 requires the targeting preview to warn and take a second
 * confirmation before it is thrown.
 *
 * @param {number} damage
 * @returns {number} a percentage, 0–100
 */
export function grailDestructionChance(damage) {
  return Math.max(0, Math.min(100, (damage ?? 0) / 20));
}

/**
 * Whether an AoE Noble Phantasm struck the Grail, and whether that destroyed it.
 *
 * *"If the Holy Grail is hit by an AoE NP that deals damage, it has a chance of
 * being destroyed."* Struck when the Grail is on the field, still whole, and
 * inside the NP's area, and the NP dealt damage. `grailDestroyed` was read and
 * never written, so a destroyed Grail always read as intact (#104). The caller
 * rolls the d100 and writes the result.
 *
 * @param {object} args
 * @param {object|null} args.grail the board's `grail`
 * @param {Array<{i: number, j: number}>} args.areaPanels the NP's area
 * @param {number} args.dealt the damage the NP dealt
 * @param {number} args.roll a d100
 * @returns {{struck: boolean, chance: number, destroyed: boolean}}
 */
export function grailStrike({ grail, areaPanels, dealt, roll }) {
  const at = grail?.position;
  const inArea = Boolean(at) && (areaPanels ?? []).some((p) => p.i === at.i && p.j === at.j);
  if (!grail?.materialized || grail.destroyed || !inArea || !(dealt > 0)) {
    return { struck: false, chance: 0, destroyed: false };
  }
  const chance = grailDestructionChance(dealt);
  return { struck: true, chance, destroyed: roll <= chance };
}

/* -------------------------------------------------------------------------- */
/*  19.3 — the war's Region                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Which regions border which.
 *
 * *"Directly next to"* is a geographic adjacency the source does not tabulate,
 * so this ships as curated, editable data (Ch. 29). Semiramis's HGoB Construction
 * counter is the only consumer today — but the mechanism is general, and a
 * one-way edge would make her counter depend on the order two regions happened
 * to be compared in, so the graph is kept **symmetric** and a test enforces it.
 *
 * @type {Readonly<Record<string, {adjacent: string[]}>>}
 */
export const REGION_ADJACENCY = Object.freeze({
  greece: { adjacent: ["europe", "middleEast", "mesopotamia", "egypt"] },
  europe: { adjacent: ["greece", "netherlands", "england", "middleEast", "russia", "france", "romania", "germany", "italy", "austria"] },
  netherlands: { adjacent: ["europe", "england"] },
  england: { adjacent: ["europe", "netherlands", "ireland", "scotland"] },
  ireland: { adjacent: ["england"] },
  // Summer Habetrot, #359 ruling 3: *"Fairy Country: Britain; Scotland"*.
  // Scotland borders England alone, and no Middle East edge.
  scotland: { adjacent: ["england"] },
  middleEast: { adjacent: ["greece", "europe", "mesopotamia", "india", "egypt"] },
  mesopotamia: { adjacent: ["greece", "middleEast", "india", "egypt"] },
  // Ozymandias. Added together with its three edges, because the graph is
  // symmetric and `test/unit/environment-rest.test.mjs` enforces it -- a
  // one-way edge would make Semiramis's Construction counter depend on the
  // order the two regions happened to be compared in.
  egypt: { adjacent: ["middleEast", "mesopotamia", "greece"] },
  india: { adjacent: ["middleEast", "mesopotamia", "eastIndia", "farEast", "china"] },
  eastIndia: { adjacent: ["india", "farEast"] },
  farEast: { adjacent: ["india", "eastIndia", "japan", "china"] },
  japan: { adjacent: ["farEast"] },
  // Quetzalcoatl (`[centralAmerica, southAmerica]`) and Anastasia (`[russia,
  // europe]`) carry three ids the graph did not hold, and the summon dialog's
  // Region select is this graph's keys -- so a war that gives either her +1 rank
  // could be made only by typing the exact camelCase id (#121). Curated like the
  // rest, and none of the edges touches the Middle East, so Semiramis's counter
  // is unchanged. Any other border is data the author can edit.
  centralAmerica: { adjacent: ["southAmerica"] },
  southAmerica: { adjacent: ["centralAmerica"] },
  russia: { adjacent: ["europe", "china"] },
  // Yan Qing (#253) and Zhang Jue are from China, which the graph did not
  // hold. Curated like the rest: it borders India, the Far East and Russia, and
  // touches no Middle East edge, so Semiramis's counter is unchanged.
  china: { adjacent: ["india", "farEast", "russia"] },
  // Gilles de Rais (Saber), #260. France borders Europe alone: the one edge any
  // reading gives it, and no Middle East edge, so Semiramis's counter is unchanged.
  france: { adjacent: ["europe"] },
  // Vlad III (Lancer), #330 ruling 3: "Wallachia, Romania, Europe". Romania
  // borders Europe alone, as France does, and no Middle East edge.
  romania: { adjacent: ["europe"] },
  // Siegfried, #341: "Region: Germany". Germany borders Europe alone, as France
  // and Romania do, and no Middle East edge.
  germany: { adjacent: ["europe"] },
  // Karl de Große, #351: "France, Italy, Germany, Austria". Italy and Austria
  // border Europe alone, as France and Germany do, and no Middle East edge.
  italy: { adjacent: ["europe"] },
  austria: { adjacent: ["europe"] },
  // The Moon borders nothing. Stated rather than omitted, so "no entry" and
  // "no neighbours" stay distinguishable.
  moon: { adjacent: [] },
  // Fairy Britain, the Fairy Country of Summer Habetrot's sheet (#359 ruling 3):
  // a Britain apart from England, bordering nothing, as the Moon.
  fairyBritain: { adjacent: [] },
});

/**
 * Regions a Servant may be from that no War is fought in. U-Olga Marie's sheet
 * reads *"Region: Earth (Note: No Parameter bonus from being on Earth)"* (#328
 * ruling 3): every War is on Earth, so Earth is no War Region and grants nothing.
 */
export const NOT_A_WAR_REGION = Object.freeze(["earth"]);

/**
 * The parameter steps a unit gains from the war's Region.
 *
 * *"All Servants from the corresponding Region selected receive a + to all
 * Parameters."* Servants only, and matching is **any** — Van Gogh lists
 * Netherlands, Europe and Greece, and benefits from a war in any of the three.
 *
 * Because it grants parameter *steps* it also moves Base Attack by ±10 per step
 * (Ch. 03), which is why `parameters` separates `base` from `granted`.
 *
 * @param {object} unit
 * @param {string|null} warRegion
 * @returns {number} steps granted
 */
export function regionBonusFor(unit, warRegion) {
  if (!warRegion || NOT_A_WAR_REGION.includes(warRegion)) return 0;
  if (unit?.kind !== "servant") return 0;
  return (unit.region ?? []).includes(warRegion) ? 1 : 0;
}

/**
 * Are two regions geographically adjacent?
 *
 * A region is never adjacent to itself: *"in a Middle East region"* and
 * *"directly next to a Middle East region"* are the two separate branches of
 * Semiramis's rule, and collapsing them would give her both bonuses at once.
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function regionsAdjacent(a, b) {
  if (!a || !b || a === b) return false;
  return (REGION_ADJACENCY[a]?.adjacent ?? []).includes(b);
}

/* -------------------------------------------------------------------------- */
/*  19.5 — Civilians                                                          */
/* -------------------------------------------------------------------------- */

/**
 * May this Servant attack a Civilian at all?
 *
 * *"Servants with the 'Good' Alignment will not kill Civilians. They will only
 * kill Civilians if a Command Spell is used."* — so this is a refusal with a
 * named override, not a hard prohibition.
 *
 * @param {object} attacker
 * @param {object} [ctx]
 * @param {string[]} [ctx.overrides] reasons a Command Spell has overridden
 * @returns {{ok: boolean, reason?: string}}
 */
export function mayAttackCivilian(attacker, ctx = {}) {
  if (attacker?.alignment?.morality !== "good") return { ok: true };
  if ((ctx.overrides ?? []).includes("goodAligned")) return { ok: true };
  // *"After this Command is used, a Servant with the 'Good' Alignment will kill
  // Civilians"*: Kill Humans' mark, for good (#241).
  if ((attacker?.effects ?? []).includes("killHumans")) return { ok: true };
  return { ok: false, reason: "goodAligned" };
}

/**
 * Killing a Civilian.
 *
 * A distinct resolution path (Ch. 06): no damage calculation, no reaction
 * ladder, no Overpower. The Civilian dies and the killer is paid.
 *
 * @param {object} attacker
 * @param {object} civilian
 * @returns {object[]} descriptors
 */
export function civilianKill(attacker, civilian) {
  return [
    { kind: "defeat", unitId: civilian.id, cause: "civilianKilled" },
    { kind: "heal", unitId: attacker.id, amount: 100, source: "Civilian" },
    { kind: "statDelta", unitId: attacker.id, stat: "agility.value", delta: 1 },
  ];
}

/**
 * How many Civilians the board is short of its invariant.
 *
 * *"On Lunatic, there should always be at least 2 Civilians on the board."*
 * Checked at round start and topped up by spawning on random unoccupied
 * non-home-base panels.
 *
 * @param {object[]} units
 * @param {string} difficulty
 * @returns {number}
 */
export function civiliansNeeded(units, difficulty) {
  if (difficulty !== "lunatic") return 0;
  const present = (units ?? []).filter((u) => u.kind === "civilian").length;
  return Math.max(0, 2 - present);
}

/* -------------------------------------------------------------------------- */
/*  19.4 — victory, and 19.7 — the setup gates                                */
/* -------------------------------------------------------------------------- */

/**
 * Has anybody won, or has everybody lost?
 *
 * Order matters: **destruction is checked first**, so throwing an area Noble
 * Phantasm over the Grail can never be a way to win. A player who destroys it
 * while holding it has still ended the game with no winners.
 *
 * @param {object} board
 * @returns {{outcome: string, faction?: string|null}|null}
 */
export function checkVictory(board) {
  if (board?.grail?.destroyed) return { outcome: "noWinner", faction: null };

  const held = Object.values(board?.grail?.contest ?? {}).find((c) => (c.roundsHeld ?? 0) >= 1);
  if (held) {
    const holder = (board.units ?? []).find((u) => u.id === held.unitId);
    return { outcome: "grailObtained", faction: holder?.faction ?? null };
  }

  const alive = [...new Set((board.units ?? [])
    .filter((u) => currentHealth(u) > 0 && u.faction)
    .map((u) => u.faction))];
  if (alive.length === 1) return { outcome: "elimination", faction: alive[0] };

  return null;
}

/**
 * *"During the first Round, neither Player/Faction is allowed to Attack."*
 *
 * A hard gate on declaration, so the refusal names the rule rather than letting
 * a player discover it by having their targeting rejected for no visible reason.
 *
 * The Round comes in as an ARGUMENT rather than off `CONFIG`, because this is
 * Layer 2 and may not reach it -- and it was hardcoded as `> 1`, which left
 * `CONFIG.FGT.gates.noAttackRound` sitting beside the three other numbers Ch. 04
 * states and nothing reads. `0` switches the ban off.
 *
 * @param {number} round
 * @param {number} [noAttackRound] the last Round in which nobody may Attack
 * @returns {boolean}
 */
export function attacksPermitted(round, noAttackRound = 1) {
  return (round ?? 1) > noAttackRound;
}

/**
 * The budget actions that count as an Attack: every one billed to an Attack
 * pool (`rules/budget.mjs#poolFor`). Bellerophon and Aero are declared Attacks;
 * a Riding Attack is one; and the Mark *"counts as her Attack for the Turn"*.
 */
export const COUNTS_AS_ATTACK = Object.freeze(["attack", "np", "spell", "ridingAttack", "mark"]);

/**
 * The actions that count as an Attack and that the first Round still allows.
 * The Mark spends her Attack for the Turn and hurts nobody, so it may be placed
 * in Round 1 (ruled again 2026-10-06, #188 reading 16; it had been forbidden).
 */
export const FIRST_ROUND_EXEMPT = Object.freeze(["mark"]);

/**
 * Does the first-Round ban refuse this action?
 *
 * Ruled (#188 reading 18): the ban reaches every action that counts as an
 * Attack, not only a declared one, but for `FIRST_ROUND_EXEMPT`.
 *
 * @param {string} action a budget action
 * @param {number} round
 * @param {number} [noAttackRound]
 * @returns {boolean}
 */
export function attackForbiddenThisRound(action, round, noAttackRound = 1) {
  return COUNTS_AS_ATTACK.includes(action) && !FIRST_ROUND_EXEMPT.includes(action)
    && !attacksPermitted(round, noAttackRound);
}

/**
 * E5 — is Territory Creation amplified for this owner right now?
 *
 * Keyed on where the **owner** stands, not on where its target is: the
 * offensive bonus applies *"even to attacks out of the base"*. Reading it off
 * the target would silently halve the skill's value.
 *
 * @param {object} owner
 * @param {object} board
 * @param {object} [_targetPanel] accepted and ignored, deliberately
 * @returns {boolean}
 */
export function territoryCreationAmplified(owner, board, _targetPanel = null) {
  void _targetPanel;
  return ownBaseOf(owner, board) !== null;
}
