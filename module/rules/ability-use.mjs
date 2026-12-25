/**
 * @file What happens when a player clicks an ability.
 * @see docs/17-abilities.md, docs/19-action-economy.md
 *
 * Layer 2 (rules). Pure — takes an ability's `system` data and returns how it is
 * used. The sheet renders from this and the orchestrator routes from it, so the
 * button a player sees and the code that runs when they press it cannot
 * disagree about what an ability *is*.
 *
 * Four kinds, and conflating them is what made every click on Heracles ask for
 * an enemy:
 *
 * | Kind | Example | Clicking it |
 * |---|---|---|
 * | `attack`  | Nine Lives, a normal attack | opens a targeting session |
 * | `mode`    | Mad Enhancement, Riding's Active | toggles on or off |
 * | `active`  | a non-damaging skill | resolves against its own spec |
 * | `passive` | Divinity, Battle Continuation | nothing; it is always on |
 *
 * A class skill with only `passiveRules` is not a button. A mode is not an
 * attack. Neither needs a target, and asking for one is a bug, not a rule.
 */

import { unknownCountKindsIn } from "./count.mjs";
import { test as testPredicate } from "./predicate.mjs";
import { platformsSummonedBy } from "./platforms.mjs";
import { AUTOMATIC_WINDOW } from "./windows.mjs";
import { keptByForm } from "./form.mjs";
import { statedDeliveryOf } from "./delivery.mjs";
import { usesMagOnly } from "./mag-seal.mjs";

/**
 * @typedef {object} AbilityUse
 * @property {"attack"|"mode"|"active"|"passive"} kind
 * @property {boolean} isAttack consumes an attack slot and opens targeting
 * @property {boolean} clickable is there anything to do when pressed?
 * @property {boolean} toggles a mode, switched rather than used
 * @property {string} action the sheet action to bind
 * @property {boolean} ridesAsAttack an attack that is itself a Riding Attack:
 *   the Unit rides to a destination it picks, and everything on the line is a
 *   defender (Troias Tragōidia). Declaring it from where the Unit stands is
 *   not the ability.
 */

/**
 * Classify one ability.
 *
 * @param {object} item an `FGTItem`, or any `{type, system}` shape
 * @returns {AbilityUse}
 */
/**
 * Does this ability deal no damage at all?
 *
 * *"(Non-damaging)"* is the first word of Chaos Labyrinthos's description, and
 * an ability with phases and no `damage` phase is how content says so — it needs
 * no `damage:` block to declare the absence of one.
 *
 * Here rather than in `engine/attack.mjs`, which is where it lived and where the
 * **preview** could not reach it. `baseSpecFor` falls back to the caster's
 * Normal Attack for an ability that authored no damage, which the resolver
 * stopped doing when this predicate was written and the preview never did — so
 * opening the Labyrinth was previewed at *"192 - 264"* and dealt 0. The gate and
 * the display disagreeing is the shape this project keeps finding, and the
 * player believes the display (Ch. 46 §46.8).
 *
 * @param {object} item an `FGTItem`, or any `{type, system}` shape
 * @returns {boolean}
 */
/**
 * An `applyEffects` phase's rules, flattened to the specs the appliers read.
 *
 * Two authoring shapes are live at once and both ship. A **bare spec** states
 * everything about itself:
 *
 *     { id: "defUp", magnitude: 40, duration: "1◈" }
 *
 * A **wrapper** puts the effect in `effect:` and leaves the duration -- and any
 * `chance`, `predicate` or `times` -- BESIDE it, because those are the phase
 * talking about the application rather than about the effect:
 *
 *     { effect: { id: "atkUp", magnitude: 40 }, duration: "1◈" }
 *
 * `engine/attack.mjs` flattened the second with `r.effect ?? r`, which returns
 * the inner object and discards every sibling. `applyDeclaredEffects` then read
 * `spec.duration` as `undefined`, and an unstated duration is INFINITE
 * (`engine/effect-applier.mjs`) -- so the buff never expired. Karna's *Flash of
 * the Sun God* granted Atk Up and NP DmUp **permanently** where its sheet says
 * one Turn, and the Skill path, which reads `rule.duration` separately, was
 * correct the whole time (Ch. 46 §46.4-M).
 *
 * The inner effect wins where both name a field: it is the effect's own
 * description of itself.
 *
 * @param {object} phase an `applyEffects`/`applyEffect` phase
 * @returns {object[]} flat specs, each safe to hand to an applier
 */
