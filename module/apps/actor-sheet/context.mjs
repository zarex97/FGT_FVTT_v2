/**
 * @file What each tab of the actor sheet renders.
 * @see docs/35-sheets-and-editor.md
 *
 * The impure half of the sheet: this reaches for documents, the board, the
 * combat and the settings, and hands the results to `present.mjs`, which does
 * the arithmetic and can be tested without any of them.
 *
 * One snapshot per render, shared by every tab. `unitSnapshot` walks the
 * canvas and the effect list, and four tabs each taking their own would do
 * that work four times for one answer.
 */

import * as board from "../../engine/board.mjs";
import { currentBoard, unitSnapshot, unitFrom, currentTick, currentRound, gateContext } from "../../engine/board.mjs";
import { poolsOf, isUnbound } from "../../rules/cs-namespacing.mjs";
import { chebyshev } from "../../domain/geometry.mjs";
import { resourceLabel } from "../../domain/resources.mjs";
import { stanceOf } from "../../rules/stance.mjs";
import { classifyAbility, usageSpecFor } from "../../rules/ability-use.mjs";
import { heldNow, formSheet } from "../../rules/form.mjs";
import { canUseAbility } from "../../rules/costs.mjs";
import { isDelivery } from "../../rules/delivery.mjs";
import { test as testPredicate } from "../../rules/predicate.mjs";
import { rollOptionsFor } from "../../rules/options.mjs";
import { alsoTriggered } from "../../engine/cooldown.mjs";
import { detectRangeOf, publicNameOf } from "../../rules/identity.mjs";
import { nameForViewer, readsTruthOf, shownAbility } from "../../engine/public-ability.mjs";
import { shownName } from "../../engine/public-identity.mjs";
import { abilityArt } from "../hud/present.mjs";
import { hasGranted, GRANTS } from "../../rules/granted.mjs";
import { tierOf } from "../../rules/master-rank.mjs";
import { actedWeight, multiServantRule } from "../../rules/relationships.mjs";
import { EffectRegistry } from "../../rules/registry.mjs";
import {
  resourceBar, parameterTiles, baseAttackTiles, abilityState, abilityCost, abilityNamesOf,
  groupEffects, describeModifier, remainingTurns, portraitCard,
} from "./present.mjs";
import { warRule, currentWar, descriptionFor } from "../../engine/war.mjs";

/**
 * Present one ability to the sheet.
 * @param {object} item
 * @returns {object}
 */
function describe(item) {
  const use = classifyAbility(item);
  return {
    id: item.id,
    name: item.name,
    rank: item.system.rank,
    use,
    // A mode that is on reads as on; `cannotDeactivate` explains a disabled
    // toggle rather than leaving the player clicking a dead control.
    active: Boolean(item.system.active),
    locked: Boolean((item.system.active && item.system.cannotDeactivate) || (!item.system.active && item.system.cannotActivate)),
  };
}


/**
 * The Master-only half of the sheet (Ch. 34).
 *
 * Every figure here is derived. The Command Spell tracker shows `own` and the
 * per-Servant grants apart because Ch. 32 makes them different resources, and
 * the **Unbound** warning falls out of the total being zero rather than being
 * stored -- a stored flag would need updating from spending, granting,
 * inheriting and the Master dying, and the one that got missed would leave a
 * Servant permanently Unbound with a full pool.
 *
 * @param {object} master an `FGTActor`
 * @returns {object}
 */
function masterContext(master) {
  const board = currentBoard();
  const self = board.units.find((u) => u.id === master.id) ?? null;

  return {
    csPools: poolsOf(master.system).map((pool) => ({
      ...pool,
      name: game.actors.get(pool.servantId)?.name ?? pool.servantId,
      // Pips, so "2 of 3" is legible at a glance rather than read as a number.
      // Built here rather than in the template: Foundry registers no `range`
      // helper, and a template that invents one throws at render time.
      pips: "●".repeat(Math.min(pool.total, 9)) + "○".repeat(Math.max(0, 3 - pool.total)),
    })),
    contracted: [...(master.system.servantIds ?? [])].map((id) => describeServant(id, master, board, self)),
    // *"Add this onto the Master's page for easy reference- Hassans: 100/100"*
    // (#226). One line per legion pool this Master holds.
    // By the bodies this Master holds, not by who stores the count: a Caster's
    // Conquest takes the whole hundred, and the count is then hers to read
    // (#226, live).
    legions: [...new Set(game.actors.filter((a) => a.system?.masterId === master.id && a.system?.legionKey)
      .map((a) => a.system.legionKey))]
      .map((key) => Object.values(game.actors.contents ?? [...game.actors])
        .map((holder) => holder.system?.legions?.[key]).find(Boolean))
      .filter((pool) => pool && typeof pool === "object")
      .map((pool) => game.i18n.format("FGT.Legion.Count", {
        label: pool.label, remaining: pool.remaining ?? 0, size: pool.size ?? 0,
      })),
    // "a warning that it is lost on death" -- the Essence is the one thing on
    // this sheet whose loss is permanent.
    // The Master's own Essence Items (#241). `system.essences` was a set nothing
    // ever wrote, so this panel said "No Essence." on every Master.
    essences: [...master.items].filter((i) => i.type === "masterEssence" && !i.system?.grantedBy)
      .map((i) => ({
        name: i.name, rank: i.system?.rank ?? "", description: i.system?.description ?? "",
        uses: (i.system?.effect ?? []).length > 0
          ? game.i18n.format("FGT.Master.EssenceUses", {
            left: Math.max(0, (i.system?.maxUses ?? 1) - (i.system?.timesUsed ?? 0)), max: i.system?.maxUses ?? 1,
          })
          : null,
      })),
    // Ch. 32: at the tax's own figure or less a Master cannot order more than
    // one Servant to Act, and the tax has already been charged by the time
    // anyone looks. `MULTI_SERVANT_COST` rather than a `25` literal -- the same
    // threshold `mayOrderAnotherServant` refuses on, said once.
    taxWarning: (master.system.health?.value ?? 0) <= multiServantRule(board.ruleset).floor,
    // The weighted count the tax itself uses, off the board. This read
    // `master.system.turnState.servantsActed` -- a field no schema declares and
    // nothing writes -- so the badge was permanently 0 and the one warning a
    // Master gets about the Ch. 32 tax never appeared. Weighted rather than
    // counted, because both Dioscuri Acting is one Servant having Acted.
    //
    // Selected by `masterId`, which is how `scheduler.mjs:2097` gathers the
    // Servants it charges. NOT by `servantIds` -- that is the set `contracted`
    // above reads, it is empty on every Master in the live world, and a badge
    // built on it would read 0 for a different reason than before.
    //
    // Named for what it HOLDS. It was `multiServantTax`, which is a Health
    // amount everywhere else in the system, while this is a weighted count of
    // Units -- and no template read it at all, so the value was computed on
    // every render of every Master's sheet and shown to nobody.
    servantsActedWeight: actedWeight(board.units.filter((u) => u.masterId === master.id)),
    // ...and what it will cost, so the sheet can say the number rather than
    // leaving a boolean to imply it. The tax fires above one weighted Unit
    // (`multiServantTax` in `rules/relationships.mjs`), which is the same
    // comparison rendered here rather than a second reading of the rule.
    // By ruleset: Normal's is 20 per additional Servant (#241 reading 15).
    multiServantCost: multiServantRule(board.ruleset).cost,
  };
}