/**
 * What "using it" means when an attacker takes one of its own abilities at a
 * timing window — the Combat Phase Start, or the Damage Step.
 *
 * `engine/attack.mjs#offerAttackerWindow` had two answers and the corpus has
 * three:
 *
 * - `"mode"` — the switch IS the use. Karna's Uncrowned Arms Mastership:
 *   *"switch the effect of this Skill from 1 to 2, or 2 to 1"*. Folding a
 *   mode's rules into the attack in progress would apply the state it is
 *   leaving rather than the one it is entering.
 * - `"cast"` — the ability's effect is its PHASES, so they have to run.
 *   EMIYA's and Kiritsugu's *Thaumaturgy: Reinforcement*, Achilles's *Runner
 *   Comet*, Anastasia's *Watermelon*. This answer did not exist: the window
 *   charged the Cooldown, recorded the use, announced it in chat and ran
 *   nothing, so three of those four did **nothing at all** when taken at the
 *   only window their sheets offer them (Ch. 46 §46.4-P).
 * - `"contribute"` — the ability carries rules and no phases, and those rules
 *   join the attack in progress. Asterios's Monstrous Strength, which is the
 *   case the window was written for.
 *
 * An ability with BOTH phases and rules is `"cast"`: the window carries its
 * rules separately, so running the phases costs it nothing.
 *
 * @param {object} item an ability Item
 * @returns {"mode"|"cast"|"contribute"}
 */
/**
 * The placement a REACTION is resolved with.
 *
 * Two fields, and both are needed:
 *
 * - `sourceUnitId` — whoever swung. A `sourceOfAttack` anchor resolves against
 *   it; Kiritsugu's suppression shot points back at the attacker.
 * - `unitId` — the unit in peril. A `targetUnit` anchor resolves against it;
 *   EMIYA's *Rho Aias* is projected in front of the ally about to be hit.
 *
 * `unitId` used to be omitted whenever the reaction's owner WAS the unit in
 * peril — which is the ordinary case for a self-protecting barrier. Rho Aias is
 * anchored `{ kind: targetUnit, range: 3 }`, so with nothing to resolve the use
 * was refused with *"Choose a target."*, the attack carried on, and the only
 * second Health pool in the reference set never engaged. Measured live: offered,
 * chosen, recorded as taken, `shieldHealth` still 1400 and EMIYA dead at 0
 * against a clause reading *"EMIYA's Health cannot drop below 1"*
 * (Ch. 46 §46.4-S).
 *
 * Naming the unit in peril is safe for every reaction: a `self` anchor resolves
 * to the caster whatever is passed.
 *
 * @param {object} args
 * @param {string} args.attackerId whoever swung
 * @param {string} args.aimedAt the unit this reaction is pointed at
 * @param {string} [args.ownerId] the reaction's owner — kept for callers' clarity
 * @returns {{sourceUnitId: string, unitId: string}}
 */
export function reactionPlacement({ attackerId, aimedAt, attack = null }) {
  // The ATTACK it answers, so the reaction's targeting can branch on it:
  // Avalon covers *"the Unit who was Attacked"*, and *"if it was an AoE Attack,
  // ... all Units within a 1 panel area of Arturia"* (#230).
  return { sourceUnitId: attackerId, unitId: aimedAt, ...(attack ? { attack } : {}) };
}

export function windowUseKind(item) {
  const sys = item?.system ?? {};
  if (sys.isMode) return "mode";
  if ((sys.phases ?? []).length > 0) return "cast";
  return "contribute";
}

export function effectSpecsOf(phase) {
  return (phase?.rules ?? phase?.effects ?? []).map((rule) => {
    if (!rule?.effect) return rule;
    const { effect, ...beside } = rule;
    return { ...beside, ...effect };
  });
}

/**
 * Does this ability spend Turns charging before it happens?
 *
 * Asked by `engine/attack.mjs` *before* it charges an ability's price, because
 * a channelled Noble Phantasm has not happened yet and its sheet is explicit
 * that the bill comes later: the Hanging Gardens of Babylon *"cannot Act for 3◈
 * Turns... the Master only loses Health as per NP usage rules ONLY WHEN HGoB
 * SUCCESSFULLY ACTIVATES, not at the start."* `useSkill` has always honoured
 * that; the attack path charged in full and began no channel (Ch. 46 §46.4-Z).
 *
 * @param {object} item
 * @returns {boolean}
 */
export function hasChannelPhase(item) {
  return (item?.system?.phases ?? []).some((phase) => phase?.kind === "channel");
}

/**
 * Whose channel a declaration interrupts — which is never the declarer's own.
 *
 * *"If Semiramis is **Attacked** during this period of 3◈ Turns, the period is
 * interrupted and she has to restart the activation process."* The interrupt is
 * right and `engine/attack.mjs` fires it at declaration rather than after the
 * damage, deliberately: *declared against*, not necessarily hit.
 *
 * What it did not account for is a Noble Phantasm aimed at its own user. The
 * Hanging Gardens' targeting is `{ anchor: self, shape: unit, selection:
 * { relations: [self], includeSelf: true } }`, so Semiramis is always in her own
 * `targetIds` — and `payAbilityPrice` starts the channel at line 268 while the
 * interrupt fires at line 375. The channel began and the same declaration
 * destroyed it, every time, leaving a Noble Phantasm that could be used
 * endlessly and never did anything (Ch. 46 §46.4-Z).
 *
 * Being the subject of your own Noble Phantasm is not being Attacked, so the
 * declarer comes out of the list. Everyone else stays: an area that catches
 * three enemies mid-channel still interrupts all three.
 *
 * @param {string[]} targetIds
 * @param {string} attackerId
 * @returns {string[]}
 */
export function interruptedByDeclaration(targetIds, attackerId) {
  return (targetIds ?? []).filter((id) => id !== attackerId);
}

export function dealsNoDamage(item) {
  if (!item) return false;
  const sys = item.system ?? {};
  if (sys.damage) return false;
  const phases = sys.phases ?? [];
  return phases.length > 0 && !phases.some((p) => p.kind === "damage");
}

/**
 * Classify an ability by how it is used.
 *
 * @param {object} item an `FGTItem`, or any `{type, system}` shape
 * @returns {AbilityUse}
 */
export function classifyAbility(item) {
  const use = classifyUse(item);
  // *"This NP is used in the form of a Riding Attack, with a distance of 13
  // panels."* Declared from the sheet it resolved as a stationary 13-panel line,
  // and `@ride.x` / `@hitCount` had nothing to read (#113). Only an attack can
  // be one.
  //
  // The DISTANCE is the marker, not the block: `ridingAttack` is a SchemaField,
  // so a real document carries `{distance: null}` on every ability and a
  // truthiness test calls them all rides.
  return {
    ...use,
    ridesAsAttack: use.isAttack && typeof item?.system?.ridingAttack?.distance === "number",
  };
}

/**
 * @param {object} item
 * @returns {Omit<AbilityUse, "ridesAsAttack">}
 */
function classifyUse(item) {
  const sys = item?.system ?? {};
  const isNP = item?.type === "noblePhantasm" || sys.isNP === true;

  // An ability whose whole use is a setup decision: Wisdom of Dún Scáith picks
  // two abilities to copy (Ch. 17), and there is nothing to target and nothing
  // to roll. Checked FIRST, because such an ability may also carry phases --
  // the copies it grants -- and would otherwise classify as active and open a
  // targeting session for a question.
  if (sys.opensDialog) {
    return {
      kind: "dialog", isAttack: false, clickable: true, toggles: false,
      action: "openDialog", dialog: sys.opensDialog,
    };
  }

  // Declared by the engine, never by a player (#197): no button anywhere.
  if (sys.timing?.window === AUTOMATIC_WINDOW) {
    return { kind: AUTOMATIC_WINDOW, isAttack: false, clickable: false, toggles: false, action: "" };
  }

  // A mode is authored as one, and says so. It is neither an attack nor a
  // one-shot use: Mad Enhancement is switched on and stays on.
  if (sys.isMode === true) {
    return { kind: "mode", isAttack: false, clickable: true, toggles: true, action: "toggleMode" };
  }

  // A PASSIVE Noble Phantasm is not a button. Penthesilea's Goddess of War is
  // *"(Passive) The effect of this Noble Phantasm is only active when Mad
  // Enhancement is deactivated"* -- four standing clauses and nothing to use.
  // Checked before the attack test, which would otherwise catch every NP:
  // clicking it opened a targeting session and offered to spend her Attack on
  // an ability that has no active form at all.
  if (isNP && sys.isPassive === true) {
    return { kind: "passive", isAttack: false, clickable: false, toggles: false, action: "" };
  }

  // An attack is anything that resolves DAMAGE, and nothing else. Every Noble
  // Phantasm used to be one, damage or not, so the Hanging Gardens' activation
  // opened a Combat Process against Semiramis herself and offered her Block,
  // Evade and Command Spells against her own NP. Ruled on the audit: an ability
  // with no damage phase opens no attack card, effect-only abilities included
  // (Ch. 46 §46.4-CK). A non-damaging NP still costs the Servant's Attack --
  // `countsAsAttack` says so, and `useSkill` bills it as `np`.
  //
  // `countsAsAttack: false` (Ch. 17) is content's own declaration that
  // a Spell or Attack Skill is NOT attack-shaped, and used to only reach
  // `engine/skill-use.mjs`'s budget bookkeeping -- this function's own
  // `isAttack` (what the UI and `resolveAttack` route on) never read it, so
  // EMIYA's Thaumaturgy: Reinforcement and Tracing -- both `isSpell: true`,
  // `countsAsAttack: false`, no `damage:` block -- still opened a real Combat
  // Process (against themselves, `selection: {relations: [self]}` resolves
  // self as a legitimate defender) whose `baseSpecFor` fallback then computed
  // NORMAL ATTACK damage for an ability that authored none. EMIYA took 75
  // self-damage from casting a buff spell that grants nothing but a Normal
  // Attack bonus, every time. Found live building Semiramis's Summoning:
  // Bašmu, which needed the SAME override to work for its own summon branch.
  const hasDamagePhase = (sys.phases ?? []).some((p) => p.kind === "damage");
  const declaredAttack = sys.isAttackSkill === true || sys.isSpell === true;
  // A damage BLOCK deals damage too -- Gáe Bolg Alternative declares one with no
  // damage phase -- unless it is the `fixedValue: 0` some branches select to say
  // "no damage here".
  const dmg = sys.damage;
  const dealsByBlock = Boolean(dmg) && !(dmg.fixed === true && (dmg.base?.fixedValue ?? dmg.fixedValue ?? 0) === 0);
  const deals = hasDamagePhase || dealsByBlock;
  if (deals && (isNP || hasDamagePhase || dealsByBlock || (declaredAttack && sys.countsAsAttack !== false))) {
    return { kind: "attack", isAttack: true, clickable: true, toggles: false, action: "useAbility" };
  }
  // A non-damaging ability that runs a Combat Process of its own, with no damage
  // in it: Rhongomyniad Mythos *"(Non-damaging) ... If this NP is not
  // successfully Evaded, the DU is inflicted with the 'Mythos' debuff"* (#362
  // reading 20). Its DU reacts, and it is its user's Attack for the Turn.
  if (sys.combatProcess) {
    return { kind: "attack", isAttack: true, clickable: true, toggles: false, action: "useAbility" };
  }

  // A skill that does something when used: it has phases to run, or a targeting
  // declaration of its own to run them against.
  if ((sys.phases ?? []).length > 0 || sys.targeting) {
    return { kind: "active", isAttack: false, clickable: true, toggles: false, action: "useAbility" };
  }

  // An ability whose only moment is a TIMING WINDOW is not a button. Asterios's
  // *Monstrous Strength* is *"used at the start of a Damage Step when performing
  // an Attack"* -- there is no point during his Turn at which pressing it means
  // anything, and it is offered at its window instead
  // (`engine/attack.mjs#offerAttackerWindow`).
  //
  // Checked BEFORE the `activeRules` fallback below, which would otherwise
  // classify it as a mode that forgot to declare itself and put a toggle on the
  // sheet that switches a permanent +100% STR damage on and leaves it on.
  //
  // An ability that is usable at a window AND during its owner's Turn -- Medea's
  // *Argos*, *"used during your Turn or when Attacked"* -- has phases, and is
  // caught by the `active` branch above before it reaches here.
  if (sys.timing?.window && (sys.phases ?? []).length === 0 && !sys.targeting) {
    return { kind: "windowed", isAttack: false, clickable: false, toggles: false, action: "" };
  }

  // Everything else is passive. `activeRules` without phases is a mode that
  // forgot to declare itself -- Riding's Active MOV Up -- so it toggles too.
  if ((sys.activeRules ?? []).length > 0) {
    return { kind: "mode", isAttack: false, clickable: true, toggles: true, action: "toggleMode" };
  }

  return { kind: "passive", isAttack: false, clickable: false, toggles: false, action: "" };
}