/**
 * The stance panel's two buttons, or `null` for a Unit that has no stance.
 *
 * The label key is derived rather than authored, so a stance written later gets
 * its buttons for free: `FGT.Stance.<state>`.
 *
 * @param {object} snapshot
 * @returns {{states: Array<{id: string, label: string, current: boolean}>}|null}
 */
function stanceContext(snapshot) {
  const current = stanceOf(snapshot);
  if (!current) return null;
  return {
    states: (snapshot.stanceSpec?.states ?? []).map((id) => ({
      id,
      label: `FGT.Stance.${id}`,
      current: id === current,
    })),
  };
}

/**
 * One contracted Servant, as Ch. 34 shows it: distance, ZON, and what being
 * outside costs.
 *
 * @param {string} id
 * @param {object} master
 * @param {object} board
 * @param {object|null} self
 * @returns {object}
 */
function describeServant(id, master, board, self) {
  const actor = game.actors.get(id);
  const unit = board.units.find((u) => u.id === id) ?? null;
  const distance = unit?.panel && self?.panel ? chebyshev(unit.panel, self.panel) : null;

  return {
    id,
    name: actor?.name ?? id,
    distance,
    inZon: unit ? !unit.outsideZon : null,
    // Named rather than implied: a player who sees "outside ZON" and not what it
    // costs has to remember the rule, and remembering it is the mistake.
    penalty: unit?.outsideZon ? game.i18n.localize("FGT.Master.ZonPenalty") : null,
    unbound: isUnbound(master.system, id),
    health: actor?.system?.health ?? null,
  };
}

/**
 * Everything the four tabs and the header render.
 *
 * ONE snapshot per render, threaded through every builder below.
 * `unitSnapshot` walks the canvas for the token, the combat for the tick and
 * every rule element the actor owns; four tabs each taking their own would do
 * that work four times over to reach the same answer.
 *
 * @param {object} actor an `FGTActor`
 * @param {object} sheet the `FGTActorSheet`, for `isEditable`
 * @returns {object}
 */
export function buildContext(actor, sheet) {
  const system = actor.system;
  const snapshot = unitSnapshot(actor);
  const tick = currentTick();
  const round = currentRound();
  const isMaster = actor.type === "master";

  return {
    system,
    fields: system.schema.fields,
    actorType: actor.type,
    isEditable: sheet.isEditable,
    isGM: game.user.isGM,
    snapshot,
    tick,
    round,
    turnsPerRound: warRule("turnsPerRound"),

    // Classified, so the template renders a toggle for a mode, a button for an
    // attack, and plain text for a passive -- rather than one button that opens
    // an enemy targeting session for all three.
    abilities: actor.items.filter((i) => i.type === "ability" && heldNow(actor, i)).map(describe),
    noblePhantasms: actor.items.filter((i) => i.type === "noblePhantasm" && heldNow(actor, i)).map(describe),

    // The roster is a GM-managed list, not free text: a typo'd faction makes
    // two units enemies with nothing on screen to explain why.
    factionChoices: board.choices(),
    hasFactions: Object.keys(board.choices()).length > 0,
    hasFaction: Boolean(system.factionId),

    // Ch. 13's setup rolls, offered on a Master that has not had them yet. A GM
    // may re-roll before the match starts; afterwards the rolls lock. Only a
    // Master or a Caster may contract (Ch. 32), so only they get the button -- a
    // control that always refuses is worse than none.
    //
    // Spread first: `servantClasses` is a SetField, so it arrives as a `Set`,
    // which has `.has` and not `.includes`.
    // The form's Classes while he wears one (`rules/form.mjs#formSheet`):
    // Sieg as Siegfried is a Saber, and a Saber does not contract (#345).
    canContract: isMaster || [...formSheet(actor).servantClasses].includes("caster"),
    // *"Pale Rider cannot perform Normal Attacks."* The action bar has never
    // offered him the slot (`rules/actions.mjs`); the sheet offered the button,
    // previewed a Legal attack and was refused on the press (#180). A control
    // that always refuses is worse than none, as the line above says.
    canNormalAttack: !hasGranted(snapshot, GRANTS.noNormalAttack),
    canRollSetup: isMaster && game.user.isGM,
    setupLocked: Boolean(currentWar()?.started),

    // The snapshot's parameters are the third argument: the tile shows the
    // written Rank and the Rank in force together, and only the projection
    // knows the second one.
    parameters: parameterTiles(system.parameters, system.grantedSteps, snapshot?.parameters),
    overview: overviewContext(actor, snapshot),
    abilityCards: abilitiesContext(actor, snapshot, warRule("turnsPerRound")),
    effects: effectsContext(actor, snapshot, tick),
    details: detailsContext(actor, snapshot),
    header: headerContext(actor, snapshot),
    isMaster,
    ...(isMaster ? masterContext(actor) : {}),
  };
}

/**
 * The always-visible header (Ch. 34).
 *
 * D29.3: *"the header carries every value that gates an action"*. So the three
 * depleting resources, the public identity line, and the three stored states
 * that change what every other rule does — defeated, concealed, modes locked —
 * are here rather than a tab away.
 *
 * @param {object} actor
 * @param {object} snapshot
 * @returns {object}
 */
function headerContext(actor, snapshot) {
  const system = actor.system;
  // The faction's own colour, which the board and the HUD already read from
  // `rules/factions.mjs` -- so the rail down the sheet's edge is the same
  // colour as the token on the canvas rather than a second palette.
  const faction = system.factionId ? board.faction(system.factionId) : null;

  // A GM sees the truth regardless of `identityRevealed` — they are the one
  // who has to run the concealment (Ch. 38) — and so does the Servant's own
  // controller, the same exemption `rules/identity.mjs#publicNameOf` already
  // states (`viewer.isOwner`): the concealment is from OPPONENTS, not from the
  // player running the unit. Only a Servant has an identity to conceal at all.
  const concealed = actor.type === "servant" && !system.identityRevealed
    && !game.user.isGM && !actor.isOwner;

  return {
    factionColor: faction?.color ?? "var(--fgt-gold)",
    // FGO's framed portrait (#364): the face and the name this viewer is
    // entitled to, through the same reader the action bar and the cards use, so
    // a concealed Servant's card says "Assassin" to an opponent. `null` for a
    // platform or a structure, which keep the plain header.
    card: portraitCard({
      type: actor.type,
      img: (concealed && system.defaultImage) ? system.defaultImage : actor.img,
      defaultImage: system.defaultImage ?? null,
      classId: system.classContainer ?? null,
      className: cardClassName(actor),
      // fgt-name-ok: the true name only where `concealed` says this viewer may see it
      name: concealed ? publicNameOf(snapshot, currentBoard(), {}) : actor.name,
    }),
    line: identityLine(actor),
    showTrueName: Boolean(system.trueName) && !concealed,
    trueName: system.trueName ?? "",
    // The standard image content authors for exactly this — a Servant whose
    // identity is not revealed is not its own portrait to anyone but the GM.
    // Falls back to the true portrait when none was authored, rather than
    // showing nothing.
    portraitImg: (concealed && system.defaultImage) ? system.defaultImage : actor.img,
    badges: badgesFor(system, snapshot),
    // `name` rather than `label`: `resourceBar` returns a `label` of its own
    // ("1000 / 1000"), and spreading it over a key of the same name replaced
    // the localization key with the reading -- so every bar was captioned with
    // its own value and none of them said which resource it was.
    bars: ["health", "agility", "luck"].map((key) => ({
      key,
      name: `FGT.Resource.${key}`,
      ...resourceBar(system[key]),
    })),
  };
}

/**
 * The class on the portrait card's foot: the container a Servant is seen as,
 * or what the actor is when it has none (a Master, a civilian, a summon).
 *
 * @param {object} actor
 * @returns {string}
 */
function cardClassName(actor) {
  const system = actor.system;
  if (system.classContainer) return titleCase(system.classContainer);
  // Spread first: `servantClasses` is a SetField, so it arrives as a `Set`.
  const classes = [...(formSheet(actor).servantClasses ?? [])];
  if (classes.length) return classes.map(titleCase).join(" / ");
  return game.i18n.localize(`TYPES.Actor.${actor.type}`);
}

/**
 * The public identity line: what this unit is, not who.
 *
 * A Servant is not "Heracles" to its opponents, it is "Berserker" (Ch. 06), so
 * the container leads. Alignment and Region follow because both are things
 * content predicates match on and neither appeared anywhere on the old sheet.
 *
 * @param {object} actor
 * @returns {string}
 */
function identityLine(actor) {
  const system = actor.system;
  // A form's own, while it lasts (#345 ruling 1): the seat stays, the rest is
  // Siegfried's. The header read Sieg's Europe beside the Details tab's Germany.
  const sheet = formSheet(actor);
  const parts = [];

  if (system.classContainer) parts.push(titleCase(system.classContainer));
  else if (sheet.servantClasses.length) parts.push(sheet.servantClasses.map(titleCase).join(" / "));

  // "Neutral Neutral" is not how anyone writes it. Collapse the pair when both
  // halves agree, which is the one case where repeating the word says nothing.
  const order = sheet.alignment?.order ?? "";
  const morality = sheet.alignment?.morality ?? "";
  const alignment = (order && order === morality ? [order] : [order, morality])
    .filter(Boolean).map(titleCase).join(" ");
  if (alignment) parts.push(alignment);

  const region = sheet.region.map(titleCase).join(", ");
  if (region) parts.push(region);

  return parts.join(" · ");
}

/**
 * States worth interrupting the reader for.
 *
 * Each carries an icon and a word, never a colour alone (D29.7). `defeated`
 * leads: a defeated Unit is still a legal-looking row in every list until
 * something says otherwise.
 *
 * @param {object} system
 * @param {object} snapshot
 * @returns {Array<{label: string, icon: string, tone: string, hint: string}>}
 */