/**
 * The targeting spec to resolve an ability against.
 *
 * The old default handed **every** ability a single-enemy spec, so a class
 * skill with no declaration of its own opened an enemy targeting session and
 * then reported that it had no legal targets. Only an attack gets that default
 * now; anything else that failed to declare a target targets its user.
 *
 * `targeting.branches` is for an ability whose targeting shape itself
 * differs by which of its behaviours will fire -- Summoning: Bašmu is
 * "Hits a 3x3 panel area" when not on her HGoB and "summons a Bašmu on a
 * panel directly next to her" (a self anchor) when she is, and the two
 * cannot share one static `targeting:` block the way `cooldown.branches`
 * (`engine/cooldown.mjs`) and a phase's own `predicate:` already let its
 * cooldown and its phases vary. First match wins; falls through to the
 * plain `targeting` block when nothing matches or no `options` were given
 * to test against (a caller with no board context, e.g. the canvas preview
 * before a board exists, gets the ability's base declaration).
 *
 * @param {object|null} item the ability, or `null` for a normal attack
 * @param {number} range the caster's Range in panels
 * @param {Set<string>|null} [options] the caster's own roll options, for
 *   `targeting.branches`'s predicate
 * @returns {object} a `TargetSpec`
 */
export function targetSpecFor(item, range, options = null, attacker = null) {
  return markedForAttack(declaredTargetSpec(item, range, options, attacker), item);
}

/**
 * The spec, saying whether it belongs to an Attack.
 *
 * Presence Concealment forbids being targeted *"for an Attack or an enemy
 * Unit's Skill"*, and the resolver (`rules/targeting/resolve.mjs`, step 7) cannot
 * tell the two apart from a bare spec: it dropped every concealed Unit from a
 * chosen selection, so an allied Servant under Presence Concealment could not be
 * healed, guarded or buffed by a single-target Skill (#133). This is the one
 * place that has both the spec and the ability, and `classifyAbility` already
 * knows which it is. A bare Normal Attack (`item` null) is an Attack.
 *
 * Stated by the spec when it states it; copied, because the spec is the
 * ability's own declaration and is shared.
 *
 * @param {object} spec
 * @param {object|null} item
 * @returns {object}
 */
function markedForAttack(spec, item) {
  // ...and what the Attack STATES, Ranged, Melee or Special (#281), which a
  // platform's protection asks of each target (`rules/targeting/resolve.mjs`).
  const delivery = spec.delivery ?? statedDeliveryOf(item);
  if (spec.limits?.forAttack !== undefined) return { ...spec, delivery };
  const forAttack = item ? classifyAbility(item).isAttack : true;
  return { ...spec, delivery, limits: { ...(spec.limits ?? {}), forAttack } };
}

/**
 * The spec an ability declares, or the one its kind defaults to.
 *
 * @param {object|null} item
 * @param {number} range
 * @param {Set<string>|null} options
 * @param {object|null} attacker
 * @returns {object}
 */
function declaredTargetSpec(item, range, options, attacker) {
  const branches = item?.system?.targeting?.branches;
  if (branches?.length > 0 && options) {
    const match = branches.find((b) => testPredicate(b.predicate, { options }));
    if (match) return match;
  }
  if (item?.system?.targeting) return item.system.targeting;

  const use = item ? classifyAbility(item) : { isAttack: true };
  if (use.isAttack) {
    // A Normal Attack that covers an AREA. Kagome: Famine is *"Range: 3
    // panels, 3x3 panel area"*, and every Normal Attack in the game hit one
    // panel because this fallback said so and nothing could override it. Only
    // consulted for a bare Normal Attack -- an ability states its own
    // targeting a few lines above.
    const shape = !item ? (attacker?.normalAttack?.shape ?? null) : null;
    // Several targets, each a Unit he picks within Range: Legend of Dracula's
    // "number of targets is increased by 1" (#330 ruling 18), read off the
    // Unit's own `maxTargets`. A compulsion that names allies makes them
    // legal targets: *"the closest Unit, including allied Units"* (ruling 14).
    const targets = !item && !shape ? Math.max(1, Number(attacker?.maxTargets ?? 1)) : 1;
    // "The closest Unit" is any Unit, a Civilian too: his sheet heals him for
    // defeating one (Legend of Dracula 3, found live).
    const compelled = (attacker?.compulsions ?? [])
      .filter((c) => c.forcesTarget && !c.restrictsOnly)
      .flatMap((c) => [...(c.relations ?? []), ...(c.nearest ? ["civilian"] : [])]);
    if (!item && !shape && (targets > 1 || compelled.includes("ally"))) {
      return {
        anchor: targets > 1 ? { kind: "self" } : { kind: "targetUnit", range },
        shape: targets > 1 ? { kind: "chebyshevRadius", r: range } : { kind: "unit" },
        selection: { relations: [...new Set(["enemy", ...compelled])], chooser: "chosen", count: targets },
      };
    }
    return {
      anchor: { kind: "targetUnit", range },
      shape: shape ?? { kind: "unit" },
      selection: {
        relations: shape ? [...(attacker?.normalAttack?.relations ?? ["enemy"])] : ["enemy"],
        chooser: "all",
        // "Hitting every Unit in it but himself" (#323, 11g; Shisarot's too):
        // `ally` alone would put the attacker in its own area.
        ...(shape ? { includeSelf: false } : { count: 1 }),
      },
    };
  }

  return {
    anchor: { kind: "self" },
    shape: { kind: "unit" },
    selection: { relations: ["self"], includeSelf: true, chooser: "all", count: 1 },
  };
}

/**
 * Does using this ability require the player to choose anything?
 *
 * The failure this answers: Asterios's *Avyssos of Labrys* buffs **himself**,
 * and it opened a targeting session that showed one target -- Asterios -- a
 * damage range, and a button labelled "Attack". Every part of that was wrong,
 * and the session itself was the root: a confirmation dialog for a decision
 * with exactly one possible answer is a click that asks nothing.
 *
 * A choice exists when the anchor is somebody else, when the selection can
 * reach a unit that is not the caster, or when the shape has an orientation to
 * pick. Self-anchored is **not** sufficient on its own: a 5x5 block projected
 * from the caster still has four directions, and which one is the player's.
 *
 * @param {object} item
 * @returns {boolean}
 */