function badgesFor(system, snapshot) {
  const badges = [];

  if (system.defeated) {
    badges.push({
      label: "FGT.Sheet.Defeated", icon: "fa-solid fa-skull", tone: "danger",
      hint: system.defeatCause ? "FGT.Sheet.DefeatedByHint" : "FGT.Sheet.DefeatedHint",
    });
  }
  if (system.concealed || snapshot?.concealed) {
    badges.push({
      label: "FGT.Sheet.Concealed", icon: "fa-solid fa-eye-slash", tone: "info",
      hint: "FGT.Sheet.ConcealedHint",
    });
  }
  // Ch. 32: a Servant whose Master has died "remains in whatever state it was
  // in", so a Berserker with Mad Enhancement on cannot switch it off.
  if (system.modesLocked) {
    badges.push({
      label: "FGT.Sheet.ModesLocked", icon: "fa-solid fa-lock", tone: "warn",
      hint: "FGT.Sheet.ModesLockedHint",
    });
  }
  if (snapshot?.outsideZon) {
    badges.push({
      label: "FGT.Sheet.OutsideZon", icon: "fa-solid fa-circle-dashed", tone: "warn",
      hint: "FGT.Sheet.OutsideZonHint",
    });
  }

  return badges;
}

/**
 * @param {string} text
 * @returns {string}
 */