export function needsTargeting(item) {
  const sys = item?.system ?? {};
  const use = classifyAbility(item);

  // An attack always picks something, even a self-targeting one -- it opens a
  // Combat Process against a defender.
  if (use.isAttack) return true;
  if (use.kind === "passive" || use.kind === "dialog") return false;
  // A mode picks nothing, unless it declares what it aims at: Doppelganger's
  // look is a Unit on the board, picked when it is switched on (#253, found
  // live -- the switch relayed an empty placement and was refused).
  if (use.kind === "mode" && !sys.targeting) return false;

  const spec = sys.targeting ?? null;
  if (!spec) {
    // No declaration: `targetSpecFor` gives a non-attack the self/self spec, so
    // there is nothing to choose.
    return false;
  }

  const anchor = spec.anchor?.kind ?? spec.anchor ?? "self";
  if (anchor !== "self") return true;

  // A shape with an ORIENTATION the player picks. A centred one has none:
  // a `chebyshevRadius` around the caster covers the same panels however the
  // question is asked, and Penthesilea's Howl of the War God -- "affects all
  // allied Units within a 2 panel area of Penthesilea" -- opened a targeting
  // session for a decision with exactly one possible answer.
  //
  // `rect` and `square` are listed because they take a direction from a
  // DIRECTIONAL anchor; anchored at `self` they centre, and this branch has
  // already established the anchor is `self`.
  const shape = spec.shape?.kind ?? spec.shape ?? "unit";
  if (["line", "orientedRect", "path"].includes(shape)) return true;

  const selection = spec.selection ?? {};
  const relations = selection.relations ?? ["self"];
  if (relations.every((r) => r === "self")) return false;

  // Reaching somebody else is not by itself a choice. `chooser: all` with no
  // subset means EVERYONE the shape caught; a `count` or an explicit `choose`
  // is what makes it a decision.
  return selection.choose === true || typeof selection.count === "number";
}

/**
 * Does using this count as the Unit's **Attack** for the turn?
 *
 * *"Attack Skills deal damage ... Attack Skills usually count as the Unit's
 * Attack for the Turn unless stated."* Two halves, and the code had neither.
 *
 * "Deal damage" means **directly**: a `damage` phase. A skill whose only effect
 * is a debuff that costs the target Health over time -- poison, burn -- is not
 * an Attack Skill, however much Health it eventually removes. That distinction
 * is the whole difference between a Servant that has attacked this turn and one
 * that has not.
 *
 * "Unless stated" is why content may override with `countsAsAttack`.
 *
 * @param {object} item
 * @returns {boolean}
 */
export function countsAsAttack(item) {
  const sys = item?.system ?? {};
  // A used Noble Phantasm always costs the Attack, damage or not, and content
  // cannot opt out. `classifyAbility` enforced this while every NP opened a
  // Combat Process; since §46.4-CK a non-damaging one does not, so the rule
  // lives here, where the budget reads it.
  const isNPItem = item?.type === "noblePhantasm" || sys.isNP;
  if (isNPItem && sys.isPassive !== true) return true;
  if (typeof sys.countsAsAttack === "boolean") return sys.countsAsAttack;

  // A PASSIVE Noble Phantasm is never used, so it never costs an Attack.
  // Appendix A makes the same distinction for `NP Seal`, which is "not passive
  // NPs unless stated".
  if (sys.isPassive === true) return false;
  if (item?.type === "noblePhantasm" || sys.isNP) return true;
  // Directly. An `applyEffects` phase carrying poison is not an attack.
  return (sys.phases ?? []).some((p) => p.kind === "damage")
    || sys.isAttackSkill === true
    || sys.isSpell === true;
}

/**
 * Which action a used ability bills the Turn's budget, read by the use path
 * (`engine/skill-use.mjs`) and by the bar that offers it.
 *
 * Two readers and one rule: the bar asked the budget only about abilities that
 * open an Attack, so a Noble Phantasm that deals no damage stayed lit after its
 * Unit had attacked, and the press refused it. Live: EMIYA attacked Medea, and
 * Unlimited Blade Works' slot showed no reason (#208).
 *
 * @param {object} item
 * @returns {"np"|"damageSpell"|"normal"|"skill"} a kind `budgetActionFor` maps
 */
export function useBudgetKind(item) {
  if (item?.type === "noblePhantasm" || item?.system?.isNP === true) return "np";
  if (countsAsAttack(item)) return item?.system?.isSpell ? "damageSpell" : "normal";
  return "skill";
}

/**
 * Does using this count as the Unit's **Act** for the turn?
 *
 * Broader than `countsAsAttack`: a self-buff is not an attack and is still the
 * thing the Servant did with its turn.
 *
 * @param {object} item
 * @returns {boolean}
 */
export function countsAsAct(item) {
  const sys = item?.system ?? {};
  if (typeof sys.countsAsAct === "boolean") return sys.countsAsAct;

  const use = classifyAbility(item);
  return use.kind === "attack" || use.kind === "active";
}

/**
 * The same question one scale up.
 *
 * *"Caladbolg II cannot be used on the same Round as Hrunting and vice versa."*
 * Not expressible as a same-Turn exclusion: EMIYA acts up to three times in a
 * Round, so the Turn-scoped version would forbid only the case where he tried
 * to fire both with one action — which he cannot do anyway.
 *
 * @param {object} item
 * @param {string[]} usedThisRound
 * @returns {string|null}
 */
export function blockedThisRound(item, usedThisRound) {
  const exclusive = item?.system?.sameRoundExclusive ?? [];
  if (exclusive.length === 0) return null;

  const used = new Set(usedThisRound ?? []);
  return exclusive.find((id) => used.has(id)) ?? null;
}