function titleCase(text) {
  const spaced = String(text).replace(/([a-z])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * The Overview tab: everything that decides what this Unit may do now.
 *
 * Reads the **snapshot** rather than the raw system wherever the two differ,
 * because the snapshot is what every rule reads. A sheet showing the authored
 * MOV beside an engine using the modified one is a sheet that lies quietly.
 *
 * @param {object} actor
 * @param {object} snapshot
 * @returns {object}
 */
function overviewContext(actor, snapshot) {
  const system = actor.system;
  // The board's MOV: a Master beside its Servant has one more (#423).
  const boardNow = currentBoard();
  const mov = unitFrom(boardNow, actor)?.mov ?? snapshot.mov;

  return {
    combat: {
      // The projection's, beside the written one: every other field in this
      // panel already reads the snapshot, and the damage pipeline reads the
      // Rank the Region and the Master's grant moved, not `system.baseAttack`.
      baseAttack: baseAttackTiles(system.baseAttack ?? null, snapshot?.baseAttack ?? null),
      // The PROJECTION's, for the same reason `baseAttack` above shows both:
      // a Unit's Normal Attack is not always the one its sheet was written
      // with. Mannanán's Holder Mode swaps a fixed STR attack for a
      // range-banded one, and this line went on printing "fixed · STR" while
      // the attack she was actually making was STR plus 30% of MAG.
      normalAttack: normalAttackLine(snapshot?.normalAttack ?? system.normalAttack),
      mov,
      rangePanels: snapshot.range,
      maxTargets: snapshot.maxTargets,
      // Ch. 05 `snapshot.detect` is the AUTHORED override and is `null`
      // on almost every unit -- the derivation lives in `detectRangeOf`, which
      // needs the board for a Caster's Home Base check. Reading the raw field
      // printed an empty Detect on every sheet that had not overridden it,
      // which is every sheet but the Golden Hind's.
      detect: {
        value: detectRangeOf(snapshot, boardNow),
        derived: system.detect === null,
      },
      // The authored expression AND what is left of it. Every consumer used to
      // treat `sustainability` itself as a number and compare "2◈" > 5.
      sustainability: system.sustainability
        ? { max: system.sustainability, remaining: system.sustainabilityRemaining ?? snapshot.sustainability }
        : null,
      facing: system.facing,
    },

    // Documented in `rules/snapshot.mjs` as being "here so a sheet can explain
    // the number", and unread by any sheet until now.
    deltas: (snapshot.statDeltas ?? [])
      .filter((d) => !d.target || d.target === "self")
      // A delta of zero explains nothing, and `rules/derived.mjs` skips it for
      // the same reason. Kingprotea's `Huge Scale` contributes six of them
      // whenever she holds no Proliferation stocks, so her sheet opened on
      // "health.max 0 — Huge Scale, range.panels 0 — Huge Scale, mov 0 —
      // Huge Scale" under a statline none of them had touched.
      // `RankShift` records THREE forms and this knew only one. `rankTo` names
      // a destination and `rankGrades` moves whole letter grades; both fell
      // through to `signed(undefined)` and were filtered out or printed as
      // nothing. Kiritsugu's *"Luck is increased from Rank E to Rank EX"* read
      // as `parameters.luc 0 — Affection of the Holy Grail` on his own sheet:
      // the panel that exists to answer "why is my Rank this?" answering
      // "because of a shift of zero".
      // ...and a word set outright (`AlignmentOverride`, #260) has no `value`
      // at all: it read `alignment.order 0` under "Neutral Evil" (found live).
      .filter((d) => d.set || d.rankShift || d.rankTo || d.rankGrades || d.value !== 0)
      .map((d) => ({
        stat: d.stat,
        source: d.source ?? game.i18n.localize("FGT.Sheet.UnknownSource"),
        amount: rankAmount(d),
      })),

    // The stance and its two buttons (Ch. 45). `null` for every Unit but
    // Achilles, which is what the template's `{{#if}}` reads.
    stance: stanceContext(snapshot),

    status: {
      // The SNAPSHOT's, not `system`'s: Ch. 32 derives this state, and the
      // stored field's `"contracted"` default is wrong for a Servant that has
      // no Master. Same convention as every other field here that differs.
      contract: snapshot.contract ?? system.contract ?? null,
      masterName: system.masterId ? (game.actors.get(system.masterId)?.name ?? null) : null,
      zon: snapshot.zon ?? null,
      zonDistance: snapshot.zonDistance ?? null,
      outsideZon: Boolean(snapshot.outsideZon),
      // Named rather than implied: a player who sees "outside ZON" and not what
      // it costs has to remember the rule, and remembering it is the mistake.
      penalty: snapshot.outsideZon ? game.i18n.localize("FGT.Master.ZonPenalty") : null,
      zonExempt: Boolean(system.zonExempt),
      zonPartners: [...(system.zonPartnerIds ?? [])]
        .map((id) => game.actors.get(id)?.name ?? id),
      platform: system.boundToPlatformId
        ? (game.actors.get(system.boundToPlatformId)?.name ?? system.boundToPlatformId)
        : null,
    },

    // A warning that does not block (Ch. 34's amber badge). Shown because the
    // alternative is discovering it after committing an attack.
    // In words: the banner printed the rule's JSON for every compulsion that
    // carried no `text`, which is every one (found pressing #330).
    compulsions: (snapshot.compulsionRules ?? []).map((rule) => ({
      text: rule.text ?? rule.reason ?? game.i18n.format(rule.nearest ? "FGT.Compulsion.Nearest" : "FGT.Compulsion.Bound", {
        source: EffectRegistry.get(rule.source)?.name ?? rule.source ?? "",
      }),
    })),

    budget: budgetRow(snapshot, mov),

    // Ch. 06's per-unit pools -- PRS Tokens, Fragarach Tokens, Construction --
    // which gate abilities and appeared nowhere on the old sheet.
    pools: Object.entries(snapshot.resources ?? {}).map(([key, pool]) => ({
      // The player's name for the pool, not the write path's. `FGT.Pool.<key>`
      // when the corpus has translated it, and the derived form otherwise --
      // the same rule the action bar applies, from the same function.
      key: game.i18n.has(`FGT.Pool.${key}`) ? game.i18n.localize(`FGT.Pool.${key}`) : resourceLabel(key),
      value: pool.value ?? 0,
      max: pool.max ?? null,
      // Pips built here: Foundry registers no `range` helper and a template
      // that invents one throws at render time. Only for a pool small enough
      // for dots to read as a count rather than a wall — HGoB Construction's
      // max of 100 rendered ONE HUNDRED empty circles, since only the FILLED
      // half of the string was ever capped. `pool.value / pool.max` is shown
      // as text regardless (below), so a large pool loses nothing by having
      // no pips at all.
      pips: pool.max && pool.max <= 12
        ? "●".repeat(Math.min(pool.value ?? 0, 12)) + "○".repeat(Math.max(0, pool.max - (pool.value ?? 0)))
        : null,
    })),

    platform: actor.type === "platform" ? platformBlock(system) : null,
    summon: actor.type === "summon" ? summonBlock(system) : null,
  };
}

/**
 * What a Normal Attack is made of.
 *
 * EMIYA's changes component at Range 3, and nothing on the old sheet said so —
 * a player reading "BA(STR) 75" had no way to know that at range his attack
 * draws on MAG instead.
 *
 * @param {object|null} normalAttack
 * @returns {object}
 */
function normalAttackLine(normalAttack) {
  const mode = normalAttack?.mode ?? "fixed";
  const bands = mode === "rangeBanded" ? [...(normalAttack?.bands ?? [])] : [];

  return {
    mode,
    component: normalAttack?.component ?? "str",
    // *"N.Atk Type: STR, Melee"* (#281): what the sheet states, or nothing
    // when it is measured by Range.
    delivery: isDelivery(normalAttack?.delivery) ? normalAttack.delivery : null,
    // A band declares only where it STARTS. EMIYA's single band is `{from: 3}`
    // with no upper bound, so a template printing `{{to}}` rendered "Range
    // 3–undefined" -- the range is read off the NEXT band's start, or is open.
    //
    // `sources` is the other half nobody was showing: his band is not "STR"
    // but STR at full weight plus a fifth of MAG, which is a different number.
    bands: bands.map((band, index) => ({
      from: band.from ?? 0,
      to: bands[index + 1]?.from ? bands[index + 1].from - 1 : null,
      component: band.component ?? "str",
      mix: (band.sources ?? []).map((s) => ({
        component: s.component,
        percent: Math.round((s.factor ?? 0) * 100),
      })),
      ignoresMagicResistance: Boolean(band.ignoresMagicResistance),
      // A band's own delivery: Trung Sisters' *"MAG, Ranged (2+pan)"* (#281).
      delivery: isDelivery(band.delivery) ? band.delivery : null,
    })),
  };
}

/**
 * What this Unit has already spent this Turn.
 *
 * Read from the snapshot, which has already applied the stale-by-tick rule —
 * a state stamped with an earlier tick is spent whatever it says, so a reset
 * hook that failed to fire cannot leave a Servant looking exhausted forever.
 *
 * @param {object} snapshot
 * @returns {object}
 */
function budgetRow(snapshot, mov = snapshot.mov) {
  const turn = snapshot.turnState ?? {};
  return {
    acted: Boolean(turn.acted),
    moved: Boolean(turn.moved),
    attacked: Boolean(turn.attacked),
    usedActiveSkill: Boolean(turn.usedActiveSkill),
    movedPanels: turn.movedPanels ?? 0,
    mov: mov ?? 0,
    moveSegments: turn.moveSegments ?? 0,
    itemTransfers: turn.itemTransfers ?? 0,
  };
}

/**
 * Platform-only Overview blocks (Ch. 27).
 * @param {object} system
 * @returns {object}
 */
function platformBlock(system) {
  return {
    footprint: system.footprint ?? null,
    capacity: system.capacity ?? null,
    level: system.level ?? 0,
    owner: system.ownerId ? (game.actors.get(system.ownerId)?.name ?? system.ownerId) : null,
    upkeep: system.upkeep ?? null,
    // Ch. 27: cross-level protection is decided per platform, not globally, so
    // the four axes are shown rather than summarised into a single word.
    crossLevel: Object.entries(system.crossLevel ?? {}).map(([key, value]) => ({ key, value: String(value) })),
  };
}

/**
 * Summon-only Overview blocks.
 * @param {object} system
 * @returns {object}
 */
function summonBlock(system) {
  return {
    summoner: system.summonerId ? (game.actors.get(system.summonerId)?.name ?? system.summonerId) : null,
    expiresAt: system.expiresAt ?? null,
    countsTowardBudget: Boolean(system.countsTowardBudget),
    // Medea's second clause: "The same Dragon Tooth Warrior can only Move/Attack
    // once per Turn", which is distinct from the budget exemption above.
    actsOncePerTurn: Boolean(system.actsOncePerTurn),
  };
}

/**
 * @param {number|null|undefined} value
 * @returns {string}
 */
function signed(value) {
  const n = value ?? 0;
  return n > 0 ? `+${n}` : String(n);
}

/**
 * The Abilities tab: one card per ability, grouped as the reference sheets are.
 *
 * @param {object} actor
 * @param {object} snapshot
 * @param {number} turnsPerRound
 * @param {object} [boardNow] the board, which a test supplies
 * @returns {object}
 */
export function abilitiesContext(actor, snapshot, turnsPerRound, boardNow = currentBoard()) {
  const master = snapshot.masterId
    ? (boardNow.units.find((u) => u.id === snapshot.masterId) ?? null)
    : null;
  const round = currentRound() ?? 1;
  // The caster as the BOARD projects her, for the same reason the Master above
  // is. A bare `unitSnapshot` carries none of the board's annotations --
  // `platformContentId`, `inHomeBase`, `fields`, `ownedFields`, `terrain` are
  // written only by `snapshotBoard`'s passes -- so `self:onPlatform:<id>`,
  // `self:inHomeBase`, `self:fieldActive:<id>` and `self:terrain:<type>` were never
  // emitted on the sheet, and a requirement that reads one was answered wrongly
  // in BOTH directions: a Spell she may use while riding read "conditions not
  // met", and Xiuhcoatl, which she may not, read usable. §46.4-AX gave the sheet
  // its evaluator and applied the board's unit to the action bar only (#158).
  //
  // Only the gate needs it: the rest of `buildContext` stays on the snapshot.
  // `unitFrom` falls back to a standalone projection for a Unit with no token.
  const unit = unitFrom(boardNow, actor) ?? snapshot;

  const cards = [...actor.items]
    .filter((i) => i.type === "ability" || i.type === "noblePhantasm")
    // A form's own abilities are not on the sheet until it is taken (#345).
    .filter((i) => heldNow(actor, i))
    .map((item) => abilityCard(item, {
      actor, unit, master, round, turnsPerRound, board: boardNow,
    }))
    // An ability that does not exist in this War is not on the sheet: its other
    // version is (Gawain's no-cycle form, #314).
    .filter((c) => !c.hiddenInThisWar);

  // The order every reference sheet prints them in. An ability with no `kind`
  // falls in with the personal skills rather than vanishing -- content that
  // omits the field is common and losing it from the sheet would be silent.
  //
  // Each group is numbered from 1, the "SKILL 1" of FGO's skill rows (#364).
  // Keyed by the GROUP, never the item's own `kind`, so a kind the label has no
  // key for still reads "Skill 3".
  const numbered = (list, slotKind) => list.map((card, i) => ({ ...card, slot: i + 1, slotKind }));
  return {
    classSkills: numbered(cards.filter((c) => c.kind === "classSkill"), "classSkill"),
    skills: numbered(cards.filter((c) => c.kind !== "classSkill" && c.kind !== "noblePhantasm"), "skill"),
    noblePhantasms: numbered(cards.filter((c) => c.kind === "noblePhantasm"), "noblePhantasm"),
    anyAbilities: cards.length > 0,
  };
}

/**
 * One ability, as the tab shows it.
 *
 * The state line comes from `canUseAbility` — the **same call**
 * `engine/attack.mjs` makes before it resolves anything — rather than from a
 * second reading of the cooldown fields. A card that computed its own answer
 * would be a second implementation of Ch. 17, and the copy is the one nobody
 * updates. That is the argument `engine/cooldown.mjs` was written to settle.
 *
 * @param {object} item an ability Item
 * @param {object} ctx
 * @returns {object}
 */
function abilityCard(item, { actor, unit, master, round, turnsPerRound, board }) {
  const use = classifyAbility(item);
  const spec = usageSpecFor(item);
  // `gateContext()` carries Ch. 04's Round gate: without it the sheet would show
  // a Noble Phantasm as usable that the declaration path then refuses, which is
  // worse than showing it locked.
  //
  // `testPredicate` for the same reason, in the opposite direction. A
  // `kind: "predicate"` requirement REFUSES without an evaluator — *"a gate
  // nobody can answer is not an open gate"* (`rules/items.mjs`) — so a display
  // that omits one shows every predicate-gated ability as permanently
  // unusable. Ten abilities across five Servants carry one, the Hanging
  // Gardens among them (Ch. 46 §46.4-AX).
  const verdict = canUseAbility({
    ability: spec, unit, master, round, board, ...gateContext(),
    testPredicate: (p) => testPredicate(p, { options: rollOptionsFor({ attacker: unit }) }),
  });

  const isNP = item.type === "noblePhantasm" || Boolean(item.system.isNP);
  return {
    id: item.id,
    hiddenInThisWar: verdict.reason === "notInThisWar",
    name: item.name,
    // Its own art, or its kind's glyph in place of Foundry's item bag, as on
    // the action bar (#364 ruling 19). `img` is null when the glyph stands in.
    ...abilityArt({ img: item.img, group: use.toggles ? "mode" : (isNP ? "np" : "skill") }),
    // The Cooldown as authored, which is a ◈ expression ("4◈"), not a number:
    // FGO's "Cooldown" under the skill's number. None for a passive.
    cooldownMax: use.kind === "passive" ? null : (item.system.cooldown?.max ?? null),
    rank: item.system.rank ?? null,
    kind: item.type === "noblePhantasm" ? "noblePhantasm" : (item.system.kind ?? "skill"),
    isNP,
    // The sheet's `{R}`, `{M}` or `{S}` at the Attack's head (#281); none when it
    // states nothing and is measured by Range.
    delivery: isDelivery(item.system.damage?.delivery) ? item.system.damage.delivery : null,
    use,
    // WHICH window, for an ability that has no button because its only moment
    // is one. `classifyAbility` has answered `kind: "windowed"` since Asterios
    // needed it, and the card had no branch for it — so *"(Active) Used at the
    // start of a Damage Step"* rendered as "Passive — always in effect", which
    // is wrong in the direction that matters: a player told the skill is
    // already working never goes looking for the prompt, and never learns a
    // Cooldown is being spent when they answer it (Ch. 46 §46.8).
    windows: use.kind === "windowed"
      ? [...(Array.isArray(item.system.timing?.window)
        ? item.system.timing.window
        : [item.system.timing?.window])].filter(Boolean)
      : [],
    active: Boolean(item.system.active),
    // A Mode's tally toward its end, while it is on (#288): "4/7".
    tally: item.system.active && Number(item.system.endsAfter?.count) > 0
      ? { tally: item.system.tally ?? 0, count: Number(item.system.endsAfter.count) } : null,
    // A mode that is on reads as on; `cannotDeactivate` explains a disabled
    // toggle rather than leaving the player clicking a dead control.
    locked: Boolean((item.system.active && item.system.cannotDeactivate) || (!item.system.active && item.system.cannotActivate)),
    // A PASSIVE is never used, so it is never refused and never billed. Kagome
    // Kagome, Rank A and always in effect, read "The Master cannot pay the
    // Health cost ... ✗ cannot be paid" on Pale Rider's sheet (#180): the Rank's
    // Health cost belongs to a use that cannot happen.
    state: use.kind === "passive" ? null : abilityState(verdict, { turnsPerRound, nameOf: abilityNamesOf(actor) }),
    cost: use.kind === "passive" ? null : abilityCost(verdict.cost, master, unit),
    usage: item.system.maxUses !== null && item.system.maxUses !== undefined
      ? { used: item.system.timesUsed ?? 0, max: item.system.maxUses }
      : null,
    // Resolved by the engine's own `alsoTriggered`, not by reading the raw
    // entries. An entry may be a bare content id, a `{ability: id}` pair, or a
    // GROUP -- Scáthach's "Wisdom of Dún Scáith enters Cooldown" means her
    // three Wisdom slots, not the grant that hands them out. A sheet guessing
    // at the shape got an empty name for two of the three forms.
    alsoTriggers: alsoTriggered(item, actor)
      .map((cd) => nameOnActor(actor, cd.abilityId))
      .filter(Boolean),
    sameTurnExclusive: (item.system.sameTurnExclusive ?? []).map((id) => nameOnActor(actor, id)),
    sameRoundExclusive: (item.system.sameRoundExclusive ?? []).map((id) => nameOnActor(actor, id)),
    // Before the click, not after (D29.2). Vasavi Shakti permanently removes
    // Kavacha and Kundala, and there is no undo for it.
    irreversible: (item.system.permanentConsequence ?? []).length > 0,
    // The text the War plays, Classic or Revised (#260 reading 3f).
    description: descriptionFor(item, actor),
  };
}

/**
 * An ability id or content id, as the name it is known by on this actor.
 *
 * @param {object} actor
 * @param {string} id
 * @returns {string}
 */
function nameOnActor(actor, id) {
  if (!id) return "";
  const item = actor.items.get(id)
    ?? [...actor.items].find((i) => i.system?.contentId === id);
  return item?.name ?? id;
}

/**
 * The Effects tab: what is on this Unit, and what it is doing.
 *
 * The grouping and the periodic arithmetic are `present.mjs`'s; this half
 * resolves the things that need a world — the source Unit's name, the source
 * ability's name, and the tick to count expiry from.
 *
 * @param {object} actor
 * @param {object} snapshot
 * @param {number|null} tick
 * @returns {object}
 */
function effectsContext(actor, snapshot, tick) {
  // A lookup FUNCTION rather than the registry itself, which is what lets
  // `groupEffects` stay pure and be tested with a plain object.
  const groups = groupEffects(
    snapshot.effectInstances ?? [],
    (id) => EffectRegistry.get(id),
    snapshot,
    { tick, turnsPerRound: warRule("turnsPerRound") },
  );

  const decorate = (rows) => rows.map((row) => ({
    ...row,
    // Its picture (#364); Foundry's stock icons are no one's art, and the
    // glyph stands in for them, as it does on the action bar.
    art: row.img && !row.img.startsWith("icons/svg/") ? row.img : null,
    remaining: remainingTurns(row.expiry, tick),
    ...sourceOf(row),
  }));

  return {
    buffs: decorate(groups.buffs),
    debuffs: decorate(groups.debuffs),
    statuses: decorate(groups.statuses),
    // Instances the registry has no definition for. Surfaced rather than
    // dropped: an effect that is really on the Unit but absent from the
    // registry is exactly the case a GM needs to see, and "it loads and does
    // nothing" is this project's recurring failure shape.
    unknown: decorate(groups.unknown),
    any: [groups.buffs, groups.debuffs, groups.statuses, groups.unknown]
      .some((g) => g.length > 0),

    immunities: [...(snapshot.immunities ?? [])].map((i) => (typeof i === "string" ? i : i.effectId ?? JSON.stringify(i))),
    auras: [...(snapshot.auras ?? [])],
    // The "why is my attack +50%" table. A predicate rendered straight into a
    // template arrives as [object Object], which answers nothing.
    modifiers: (snapshot.modifiers ?? []).map(describeModifier),
  };
}

/**
 * Who put this effect here, by name.
 *
 * An id on screen is a thing the reader has to go and look up. An
 * unresolvable source says so rather than printing sixteen hex characters.
 *
 * @param {object} row
 * @returns {{sourceName: string|null, sourceAbility: string|null}}
 */
function sourceOf(row) {
  const source = row.sourceUnitId ? game.actors.get(row.sourceUnitId) : null;
  const ability = source && row.sourceAbilityId
    ? (source.items.get(row.sourceAbilityId)
      ?? [...source.items].find((i) => i.system?.contentId === row.sourceAbilityId))
    : null;

  return {
    // Read by whoever opened this sheet: the source's truth is its owner's (#387).
    sourceName: source ? nameForViewer(source, shownName(source, currentBoard())) : (row.sourceUnitId ? game.i18n.localize("FGT.Sheet.UnknownSource") : null),
    sourceAbility: ability ? (readsTruthOf(source) ? ability.name : shownAbility(ability)) : null,
  };
}

/**
 * The Details tab: identity, prose, and the reference half.
 *
 * `SetField`s arrive as `Set`s and are spread to arrays here. A template
 * calling `.length` or `{{#each}}` on a `Set` gets nothing and reports
 * nothing, which is the same silent-drop shape as an unread rule element.
 *
 * @param {object} actor
 * @param {object} snapshot
 * @returns {object}
 */
function detailsContext(actor, snapshot) {
  const system = actor.system;

  return {
    // Who he is while a form lasts, as the board reads it (#345 ruling 1).
    servantClasses: formSheet(actor).servantClasses,
    region: formSheet(actor).region,
    attributes: [...(system.attributes ?? [])],

    // A Master's rank, which had no control anywhere -- the only way to set it
    // was to hand-edit the document. The tier is shown beside the letter,
    // because a GM choosing "C" should not have to look up what it costs them.
    isMaster: actor.type === "master",
    // Built with `selected` per entry rather than compared in the template:
    // this project registers no `eq` helper, and a template that invents one
    // throws at render time.
    rankChoices: ["", "A", "B", "C", "D"].map((value) => ({
      value,
      label: value || game.i18n.localize("FGT.MasterRank.blank"),
      selected: (system.rank ?? "") === value,
    })),
    masterTierLabel: `FGT.MasterRank.${tierOf(system)}`,

    // The GM's own control always shows what is actually stored, blank or
    // not, unlike the header's `portraitImg` — which is what a concealed
    // viewer sees, and falls back to the true portrait rather than nothing.
    defaultImageSrc: system.defaultImage || "icons/svg/mystery-man.svg",

    // Secret Poison banked against its inflicter, which lands when her
    // Presence Concealment ends (#199 reading 10). The GM's alone: the victim's
    // owner reading "Undisclosed damage 160" on their own sheet would be the
    // very reveal the sheet withholds. Named by the inflicter, for the GM.
    hiddenDamage: game.user?.isGM
      ? Object.entries(system.hiddenDamage ?? {})
        .map(([cause, amount]) => ({ cause: game.actors?.get(cause)?.name ?? cause, amount }))
      : [],

    // History, not present state: EMIYA's Rho Aias and Battle Continuation both
    // ask whether Health has been above a fraction of its maximum SINCE a use,
    // and no snapshot of the present can answer that.
    watermarks: Object.entries(system.healthWatermarks ?? {})
      .map(([fraction, tick]) => ({ fraction, tick })),

    turnState: rows(snapshot.turnState),
    roundState: rows(snapshot.roundState),

    // Everything that is not an ability: equipment, Command Spells, Essences.
    otherItems: [...actor.items]
      .filter((i) => i.type !== "ability" && i.type !== "noblePhantasm")
      .map((i) => ({
        id: i.id,
        name: i.name,
        type: i.type,
        equipped: Boolean(i.system?.equipped),
        quantity: i.system?.quantity ?? null,
        transferable: Boolean(i.system?.transferable),
      })),
  };
}

/**
 * A flat state object as label/value rows a template can walk.
 *
 * @param {object|null} state
 * @returns {Array<{key: string, value: string}>}
 */
function rows(state) {
  return Object.entries(state ?? {})
    .filter(([, value]) => typeof value !== "object" || Array.isArray(value))
    .map(([key, value]) => ({
      key,
      value: Array.isArray(value) ? (value.join(", ") || "—") : String(value),
    }));
}


/**
 * How a stat delta reads on the sheet's derivation list.
 *
 * `RankShift` has three authored forms and they say different things: `to:`
 * names a destination outright, `grades:` moves whole letter grades, `steps:`
 * walks the dense +/- ladder. A reader that knew only the last printed the
 * other two as `0`.
 *
 * @param {object} d a statDelta
 * @returns {string}
 */
export function rankAmount(d) {
  if (typeof d.set === "string") return `→ ${d.set}`;
  if (d.rankTo) return `→ ${d.rankTo}`;
  if (d.rankGrades) {
    const n = d.rankGrades;
    return `${n > 0 ? "+" : ""}${n} grade${Math.abs(n) === 1 ? "" : "s"}`;
  }
  if (d.rankShift) return `${d.rankShift > 0 ? "+" : ""}${d.rankShift} rank`;
  return signed(d.value);
}