/**
 * The later of two Round gates, or `null` when neither is stated.
 *
 * A string is refused rather than coerced: `npGateRound` is an integer field,
 * and `"3◈"` -- which is what a ◈ expression looks like and what
 * `normal-assassin-np.yml` first said -- would become `NaN` and gate nothing.
 *
 * @param {number|null|undefined} a
 * @param {number|null|undefined} b
 * @returns {number|null}
 */
function maxRound(a, b) {
  const rounds = [a, b].filter((r) => Number.isFinite(r));
  return rounds.length > 0 ? Math.max(...rounds) : null;
}

/**
 * The ability as `canUseAbility` wants to see it.
 *
 * **One implementation for both use paths.** `resolveAttack` and `useSkill`
 * each built their own, and they disagreed: the attack one omitted the content
 * id and neither carried `oncePerTurn`, so a gate authored on an ability was
 * read by whichever path happened to run it and dropped by the other. That is
 * the same defect `engine/cooldown.mjs` was written to end.
 *
 * `requirements` is read from `targeting.limits` first because that is where
 * `requiresZon` and `requiresRound` already live — an ability may state them
 * beside the targeting declaration or at the top level, and both ship.
 *
 * @param {object|null} ability an ability Item
 * @returns {object|null}
 */
export function usageSpecFor(ability) {
  if (!ability) return null;
  const sys = ability.system ?? {};

  return {
    id: ability.id,
    // What `sameTurnExclusive`, `abilityOffCooldown` and the turn record all
    // name. An id-only spec cannot answer a gate written against content.
    contentId: sys.contentId ?? null,
    // ...and a lock's `except` names a slug: Doppelganger spares Presence
    // Concealment by its slug (#253 reading 6).
    slug: sys.slug ?? null,
    // Its name, for a refusal that says which ability it holds back: Fafnir's
    // lock read "undefined cannot be used while ... is Active" (#345, live).
    name: ability.name ?? null, // fgt-name-ok: the owner's refusal
    rank: sys.rank ?? null,
    isNP: ability.type === "noblePhantasm" || Boolean(sys.isNP),
    // The availability gate covers `isNP || categorizedAsNP` (Ch. 04,
    // Ch. 17), and this projection carried only the first -- so the gate
    // would have missed EMIYA's Overedge, Bašmu's Dragonfire, Mannanán's
    // Fragarach Counter and the Hanging Gardens, which is exactly the set the
    // ruling put in scope.
    categorizedAsNP: Boolean(sys.categorizedAsNP),
    // The War it exists in (`rules/costs.mjs#availableInThisWar`, #314).
    availableWhen: [...(sys.availableWhen ?? [])],
    // Which Seal stops it (`rules/costs.mjs#useClassesOf`, #206).
    countsForNPSeal: Boolean(sys.countsForNPSeal),
    cooldown: sys.cooldown ?? { remaining: 0, gatedDelay: 0 },
    // Used ON its Cooldown at a price (`rules/costs.mjs`, Arturia's Mana Burst).
    cooldownOverride: sys.cooldownOverride ?? null,
    // A Noble Phantasm that costs its Master nothing (Avalon, #230).
    noMasterCost: Boolean(sys.noMasterCost),
    // A Free Servant's price its sheet states (the Normal ruleset, #241).
    freeServantCost: sys.freeServantCost ?? null,
    // The ability's OWN costs, which may replace the NP cost (`supersedes`):
    // the gate must weigh what the use will charge, not the table's figure
    // (Enki's half of the Master's maximum in place of an EX Rank's 100, #232).
    additionalCosts: [...(sys.additionalCosts ?? [])],
    // ...and one no Round gate holds back (the Master's Avalon, #230).
    ignoresNPGate: Boolean(sys.ignoresNPGate),
    // The bounded field this ability opens, whole, because the gate asks whether
    // it opens one AND counts its cooldown from deactivation: such a field
    // starts no clock at the cast, so only its being open stops a second cast
    // (`rules/costs.mjs`, #148). The action bar hands the gate the Item's own
    // system, which carries it; this is the other path's copy.
    field: sys.field ?? null,
    // "Can only be used once per Turn" — Scáthach's Ár, whose 3◈ cooldown a
    // PRS Token skips entirely, leaving this as the only limit on it.
    oncePerTurn: Boolean(sys.oncePerTurn),
    // "Can only be used once per Round" — Karna's Uncrowned Arms Mastership,
    // whose only limit this is.
    oncePerRound: Boolean(sys.oncePerRound),
    // A Normal Attack made in a method a passive grants (#347): the use gate
    // reads it as the Normal Attack, not as the Skill or NP that grants it.
    normalAttackMethod: Boolean(sys.normalAttackMethod),
    // Both exclusion scales, and the whole-match budget. A gate the attack path
    // could not see was a gate only half the abilities in the game obeyed.
    sameTurnExclusive: [...(sys.sameTurnExclusive ?? [])],
    // Effects that switch it off while carried. Asked by `useSkill` alone, so
    // the bar and every offer lit what the press refused (#244).
    negatedBy: [...(sys.negatedBy ?? [])],
    // Effects that do NOT reach it: Face of the King is *"not affected by Skill
    // Seal"* (#362 reading 9). Read by the Seal gate and the budget.
    unaffectedBy: [...(sys.unaffectedBy ?? [])],
    // Whether its Attack uses Base Attack (MAG) alone, which a MAG seal refuses
    // (Mythos 1, #362 reading 23).
    magOnly: usesMagOnly(sys.damage ?? null),
    // Exempts a use from its category's per-Turn cap. Kiritsugu's Magecraft
    // caps `thaumaturgy` at one a Turn and his Lethal Gunfire Suppression
    // grants a cast that "does not count towards" it -- an exemption
    // `sameTurnExclusive` has nowhere to put, which is most of why the cap is
    // its own element. (`category` itself is already projected below, for the
    // `abilityUsed` handlers; the gate reads the same field.)
    bypassesCategoryLimit: Boolean(sys.bypassesCategoryLimit),
    sameRoundExclusive: [...(sys.sameRoundExclusive ?? [])],
    timesUsed: sys.timesUsed ?? 0,
    maxUses: sys.maxUses ?? null,
    // Spent permanently -- Akhilleus Kosmos when it breaks, Ramesseum Tentyris
    // when the Complex is broken from outside. Read by the use gate, which
    // could not see it before this line.
    expended: Boolean(sys.expended),
    // Taken away by its bearer's form (Gilles's Gigantic Horror, #323 11f).
    goneInForm: ability.parent ? !keptByForm(ability.parent, ability) : false,
    // What `healthRestoredSince` compares "since" against.
    lastUsedTick: sys.lastUsedTick ?? null,
    // What an `abilityUsed` handler filters on.
    category: sys.category ?? null,
    // The Round gate, from either of the two places an ability may state one,
    // composed by `max()`.
    //
    // `npGateRound` has been in the ability schema since it was written and was
    // read by NOBODY -- Ch. 45 names it for Ozymandias's *"can only be
    // used after 7 full Rounds have passed"* and the field went straight into
    // the document and stopped there. `targeting.limits.requiresRound` is the
    // one with a reader (`costs.mjs`), so the two are folded here rather than
    // teaching the gate about a second field.
    //
    // Max, not first-wins: two gates on one ability both have to be past.
    requiresRound: maxRound(sys.targeting?.limits?.requiresRound, sys.npGateRound),
    requirements: sys.targeting?.limits?.requirements ?? sys.requirements ?? [],
    // *"(Active) Used during your Turn."* The use gate reads the window (#160).
    timing: sys.timing ?? null,
    // Presence Concealment clause 7 needs all four: whether the ability is
    // aimed at an enemy, and the three escapes the clause itself names --
    // "unless stated", Attack Skills, and Spells that deal damage.
    targeting: sys.targeting ?? null,
    // ...and every phase's own reach, which clause 7 reads beside the
    // ability's: Affection of the Holy Grail targets himself and inflicts on
    // all Units within 2 from a phase (#243, live).
    phaseTargeting: (sys.phases ?? []).map((p) => p?.targeting).filter(Boolean),
    isAttackSkill: Boolean(sys.isAttackSkill),
    damage: sys.damage ?? null,
    usableWhileConcealed: Boolean(sys.usableWhileConcealed),
    // The three keys the gate reads that this spec did not carry (#155).
    // `isSpell`: Seal spares a Spell, Silence and Skill Seal refuse it
    // (`costs.mjs#useClassesOf`). `categorizedAs`: Blind clause 3,
    // *"'Mystic Eye' Skills cannot be used"*. `creates`: Nemo's Storm Border,
    // *"cannot use Skills ... that creates a Unit/Item/object that has the
    // 'Large' or 'Giant' Attribute"*. Only the action bar passed the raw
    // `item.system`, which has them, so the bar refused what the declaration
    // accepted and the declaration refused what it should not. Copied out of the
    // `SetField`s: the gate calls `.find` and `.length` on them.
    // `test/unit/usage-spec.test.mjs` reads the gate and fails if it names a key
    // this does not write.
    isSpell: Boolean(sys.isSpell),
    categorizedAs: [...(sys.categorizedAs ?? [])],
    creates: [...(sys.creates ?? [])],
    // The platforms this ability raises, from its `summonPlatform` phases. The
    // use gate refuses a second cast while one of them still stands (#142), and
    // this spec carries neither `phases` nor `creates`: a gate that read the
    // phases would pass on the display and miss on the use paths.
    summonsPlatforms: platformsSummonedBy(sys),
    // Counts it makes that the Count module cannot read (#319, Q19): refused at
    // use, out loud, rather than sized at zero. Walked here because this spec
    // carries neither its rules nor its phases.
    unknownCountKinds: unknownCountKindsIn(sys),
  };
}
