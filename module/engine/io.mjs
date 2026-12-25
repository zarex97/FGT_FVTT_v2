/**
 * @file The concrete write adapter — the `io` the applier calls.
 * @see docs/02-architecture.md, docs/38-authority.md
 *
 * Layer 3. This is the only file that writes **unit state** -- Health, effects,
 * cooldowns, records, contracts, items: everything the intent vocabulary names.
 * Everything above it emits intents; everything below it is pure.
 *
 * It is NOT the only file that calls `document.update()`, and the header said
 * so for most of this file's life. `tools/check-writes.mjs` counts them: 192
 * sites across 41 files. The other three quarters are writes the intent
 * vocabulary was never meant to carry -- chat card flags, the lifecycle of
 * Scene-embedded documents, the Combat document, migrations, and a person
 * editing a document through its own sheet -- plus eleven files of genuine debt
 * that the checker marks as such. See docs/02-architecture.md.
 *
 * Keeping it behind an interface is not ceremony: `applyIntents` takes `io` by
 * injection, which is what lets the applier's routing and batching be tested
 * against a recording fake with no world at all. Note what that does NOT buy:
 * the fake stands in for this file, so nothing in the suite executes it.
 */

import { FGTSocket } from "../net/socket.mjs";
import { registerDefeat } from "../rules/environment.mjs";
import { interiorOf } from "../rules/platforms.mjs";
import { onMasterDefeated } from "../rules/relationships.mjs";
import { isHighRank } from "../rules/master-rank.mjs";
import { conquestContract } from "../rules/contract.mjs";
import { record } from "./game-log.mjs";
import { spendPlan, availableFor } from "../rules/cs-namespacing.mjs";
import { snapshotUnit, turnWrite, roundWrite } from "../rules/snapshot.mjs";
// The shared document→projection door and the two clock readers behind it.
// `board.mjs` imports only from `rules/`, so this is acyclic.
import { turnRecordOf, roundRecordOf, currentTick, currentRound, currentMoment, unitActor } from "./board.mjs";
import { isGated, gateTurnFor } from "../rules/np-gate.mjs";
import { clampToMax, watermarkKey } from "../domain/health.mjs";
import { parseTick, resolveTicks } from "../domain/tick.mjs";
import { warRule, currentWar, revisionRules, warOfUnit } from "./war.mjs";

/**
 * Build a write adapter bound to the current world.
 * @returns {object}
 */
/**
 * The watermark stamps this Health value earns, as an update patch.
 *
 * *"EMIYA's Health must have been restored back to above half its maximum value
 * at least once since the last usage of Rho Aias."* That is a question about
 * history, and a snapshot of the present cannot answer it -- so the moment
 * Health crosses a threshold somebody asks about is recorded when it happens.
 *
 * Only the fractions this actor's own abilities ask about are stamped, which
 * keeps it a one- or two-key object rather than a log. Battle Continuation
 * carries the identical clause and has never had it enforced.
 *
 * @param {object} actor
 * @param {number} value the Health it is about to have
 * @returns {object} an update patch, empty when nothing crossed
 */
/**
 * The Round-gate numbers, read where Layer 3 may read them.
 *
 * `rules/np-gate.mjs` is Layer 2 and may not touch `game`, so the settings are
 * fetched here and handed down as plain values.
 *
 * @returns {{round: number, assassinRound: number}}
 */
function gateSettings() {
  return {
    round: warRule("npGateRound"),
    assassinRound: warRule("npGateRoundAssassin"),
  };
}

/**
 * The Master this actor is contracted to, as a snapshot, or `null`.
 *
 * Only the essence shift needs it, and no Master carries an essence yet -- but
 * reading it now is what makes that seam real rather than notional.
 *
 * @param {object} actor
 * @returns {object|null}
 */
function masterSnapshotOf(actor) {
  const id = actor?.system?.masterId ?? null;
  const master = id ? unitActor(id) : null;
  return master ? snapshotUnit(master) : null;
}

/**
 * A rebuilt record as the `system.x.y` paths an `actor.update()` takes.
 *
 * The three record writers each wrote this loop out; `recordUse` writes both
 * scales at once and would have written it twice.
 *
 * @param {string} prefix `"system.turnState"` or `"system.roundState"`
 * @param {object} record every field of the rebuilt record
 * @returns {object} update paths
 */
function flatten(prefix, record) {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [`${prefix}.${key}`, value]));
}

function watermarks(actor, value) {
  const max = actor.system?.health?.max ?? 0;
  if (max <= 0) return {};

  const tick = currentWar()?.system?.globalTurn ?? 0;
  // Keyed by `watermarkKey` -- `"50"`, not `0.5`, whose dot Foundry expands
  // into `{0: {5: tick}}` (#184). The whole object is written, so a stale
  // key from before the fix is carried rather than mangled further.
  const marks = { ...(actor.system?.healthWatermarks ?? {}) };
  let changed = false;
  for (const fraction of watchedFractions(actor)) {
    // "Restored back to ABOVE half" -- Battle Continuation and Rho Aias say it
    // in the same words, and exactly half is not above it (#184).
    if (value <= max * fraction) continue;
    marks[watermarkKey(fraction)] = tick;
    changed = true;
  }
  return changed ? { "system.healthWatermarks": marks } : {};
}


/**
 * Which Health fractions any ability on this actor asks about.
 * @param {object} actor
 * @returns {number[]}
 */
function watchedFractions(actor) {
  /** @type {Set<number>} */
  const out = new Set();
  for (const item of actor.items ?? []) for (const f of restoredFractionsOf(item)) out.add(f);
  return [...out];
}

/**
 * The Health fractions one ability's "restored back to above X since the last
 * activation" clause asks about.
 *
 * @param {object} item
 * @returns {number[]}
 */
function restoredFractionsOf(item) {
  /** @type {Set<number>} */
  const out = new Set();
  {
    for (const req of item?.system?.requirements ?? []) {
      if (req?.kind === "healthRestoredSince") out.add(req.fraction ?? 0.5);
    }
    // Battle Continuation states it on the revival rather than as a
    // requirement: "the Unit's Health must have been restored back to above
    // half its maximum value at least once since the last activation".
    //
    // It is authored as `requiresHealthRestoredSince` on the `RevivalSource`
    // (`class-skills/battle-continuation.yml`), which is the key
    // `rules/revival.mjs` gates on. This read only `revive.healthRestoredSince`,
    // a key no content writes, so the half-Health crossing was never recorded
    // and the gate refused every revive after the first: Battle Continuation
    // worked once a match (#184).
    for (const el of item?.system?.passiveRules ?? []) {
      if (el?.revive?.healthRestoredSince) out.add(el.revive.healthRestoredSince);
      if (el?.key === "RevivalSource" && el.requiresHealthRestoredSince) out.add(el.requiresHealthRestoredSince);
    }
  }
  return [...out];
}

/**
 * A destination held inside the pocket dimension the token stands in, if any.
 *
 * Clamped axis by axis, so a straight push stops on the edge panel in its own
 * line -- *"it stops at the edge"* (#191 reading 3, ruled 2026-10-10).
 *
 * @param {object} token a TokenDocument
 * @param {{i: number, j: number}} destination
 * @returns {{i: number, j: number}}
 */
function clampToDimension(token, destination) {
  const level = token?.level ?? null;
  if (!level) return destination;
  const platform = game.actors?.find((a) => a.type === "platform" && a.system?.dimension
    && a.system?.levelId === level && a.system?.submergedFrom);
  if (!platform) return destination;
  const { centre, halfW, halfH } = interiorOf(platform.system.dimension, platform.system.submergedFrom);
  const clamp = (v, c, h) => Math.min(c + h, Math.max(c - h, v));
  return { ...destination, i: clamp(destination.i, centre.i, halfH), j: clamp(destination.j, centre.j, halfW) };
}

/**
 * Put a token somewhere, as a **displacement** rather than as a walk.
 *
 * Every forced move this system performs — knockback, Gather, a platform
 * carrying its passengers, scatter-on-destruction, boarding, assigning a Scene
 * Level — is a displacement: the Unit did not walk there, and Ch. 05's legality
 * rules do not apply to it. `fgtForced` says exactly that, but it is **our**
 * option and Foundry has never heard of it: it makes `movement-hooks.mjs` skip
 * *our* legality check and does nothing about Foundry's own.
 *
 * And Foundry's own is decisive. `TokenDocument##inferMovementWaypoints` marks
 * a waypoint `action: "displace"` only when the operation carries `teleport`,
 * `isUndo` or `isPaste`; otherwise the action is the token's ordinary movement
 * action — a **walk**. `##preUpdateMovement` then hands that walk to
 * `Token#constrainMovementPath`, and when the walk is impossible it takes the
 * branch commented *"Movement was constrained and impossible entirely"* and
 * **deletes every movement field from the update**. No error, no notification,
 * no rejected promise: `preMoveToken` and `moveToken` both fire and the
 * document simply does not change.
 *
 * Found live: a Servant could be assigned *down* to the ground level and not
 * back *up* to her mount's, so Quetzalcoatl could never board the
 * Quetzalcoatlus — and the same silence applies to every displacement above.
 *
 * `TokenDocument#move` is the API that takes an explicit action, and it
 * **returns whether the movement completed**, which is the whole point: a
 * displacement that does not happen now says so.
 *
 * **`animate: false` is load-bearing, and it is the second half of the same
 * trap.** Foundry holds the document at the movement's ORIGIN until the
 * animation finishes, and an animation nobody is watching — an engine-driven
 * move on a backgrounded tab, a headless check, a batch of scattered
 * passengers — never finishes. Measured twice: the token's `_source` moved and
 * the board did not, and later a `move()` that reported `completed: true` while
 * every read still showed the old panel. Anything written here that submits a
 * position without it will look intermittently broken and be very hard to
 * explain, because the failure depends on whether anyone was looking.
 *
 * So the two options do different jobs and both are required: `action:
 * "displace"` decides whether Foundry ACCEPTS the move, `animate: false`
 * decides whether it COMMITS it.
 *
 * @param {object} token the `TokenDocument`
 * @param {object} position any of `{x, y, elevation, level, width, height}`
 * @returns {Promise<boolean>} whether the token actually arrived
 */
export async function displaceToken(token, position) {
  if (!token) return false;
  const completed = await token.move(
    { ...position, action: "displace", snapped: false, explicit: false, checkpoint: true },
    // `api` is the method for an engine-driven move; no ruler and no rotation,
    // because a displacement is not something a player is aiming.
    { method: "api", autoRotate: false, showRuler: false, animate: false, fgtForced: true },
  );
  if (completed === false) {
    console.warn(`FGT | Displacement of ${token.name} to`, position, "did not complete.");
  }
  return completed !== false;
}

export function worldIO() {
  return {
    /**
     * Health is a `{value, max}` pair, clamped at both ends. Damage and
     * healing both arrive here as a signed delta so the clamp is written once.
     * @param {string} unitId
     * @param {number} delta negative for damage
     */
    async adjustHealth(unitId, delta) {
      const actor = resolve(unitId);
      if (!actor) return;
      const health = actor.system.health;
      // `null` max means the unit has no health resource at all — Pale Rider
      // and the Kagome Spirits. Writing to it would create one.
      if (health?.max === null || health?.value === null) return;
      const next = Math.clamp(health.value + delta, 0, health.max);
      await actor.update({
        "system.health.value": next,
        ...watermarks(actor, next),
      });
    },

    /**
     * Run the defeat chain for a Unit that damage from outside an attack has
     * left at 0 Health.
     *
     * Only the attack path ever resolved a defeat, so a Poison tick, a fall
     * off a Platform or Mad Enhancement's drain left a Unit standing at 0 --
     * measured on the Semiramis audit, Heracles at 0/1500, not defeated
     * (Ch. 46 §46.4-CE). Revivals are offered exactly as an attack's are:
     * the same `resolveDefeatOf`, with nobody as the killer.
     *
     * @param {string} unitId
     */
    /**
     * Record a defeated Unit's posthumous strikes (`engine/schedule.mjs`, #326).
     * @param {string} unitId @param {string|null} killerId
     */
    async noteTeachingDefeat(unitId) {
      if (!game.user?.isGM) return;
      const { cancelTeachingOf } = await import("./teaching.mjs");
      await cancelTeachingOf(unitId);
    },

    /**
     * Remove what this Unit inflicted that ends with it, from every holder.
     *
     * Curse (Bolg): *"when Cu Chulainn is defeated, Curse (Bolg) is removed
     * from all affected Units"* (#339 rulings 14, 23, 37). At the defeat write,
     * past the revival chain, so a defeat a revival answers removes nothing.
     * Every holder: a defeated one whose body has left the board too, which a
     * board walk missed (found live, Medusa). An actor's id is unique, so the
     * source id alone finds this Unit's effects; an unlinked token's actor is
     * asked as well. Unremovable is no bar: the rule removes it, not a dispel.
     *
     * @param {string} unitId the Unit that stayed down
     */
    async endEffectsWithInflicter(unitId) {
      if (!game.user?.isGM) return;
      const { EffectRegistry } = await import("../rules/registry.mjs");
      // A Set of documents: a linked token's actor is its world actor, and is asked once.
      const holders = new Set();
      for (const actor of game.actors ?? []) holders.add(actor);
      for (const scene of game.scenes ?? []) {
        for (const token of scene.tokens ?? []) if (!token.actorLink && token.actor) holders.add(token.actor);
      }
      // ...and every token the canvas holds, whose actor is the one the board reads.
      for (const token of globalThis.canvas?.tokens?.placeables ?? []) if (token.actor) holders.add(token.actor);
      /** @type {Array<{unitId: string, defId: string}>} */
      const removed = [];
      for (const actor of holders) {
        const ending = actor.effects.filter((e) => e.system?.sourceUnitId === unitId
          && EffectRegistry.get(e.system?.defId)?.endsWithInflicter);
        if (ending.length === 0) continue;
        removed.push(...ending.map((e) => ({ unitId: actor.id, defId: e.system.defId })));
        await actor.deleteEmbeddedDocuments("ActiveEffect", ending.map((e) => e.id));
      }
      if (removed.length > 0) await this.log([{ kind: "effectsEndWithInflicter", unitId, removed }]);
    },

    async notePosthumous(unitId, killerId) {
      if (!game.user?.isGM) return;
      const { schedulePosthumous } = await import("./schedule.mjs");
      await schedulePosthumous(unitId, killerId);
    },

    async destroyPlatformsOf(unitId) {
      if (!game.user?.isGM) return;
      const { currentBoard } = await import("./board.mjs");
      const { platformsDestroyedBy } = await import("../rules/platforms.mjs");
      const ids = platformsDestroyedBy(unitId, currentBoard());
      if (ids.length === 0) return;
      const { destroyPlatform } = await import("./platforms.mjs");
      // The platform itself fell, or it went with its owner: said as which (a
      // CPA at 0 Health read "Its owner was defeated", #351, live).
      for (const id of ids) await destroyPlatform({ platformId: id, reason: id === unitId ? "destroyed" : "ownerDefeat" });
    },

    /**
     * Bank a Secret Poison tick against the Unit that inflicted it.
     *
     * Keyed by INFLICTER, because the reveal is hers: *"only revealed after
     * Presence Concealment is deactivated"* -- every Secret Poison she
     * inflicted, at once (#199 reading 14). Health is not touched here; the
     * sum lands at the reveal (`engine/concealment.mjs#discloseSecretPoison`).
     *
     * @param {string} unitId the victim
     * @param {string|null} inflicterId
     * @param {number} amount signed: a Pois Heal tick banks as a negative
     */
    async bankSecret(unitId, inflicterId, amount) {
      const actor = resolve(unitId);
      if (!actor || !amount) return;
      const key = inflicterId ?? "unknown";
      const held = actor.system?.hiddenDamage?.[key] ?? 0;
      await actor.update({ [`system.hiddenDamage.${key}`]: held + amount });
    },

    async defeatIfLethal(unitId) {
      if (!game.user?.isGM) return;
      const actor = resolve(unitId);
      if (!actor || actor.system?.defeated) return;
      const health = actor.system?.health;
      if (health?.max === null || health?.value === null || (health?.value ?? 1) > 0) return;
      const { currentBoard } = await import("./board.mjs");
      const unit = currentBoard().units.find((u) => u.id === unitId);
      if (!unit) return;
      const { defeatFromDamage } = await import("./attack.mjs");
      const intents = await defeatFromDamage(unit);
      if (intents.length === 0) return;
      const { applyIntents } = await import("./applier.mjs");
      await applyIntents(intents, { io: this, canWrite: () => true, isGM: true, source: "defeat:lethal" });
    },

    /**
     * @param {string} unitId
     * @param {string} stat dot path under `system`
     * @param {number} delta
     * @param {boolean} clamp
     */
    async adjustStat(unitId, stat, delta, clamp = true, alsoCurrent = false) {
      const actor = luckPoolOf(resolve(unitId), stat);
      if (!actor) return;
      const path = `system.${stat}`;

      // A CEILING that drags its current value down with it.
      //
      // > *"For every Nameless Forest Counter on a Unit, reduce its Max Health
      // > by 25 … and Max Luck by 1."*
      //
      // A Unit at full Health whose maximum drops must not end up above its own
      // ceiling -- and a WOUNDED one must not be healed on the way. So the
      // current value is clamped to the new maximum rather than moved by the
      // same delta: 1000/1000 becomes 975/975, and 400/1000 becomes 400/975.
      //
      // One `update` with both paths, so a failure cannot strand a current
      // value above its own max.
      if (alsoCurrent && path.endsWith(".max")) {
        const root = path.replace(/\.max$/, "");
        const pool = foundry.utils.getProperty(actor, root) ?? { value: 0, max: 0 };
        const next = clampToMax(pool, delta);
        await actor.update({ [`${root}.max`]: next.max, [`${root}.value`]: next.value });
        return;
      }

      const current = foundry.utils.getProperty(actor, path) ?? 0;
      // A path that names a POOL, not its value, is refused out loud: `luck`
      // added 4 to `{value, max}` and wrote nothing a player could see (#243).
      if (typeof current !== "number") throw new Error(`FGT | adjustStat: "${path}" is not a number on ${actor.name}`);
      const max = foundry.utils.getProperty(actor, `${path.replace(/\.value$/, "")}.max`);
      const next = clamp && typeof max === "number"
        ? Math.clamp(current + delta, 0, max)
        : current + delta;
      // Health moves through here too -- Mad Enhancement's Master drain and
      // every `StatDelta` on `health.value` -- so the watermark has to be
      // stamped in both writers or a Servant healed by a Skill would look like
      // one that never recovered.
      const marks = stat === "health.value" ? watermarks(actor, next) : {};
      await actor.update({ [path]: next, ...marks });
    },

    /**
     * Adjust a resource, honouring a ceiling the pool declares for itself.
     *
     * Ch. 06's pools carry their own `max` beside their `value`, and it is
     * load-bearing rather than cosmetic: *"the maximum number of PRS Tokens
     * Scáthach can have is 2"*, and her Primordial Rune grants **two** at a
     * time. Without the clamp a second use puts her at four and every
     * subsequent Rune Spell is free.
     *
     * The ceiling is read from the sibling `max` rather than passed in, so a
     * caller cannot get it wrong and no caller has to know it exists.
     *
     * `current` is read BEFORE defaulting it to `0`, and a `null` current
     * refuses the write outright rather than treating the resource as if it
     * started at zero — `null` means "does not apply" throughout this schema
     * (`health: null` is the undamageable convention this mirrors), not "zero
     * and counting". Reading `?? 0` first defeated that check every time: it
     * coerced the very `null` the guard existed to catch, so a resource that
     * had never been written moved anyway, from a phantom zero rather than
     * from nothing. Sustainability's remaining-turns clock is `null` until its
     * first write by design (Ch. 06) — its very first per-Turn decrement
     * read that phantom zero and wrote `max(0, 0 - 1) = 0`, so a freshly Free
     * Servant's clock collapsed to zero after one Turn regardless of how many
     * it actually had left.
     *
     * `absolute` bypasses `current` entirely for a caller that has already
     * resolved the number the field should hold (see `I.setResource`) — the
     * one legitimate way to write past a `null` baseline, because it does not
     * depend on what was there before.
     *
     * @param {string} unitId
     * @param {string} key a path under `system`, e.g. `resources.prs.value`
     * @param {number} delta
     * @param {boolean} [absolute] write `delta` itself rather than adding it
     */
    async adjustResource(unitId, key, delta, absolute = false) {
      const actor = resolve(unitId);
      if (!actor) return;
      const path = `system.${key}`;
      const current = foundry.utils.getProperty(actor, path);
      if (current === null && !absolute) return;

      const max = key.endsWith(".value")
        ? foundry.utils.getProperty(actor, `system.${key.slice(0, -".value".length)}.max`)
        : null;
      const raw = Math.max(0, absolute ? delta : (current ?? 0) + delta);
      await actor.update({ [path]: typeof max === "number" ? Math.min(max, raw) : raw });
    },

    /**
     * One `createEmbeddedDocuments` call for the whole group, which is the
     * difference between a Noble Phantasm resolving in one frame and in twenty.
     * @param {string} unitId
     * @param {object[]} effects
     */
    async createEffects(unitId, effects) {
      const actor = resolve(unitId);
      if (!actor || effects.length === 0) return;
      const data = effects.map((e) => ({
        // The name its granting sheet gives this instance (Hoodie, #362), then
        // its definition's.
        name: e.params?.name ?? e.name ?? e.defId,
        type: "fgtEffect",
        img: e.img ?? "icons/svg/aura.svg",
        origin: e.sourceUnitId ? `Actor.${e.sourceUnitId}` : undefined,
        system: {
          defId: e.defId, magnitude: e.magnitude ?? 0,
          npMagnitude: e.npMagnitude ?? null,
          stage: e.stage ?? 0,
          uses: e.uses ?? 0, expiry: e.expiry ?? null,
          appliedTick: e.appliedTick ?? null,
          // The polarity it landed with, and its decay so far (#315).
          polarity: e.polarity ?? null, // fgt-polarity-ok: writes the polarity the landing decided
          decayCount: e.decayCount ?? 0,
          sourceUnitId: e.sourceUnitId ?? null, sourceAbilityId: e.sourceAbilityId ?? null,
          // The field this instance dies with. Declared, projected, applied --
          // and this writer is the one place it could still have been dropped,
          // which is exactly how `visibility` and `attributionHidden` were lost
          // for three versions.
          sourceFieldId: e.sourceFieldId ?? null,
          // The terrain it dies with, beside the field it dies with (#147).
          sourceTerrain: e.sourceTerrain ?? null,
          // The event it ends on (`until <event>`), beside the clock it does not have.
          endsOn: e.endsOn ?? null,
          unremovable: Boolean(e.unremovable),
          // Ch. 15 / Appendix A §A.18. Both have been on the instance schema
          // since `0.2.0` and this writer dropped both, so an effect could be
          // constructed hidden and would always be created public -- the same
          // shape as every other defect in this file's history: a field the
          // schema declares and the writer does not mention.
          visibility: e.visibility ?? "public",
          attributionHidden: Boolean(e.attributionHidden),
          // What its definition reads off it: a granted PC's Rank (#249).
          params: e.params ?? null,
        },
      }));
      await actor.createEmbeddedDocuments("ActiveEffect", data);
    },

    /**
     * @param {string} unitId
     * @param {string[]} effectIds may be document ids or definition ids
     */
    /**
     * Move a staged effect's stage without removing or re-creating it.
     *
     * Van Gogh's `Gogh` buff eats a stage per attack: the instance stays, its
     * expiry stays, and only the number changes. Re-applying instead would
     * restart the clock, and removing would take the whole ladder.
     *
     * @param {string} unitId
     * @param {string} defId
     * @param {number} stage
     */
    async setStage(unitId, defId, stage) {
      const actor = resolve(unitId);
      if (!actor) return;
      const effect = actor.effects.find((e) => e.system?.defId === defId);
      if (!effect) return;
      await effect.update({ "system.stage": Math.max(0, stage) });
    },

    async deleteEffects(unitId, effectIds) {
      const actor = resolve(unitId);
      if (!actor) return;
      const ids = new Set(effectIds);
      const targets = actor.effects
        .filter((e) => ids.has(e.id) || ids.has(e.system?.defId))
        .map((e) => e.id);
      if (targets.length === 0) return;
      await actor.deleteEmbeddedDocuments("ActiveEffect", targets);
    },

    /**
     * Spend one charge of a count-limited effect, removing it at zero.
     *
     * Removal at zero rather than at one is the boundary that matters: an
     * effect with `uses: 1` fires once and is gone, which is what "1 times"
     * means. Leaving it at zero would keep a spent Trofa on the sheet and,
     * worse, keep `checkPlan` finding its `AutoSucceed`.
     *
     * @param {string} unitId
     * @param {string} defId
     * @param {number} [count]
     */
    /**
     * Switch a mode on or off, stamping the toggle clock when it goes on.
     *
     * Matched on slug first and id second, the same way every other
     * cross-ability reference in the system resolves: a display name can be
     * renamed and a slug cannot.
     *
     * @param {string} unitId
     * @param {string} abilityId
     * @param {boolean} active
     */
    async setMode(unitId, abilityId, active, endedBy = null) {
      const actor = resolve(unitId);
      if (!actor) return;

      const item = actor.items.find(
        (i) => i.system?.slug === abilityId || i.system?.contentId === abilityId || i.id === abilityId,
      );
      if (!item || Boolean(item.system?.active) === active) return;

      // *"Cannot be deactivated."* `rules/modes.mjs` has refused a player's own
      // click on this flag since it was written, and every FORCED path came
      // through here and ignored it -- so Mad Enhancement's own clause 1
      // ("when its Master's Health is [the drain] or less, ME is forcibly
      // deactivated") switched off the one Servant whose sheet says it never
      // does, and nothing brought it back: `reconcileForcedModes` only re-arms
      // a mode held on by a compulsion or a `ForceMode` rule, and Heracles is
      // held on by neither.
      //
      // The asymmetry is the one `content/authored-fields.mjs` already draws:
      // `cannotDeactivate` says NEVER and `toggleLock` says HOW LONG YOU WAIT,
      // so a forcible deactivation still beats the lockout and does not beat
      // this. A Command Spell is unaffected -- it is bought precisely to defeat
      // the refusal and spends itself through `suspendSkill` below.
      //
      // Found on a live board: his Master hit the floor at 20, the mode went
      // off for good, and Bravery -- an ability his sheet says he can never
      // use -- became pressable.
      if (!active && item.system?.cannotDeactivate) return;

      // Both directions, for the reason `#onToggleMode` gives: *"and vice
      // versa"* is a second wait after a deactivation, and a clock that only
      // ever starts on an activation cannot measure it. A forcible switch beats
      // the lockout — that is `cannotDeactivate`'s asymmetry above — but it
      // still restarts it, because the wait is a property of the mode rather
      // than of whose hand moved it.
      // How it ended, for `onModeEnded`: a forced switch says so. The patch is
      // the owner's press's too (`rules/modes.mjs#modeSwitchPatch`).
      const { modeSwitchPatch } = await import("../rules/modes.mjs");
      await item.update(modeSwitchPatch(active, {
        tick: currentWar()?.system?.globalTurn ?? 0, endedBy: endedBy ?? "forced",
      }));
    },

    /**
     * Switch a mode off and bar it from coming back until a tick.
     *
     * TWO writes and not one. A suspension that only stamped `suspendedUntil`
     * would leave a forced mode running for the span it was bought to stop;
     * one that only cleared `active` would be switched straight back on by
     * `reconcileForcedModes` on the very next invalidation. Raikou's clause
     * needs both halves or it does nothing at all.
     *
     * Matched on slug / contentId / id, the same three spellings `setMode`
     * accepts, because a Command Spell names the ability from a dialog and a
     * rule element names it from a content file.
     *
     * @param {string} unitId @param {string} abilityId @param {number} untilTick
     */
    async suspendSkill(unitId, abilityId, untilTick) {
      const actor = resolve(unitId);
      if (!actor) return;

      const item = actor.items.find(
        (i) => i.system?.slug === abilityId || i.system?.contentId === abilityId || i.id === abilityId,
      );
      if (!item) return;

      await item.update({ "system.active": false, "system.suspendedUntil": untilTick });
    },

    /**
     * Push a held effect's expiry out by `turns`.
     *
     * Durations are stored as ABSOLUTE expiry ticks (Ch. 04), so extending is an
     * addition to that number -- which is also why an effect with no expiry
     * (permanent, or count-limited) is left alone: there is nothing to move,
     * and stamping one would give it a duration it never had.
     *
     * @param {string} unitId @param {string} defId @param {number} turns
     */
    async extendEffect(unitId, defId, turns, startAt = null) {
      const actor = resolve(unitId);
      if (!actor) return;

      // An instance by its own id first: two instances of one definition pause
      // apart (`pausedWhile`, #305). A definition id names the first, as before.
      const effect = actor.effects.get?.(defId) ?? actor.effects.find((e) => e.system?.defId === defId);
      const expiry = effect?.system?.expiry ?? startAt;
      if (!effect || expiry === null || expiry === undefined) return;

      await effect.update({ "system.expiry": expiry + turns });
    },

    /**
     * Move a barrier's own Health pool, clamped to what it was built with.
     * @param {string} unitId the barrier's owner
     * @param {string} abilityId
     * @param {number} delta
     */
    async adjustShield(unitId, abilityId, delta) {
      const actor = resolve(unitId);
      const item = actor?.items?.get(abilityId);
      if (!item?.system?.shield) return;

      const max = item.system.shield.health ?? 0;
      const next = Math.clamp((item.system.shieldHealth ?? max) + delta, 0, max);
      await item.update({ "system.shieldHealth": next });
    },

    /**
     * An Attack Skill's count of uses that did not Crit (Yata Strike, #353).
     * @param {string} unitId @param {string} abilityId @param {number} value
     */
    async setCritMisses(unitId, abilityId, value) {
      const item = resolve(unitId)?.items?.get(abilityId);
      if (!item) return;
      await item.update({ "system.critMisses": Math.max(0, Math.trunc(value)) });
    },

    /**
     * Add one attack identity to an ability's ledger.
     * @param {string} unitId @param {string} abilityId @param {string} identity
     */
    async recordAttack(unitId, abilityId, identity) {
      const item = resolve(unitId)?.items?.get(abilityId);
      if (!item) return;

      const held = new Set(item.system?.recordedAttacks ?? []);
      if (held.has(identity)) return;
      held.add(identity);
      // A `SetField` wants an ARRAY on the way in. Handing it a Set writes an
      // empty collection, which is the shape defect that has cost this project
      // more than any other.
      await item.update({ "system.recordedAttacks": [...held] });
    },

    /**
     * Take a Unit off the board until a stated tick.
     *
     * The Kagome Spirits are the only thing in the game that leaves and comes
     * back: *"that Kagome Spirit disappears for 1◈ Turns ... then after that
     * period it reappears on a random panel within Doomsday Come."*
     *
     * The token is HIDDEN rather than deleted, so it keeps its id, its
     * Agility, its assignment and everything else it was summoned with — a
     * delete-and-resummon would be a different Spirit wearing the same name.
     * The return tick is recorded on the field, which is where the panel it
     * comes back to lives.
     *
     * @param {string} unitId
     * @param {number} untilTick
     * @param {string|null} fieldId
     */
    /**
     * Keep what a handler owes at a later boundary on the match (#103).
     * @param {object} entry a `deferred` log entry
     */
    async defer(entry) {
      const combat = currentWar();
      if (!combat) return;
      await combat.setFlag("fgt", "deferred", [...(combat.getFlag("fgt", "deferred") ?? []), entry]);
    },

    /**
     * What a Unit's fall for good does to what it holds: everyone out of its Bug
     * Space, its Stolen Skills back (#385 readings 28, 38), and its killer's choice
     * of an Obtained Skill (reading 15), which is not waited on.
     * @param {string} unitId
     * @param {string|null} killerId
     */
    async noteFinalDefeat(unitId, killerId, fallen = null, fallenBoard = null) {
      const actor = resolve(unitId);
      // A platform's actor is deleted when it falls (`destroyPlatformsOf`), and
      // GKM's *"Construction is reduced to 0"* still runs, off the Unit as it
      // stood (#394, live: the early return dropped it).
      if (!actor) {
        if (fallen) await fireFinalDefeat({ id: unitId }, killerId, fallen, fallenBoard);
        return;
      }
      const { onHolderDefeated, forceOut } = await import("./bug-space.mjs");
      await onHolderDefeated(actor);
      // A Unit that fell inside comes out as a body, where its holder stands.
      if (actor.system?.heldIn) await forceOut(resolve(actor.system.heldIn) ?? actor, [actor]);
      const { discardAllStolen, offerObtainedSkill } = await import("./stolen-skills.mjs");
      await discardAllStolen(actor);
      if (killerId) void offerObtainedSkill(killerId, unitId);
      await tallyFelledSummon(actor, killerId);
      await fireFinalDefeat(actor, killerId, fallen, fallenBoard);
    },

    async banish(unitId, untilTick, fieldId) {
      const actor = resolve(unitId);
      const token = resolveToken(unitId);
      if (token) await token.update({ hidden: true });
      if (!fieldId) return;

      const { behaviorFor } = await import("./fields.mjs");
      const behavior = behaviorFor(fieldId);
      if (behavior) await behavior.update({ [`system.state.banished.${actor?.id ?? unitId}`]: untilTick });
    },

    async consumeUse(unitId, defId, count = 1) {
      const actor = resolve(unitId);
      if (!actor) return;

      const effect = actor.effects.find((e) => e.system?.defId === defId || e.id === defId);
      if (!effect) return;

      const left = (effect.system?.uses ?? 0) - count;
      if (left > 0) await effect.update({ "system.uses": left });
      else await actor.deleteEmbeddedDocuments("ActiveEffect", [effect.id]);
    },

    /**
     * @param {string} unitId
     * @param {string} abilityId
     * @param {number} ticks
     * @param {"set"|"reduce"|"increase"} mode
     */
    async setCooldown(unitId, abilityId, ticks, mode) {
      const actor = resolve(unitId);
      const item = actor?.items?.get(abilityId);
      if (!item) return;
      const current = item.system.cooldown?.remaining ?? 0;
      // `increase` is the only direction the system could not express, and it is
      // the whole of Serenity's Shapeshift: *"increase its NP Cooldown by 1◈
      // Turns"* -- a debuff that costs an enemy tempo without touching its
      // Health. `set` would have overwritten a longer clock with a shorter one,
      // which turns the debuff into a favour.
      const next = mode === "set"
        ? ticks
        : (mode === "increase" ? current + ticks : Math.max(0, current - ticks));

      // Ch. 04's cooldown interaction: an increase taken BEFORE the Noble
      // Phantasm gate opens pushes the availability turn out by that much, on
      // top of the gate. Recorded here because this is the only place in the
      // system where a cooldown increase is applied, and read by
      // `rules/np-gate.mjs#npAvailableTurn`.
      //
      // Additive rather than `max()` (Ch. 04's prose against its own pseudocode):
      // under `max()` an NP Lock spent while the target's NP was gated anyway
      // costs its caster a Skill and buys nothing, which is the outcome the
      // clause exists to prevent.
      const update = { "system.cooldown.remaining": next };
      if (mode === "increase" && ticks > 0 && isGated(item.system)) {
        const gateTurn = gateTurnFor(snapshotUnit(actor), masterSnapshotOf(actor), {
          gates: gateSettings(),
          turnsPerRound: warRule("turnsPerRound"),
        });
        if ((currentWar()?.system?.globalTurn ?? 0) < gateTurn) {
          update["system.cooldown.gatedDelay"] = (item.system.cooldown?.gatedDelay ?? 0) + ticks;
        }
      }
      await item.update(update);
    },

    /**
     * @param {string} unitId
     * @param {Array<{i: number, j: number}>} path
     */
    async move(unitId, path) {
      const token = resolveToken(unitId);
      let destination = path.at(-1);
      if (!token || !destination) return;
      // Inside a pocket dimension a push stops at the 5x5's edge (#191 reading
      // 3): it is the only floor in there. Every forced move reaches here, and
      // a walk was already held by `canStopOn`.
      destination = clampToDimension(token, destination);
      // A move intent's path carries GRID OFFSETS -- `{i, j}` -- and a token's
      // `x`/`y` are PIXELS. Writing `j` and `i` straight through put a carried
      // passenger at pixel (8, 3) instead of panel (3, 8): every platform
      // passenger and every Gather target landed in the scene's top-left
      // corner. `engine/movement-hooks.mjs` converts the same way.
      const point = canvas.grid.getTopLeftPoint(destination);
      await displaceToken(token, { x: point.x, y: point.y });
    },

    /**
     * @param {string} unitId
     * @param {string} stance one of the Unit's `stanceSpec.states`
     */
    async setStance(unitId, stance) {
      const actor = resolve(unitId);
      if (!actor) return;
      await actor.update({ "system.stance": stance });
    },

    /**
     * @param {string} unitId
     * @param {string} facing
     */
    async setFacing(unitId, facing) {
      const actor = resolve(unitId);
      if (!actor) return;
      await actor.update({ "system.facing": facing });
    },

    /**
     * @param {string} unitId a Master
     * @param {number} count
     */
    /**
     * Spend one use of a Master Essence (#241): its `timesUsed` against
     * `maxUses`, on the Master's own Essence.
     *
     * @param {string} unitId a Master
     * @param {string} itemId the Essence Item
     */
    /**
     * Spend an ability for the rest of the game (#347). Written once and never
     * cleared, as `expendsPermanently` writes it.
     *
     * @param {string} unitId
     * @param {string} abilityId
     */
    async expend(unitId, abilityId) {
      const item = resolve(unitId)?.items.get(abilityId);
      if (!item || item.system?.expended) return;
      await item.update({ "system.expended": true });
    },

    async spendEssence(unitId, itemId) {
      const item = resolve(unitId)?.items.get(itemId);
      if (!item) return;
      await item.update({ "system.timesUsed": (item.system?.timesUsed ?? 0) + 1 });
    },

    async spendCommandSpells(unitId, count, _command, servantId = null) {
      const actor = resolve(unitId);
      if (!actor) return;
      // A legion's body spends the hundred's pool (#226 reading 17).
      servantId = (servantId && resolve(servantId)?.system?.legionKey) || servantId;

      // Ch. 32: draw from the per-Servant pool first. They are the restricted
      // ones, so keeping the flexible pool back is strictly better for the
      // player -- and spending own spells while a namespaced pool sits full is
      // a loss nobody would notice until the pool expired with the contract.
      const plan = spendPlan(actor.system, servantId, count);
      if (!plan.ok) return;

      const update = { "system.commandSpells": Math.max(0, (actor.system.commandSpells ?? 0) - plan.fromOwn) };
      if (plan.fromPerServant > 0 && servantId) {
        const pools = { ...(actor.system.commandSpellsPerServant ?? {}) };
        pools[servantId] = Math.max(0, (pools[servantId] ?? 0) - plan.fromPerServant);
        update["system.commandSpellsPerServant"] = pools;
      }
      await actor.update(update);

      // Kill Humans: *"if said Servant ever becomes an Unbound Servant, the
      // Servant will abandon the Master and become a Free Servant"* (#241
      // reading 16). Unbound is derived from the pools (`isUnbound`), and a
      // spend is the one write that empties them, so it is asked here, after.
      for (const servant of game.actors.filter((a) => a.system?.masterId === unitId)) {
        const marked = servant.effects.some((e) => e.system?.defId === "killHumans" && e.system?.sourceUnitId === unitId);
        if (!marked || availableFor(actor.system, servant.id) > 0) continue;
        await this.setContract(servant.id, "free", null);
        const { shownName } = await import("./public-identity.mjs");
        const { currentBoard } = await import("./board.mjs");
        const escape = foundry.utils.escapeHTML;
        await ChatMessage.create({
          content: `<div class="fgt-card"><p>${game.i18n.format("FGT.Contract.Abandoned", {
            servant: escape(shownName(servant, currentBoard())),
          })}</p></div>`,
        });
      }
    },

    /**
     * Record what a unit has done this turn.
     *
     * The budget reads this back, so it has to be written before anything
     * consults it — hence its rank alongside the other stat writes rather than
     * after the damage it accompanies.
     *
     * @param {string} unitId
     * @param {object} patch a partial `turnState`
     */
    /**
     * Record one use of an ability, at all three scales.
     *
     * The turn and round records are stale-by-stamp, so this rewrites them
     * from scratch when the stamp has moved rather than trusting a boundary
     * hook to have cleared them -- the same rule `turnStateAt` applies on read.
     *
     * @param {string} unitId
     * @param {string} abilityId
     * @param {string|null} contentId
     * @param {number} [count] charges spent against `maxUses`; >1 only for a
     *   cascading revival, whose Turn and Round records stay a single entry
     */
    async recordUse(unitId, abilityId, contentId = null, count = 1, categoryExempt = false) {
      const actor = resolve(unitId);
      if (!actor) return;

      const item = actor.items.get(abilityId)
        ?? actor.items.find((i) => i.system?.contentId === (contentId ?? abilityId));
      // Content ids, because that is what an exclusion list and a
      // `abilityOffCooldown` requirement name.
      const name = item?.system?.contentId || contentId || item?.id || abilityId;

      // `currentTick()`/`currentRound()`, not the globals spelled out here.
      // This read `game.combat` -- the tracker being VIEWED rather than the
      // match being played -- and it is the only site of that confusion that
      // WRITES: the tick it read was stamped onto the record, so with a second
      // Combat open a recorded use was filed against a foreign clock and then
      // read as stale for ever after. `turnRecordOf`'s own docstring named this
      // function as the third hand-roller and "the surviving half of #32";
      // this is that half.
      const tick = currentTick();
      const round = currentRound();

      // Through `turnWrite`/`roundWrite` rather than the comparison this
      // function used to hand-roll. It compared the stamps itself and then
      // wrote the new stamp plus `abilitiesUsed` alone, which re-stamped the
      // record and made every OTHER field of a stale one current again -- #32,
      // at both scales, surviving the commit that closed it because that fix
      // landed in `markTurn`. Rebuilding the whole record also makes the order
      // of this write against `markTurn`'s stop mattering: both read the
      // document fresh, and `skill-use.mjs` emits them in one batch.
      //
      // ...and through the shared projectors rather than a fourth spelling of
      // the same two lines, which is what they were extracted for.
      const turn = turnRecordOf(actor);
      const byRound = roundRecordOf(actor);
      const stamped = {
        ...flatten("system.turnState", turnWrite(actor.system?.turnState, tick, {
          abilitiesUsed: [...new Set([...turn.abilitiesUsed, name])],
          // A use the category cap does not count (#243 reading 9).
          ...(categoryExempt ? { categoryExempt: [...new Set([...(turn.categoryExempt ?? []), name])] } : {}),
        })),
        ...flatten("system.roundState", roundWrite(actor.system?.roundState, round, {
          abilitiesUsed: [...new Set([...byRound.abilitiesUsed, name])],
        })),
      };
      await actor.update(stamped);

      // The whole-match counter lives on the Item, because that is what
      // `maxUses` is declared on and what a copy of the ability would not
      // share.
      if (item) {
        await item.update({
          // `+ count`, not `+ 1`. A cascading revival spends several charges in
          // one resolution -- God Hand's *"and so on"* -- and `resolveRevival`
          // has always returned how many. Recording one per resolution gave
          // Heracles eleven RESOLUTIONS rather than the eleven times his sheet
          // allows; measured live, a hit that logged `charges: 3` moved the
          // sheet from "used 0 of 11" to "used 1 of 11".
          "system.timesUsed": (item.system?.timesUsed ?? 0) + Math.max(1, count ?? 1),
          // What `healthRestoredSince` compares "since" against.
          "system.lastUsedTick": tick,
          // *"After that, Akhilleus Kosmos is broken; all its effects are lost
          // and cannot be used for the rest of the game."* Spent rather than
          // cooled down, so it is written once, here, beside the other
          // whole-match bookkeeping -- and never cleared.
          ...(item.system?.expendsPermanently ? { "system.expended": true } : {}),
        });
        // "...restored back to above half its maximum value at least once
        // SINCE the last activation." A crossing is stamped by its tick, and so
        // is the activation, so a Unit above half that fell and was revived in
        // the same Turn read as restored since: Battle Continuation revived
        // Heracles twice at tick 11 with no restore between (#256, live). The
        // activation wipes the mark instead; only a crossing after it counts.
        const fractions = restoredFractionsOf(item);
        if (fractions.length > 0) {
          await actor.update(Object.fromEntries(fractions.map((f) => [`system.healthWatermarks.-=${watermarkKey(f)}`, null])));
        }
      }
    },

    async markTurn(unitId, patch) {
      const actor = resolve(unitId);
      if (!actor) return;
      // Stamped here rather than by each caller, so no writer can forget it and
      // leave a turn state that never expires -- and rebuilt through
      // `turnWrite`, which blanks the rest of the record when it belongs to an
      // earlier Turn. Writing only the tick and the patch left every other
      // stale field looking current (#32).
      const now = currentWar()?.system?.globalTurn ?? 0;
      await actor.update(flatten("system.turnState", turnWrite(actor.system?.turnState, now, patch)));
    },

    /**
     * Patch a unit's `roundState`. Beside `markTurn`, stamped with the Round
     * rather than the tick -- see `engine/intents.mjs#markRoundState`.
     *
     * Through `roundWrite` for the reason `markTurn` goes through `turnWrite`:
     * this wrote `{round: now, ...patch}`, so stamping the Round revived every
     * field of a stale record that the patch did not name. Its one caller sets
     * `combatInBaseThisRound`, which left `abilitiesUsed` two Rounds old
     * looking current, and Ch. 32's Caladbolg II/Hrunting exclusion refused a
     * shot that had never been taken this Round.
     *
     * @param {string} unitId
     * @param {object} patch
     */
    async markRoundState(unitId, patch) {
      const actor = resolve(unitId);
      if (!actor) return;
      const now = currentWar()?.round ?? null;
      await actor.update(flatten("system.roundState", roundWrite(actor.system?.roundState, now, patch)));
    },

    /**
     * Defeat is a status marker plus a log entry, never a deletion. Revival
     * effects, Battle Continuation and the Grail counter all need the unit to
     * still exist.
     * @param {string} unitId
     * @param {string} cause
     */
    /**
     * Take a summon off the board because its stay has run out.
     *
     * > *"When the Jabberwock is summoned, it disappears after 3◈ Turns."*
     * > *"When the Jabberwock is summoned again after disappearing, its Stats
     * > will be the same as when it disappeared."*
     * > *"Cooldown: 5◈ Turns after the Jabberwock disappears."*
     *
     * Three sentences, one moment, and two of them had nothing to hang on
     * before this: `expiresAt` was written by nobody and read by nobody, so no
     * summon had ever disappeared on a schedule.
     *
     * NOT a defeat. It does not run the revival chain, does not fire
     * `unitDefeated`, and does not count toward the Grail — *"it disappears"*
     * is the sheet's own word, and a monster that times out has not been
     * killed by anyone.
     *
     * @param {string} unitId
     * @param {string} reason
     */
    /**
     * Remove a defeated Unit's tokens from the scene, keeping its actor.
     * @param {string} unitId
     */
    async clearBody(unitId) {
      const scene = canvas?.scene ?? game.scenes?.active ?? null;
      const ids = (scene?.tokens?.contents ?? []).filter((t) => t.actorId === unitId).map((t) => t.id);
      if (ids.length > 0) await scene.deleteEmbeddedDocuments("Token", ids);
    },

    async dismissSummon(unitId, reason) {
      const summon = resolve(unitId);
      if (!summon) return;

      const owner = summon.system?.summonerId ? resolve(summon.system.summonerId) : null;
      const contentId = summon.system?.contentId ?? null;

      // A summon gone with its summoner leaves no record: its kind is conjured
      // fresh next time, and a remembered 12 Health would follow a new Warrior.
      // Nor does one that SPLIT into new ones: it is not coming back (#260).
      if (owner && contentId && reason !== "summonerDefeated" && reason !== "split") await rememberDeparture(summon, owner, { killed: false });

      // Recorded before the document goes, because afterwards there is nothing
      // to name. `reason` distinguishes a timed departure from the field-close
      // and platform-teardown routes that also remove summons.
      // Under the closed vocabulary's `scheduler` kind: `summonDismissed` is no
      // kind of Ch. 37's, and every dismissal threw an unhandled RangeError
      // here since summons first left on a schedule (found by #323).
      await record({ kind: "scheduler", event: "summonDismissed", actorIds: [unitId], unitId, name: summon.name, reason })
        .catch((err) => console.error("FGT | The dismissal could not be logged:", err));
      // By scene query, and once. `getActiveTokens` handed back a token whose
      // document was already gone when two Warriors were dismissed in one
      // defeat, and the throw aborted the defeat itself (#193).
      // One at a time and only while still there: a board invalidation run by
      // the first deletion may already have taken the next.
      for (const scene of game.scenes ?? []) {
        for (const id of scene.tokens.filter((t) => t.actorId === summon.id).map((t) => t.id)) {
          if (scene.tokens.get(id)) await scene.deleteEmbeddedDocuments("Token", [id]).catch(() => {});
        }
      }
      // The WORLD actor: `resolve` may hand back a token's synthetic actor,
      // whose delete leaves the world one behind (#193).
      await game.actors.get(summon.id)?.delete().catch((err) => console.warn("FGT | Summon not deleted:", err));
    },

    /**
     * Move a summon's departure tick.
     *
     * > *"…extends its period of existing on the board for 3◈ **more** Turns."*
     *
     * Refuses a unit with no clock, the same refusal `DurationDelta` makes in
     * the rules layer — both ends, because a summon that is handed an expiry it
     * never had becomes mortal.
     *
     * @param {string} unitId
     * @param {number} delta turns, signed
     */
    /**
     * Switch named rules off on a Unit, permanently.
     *
     * > *"…is **permanently removed** from the Jabberwock."*
     *
     * A set union rather than an append, so the same clause suppressed twice
     * does not accumulate.
     *
     * @param {string} unitId
     * @param {string[]} scopes rule-element slugs
     */
    async suppressRules(unitId, scopes) {
      const actor = resolve(unitId);
      if (!actor || scopes.length === 0) return;
      const held = new Set(actor.system?.suppressedScopes ?? []);
      const before = held.size;
      for (const s of scopes) held.add(s);
      if (held.size === before) return;
      await actor.update({ "system.suppressedScopes": [...held] });
    },

    async extendSummonStay(unitId, delta) {
      const actor = resolve(unitId);
      const current = actor?.system?.expiresAt;
      if (!actor || typeof current !== "number" || delta === 0) return;
      await actor.update({ "system.expiresAt": current + delta });
    },

    /**
     * Return a Unit to a state it held earlier in the match.
     *
     * > *"…the Stats, Parameters, Buffs, Debuffs, Cooldowns, and other existing
     * > effects of all Units within a 3 panel area of Nursery are returned to
     * > what they were 3◈ Turns ago."*
     *
     * ONE `actor.update` for the document's own fields, so a failure cannot
     * leave a Unit half in the past. Effects are documents of their own and
     * have to be deleted and re-created, which is the one place this is not
     * atomic -- recorded here rather than hidden, because a rewind interrupted
     * between the two leaves a Unit with its old stats and its new buffs.
     *
     * POSITION IS NOT HERE, and neither is facing, turn budget or contract. Q45
     * settled that *"Units are not teleported back"*, and the buffer does not
     * store them -- so there is nothing to filter and nothing to get wrong.
     *
     * @param {string} unitId
     * @param {object} state a `UnitStateSnapshot`
     * @param {boolean} clearsDefeat
     */
    async rewind(unitId, state, clearsDefeat) {
      const actor = resolve(unitId);
      if (!actor || !state) return;

      /** @type {Record<string, unknown>} */
      // The sheet's letters only. A record made before #247 held projected
      // Ranks, cloned to {} by the flag, and an update carrying them was
      // dropped whole: Arturia kept her 900 Health through the Glass Game.
      const letters = Object.values(state.parameters ?? {});
      const lettersOk = letters.length > 0 && letters.every((v) => typeof v === "string");
      const update = {
        "system.health": state.stats?.health,
        "system.agility": state.stats?.agility,
        "system.luck": state.stats?.luck,
        ...(lettersOk ? { "system.parameters": state.parameters } : {}),
        "system.grantedSteps": state.grantedSteps,
        "system.baseAttackPenalty": state.baseAttackPenalty,
      };
      // The tokens the sheet carves out are ABSENT from `state.resources`, so
      // whatever the Unit holds of them now is what it keeps. Merged rather
      // than replaced for exactly that reason: a wholesale write would blank a
      // pool the rewind was told not to touch.
      if (state.resources) {
        for (const [key, pool] of Object.entries(state.resources)) {
          update[`system.resources.${key}`] = pool;
        }
      }
      // *"…though not a defeat."*
      if (clearsDefeat) update["system.defeated"] = false;

      await actor.update(update);

      for (const [abilityId, cooldown] of Object.entries(state.cooldowns ?? {})) {
        const item = actor.items?.get(abilityId);
        if (item) await item.update({ "system.cooldown.remaining": cooldown.remaining ?? 0 });
      }
      for (const [abilityId, mode] of Object.entries(state.modes ?? {})) {
        const item = actor.items?.get(abilityId);
        if (item) await item.update({ "system.active": Boolean(mode.active) });
      }

      // Effects are replaced wholesale: the snapshot IS the answer to "what was
      // on this Unit", and reconciling instance by instance would need identity
      // the buffer does not carry.
      const held = [...(actor.effects ?? [])].map((e) => e.id);
      if (held.length > 0) await actor.deleteEmbeddedDocuments("ActiveEffect", held);
      if ((state.effects ?? []).length > 0) {
        await actor.createEmbeddedDocuments("ActiveEffect", state.effects.map((e) => ({
          name: e.defId, type: "fgtEffect", img: "icons/svg/aura.svg", system: { ...e },
        })));
      }
    },

    /**
     * Spend The Queen's Glass Game's once-per-game rewind.
     * @param {string} unitId
     */
    async setCamouflage(unitId, view) {
      const actor = resolve(unitId);
      if (!actor || !view?.parameters) return;
      await actor.update({ "system.falseInformation": view, "system.concealedIdentity": view.className ?? "" });
    },

    async markGlassGameSpent(unitId) {
      const actor = resolve(unitId);
      if (!actor) return;
      await actor.update({ "system.glassGameSpent": true });
    },

    async defeat(unitId, cause, killerId = null) {
      // A ghost a tick brings to 0 is revealed, then defeated for real (#249
      // reading 26): the table is told it lived, then that it fell.
      {
        const { revealFeignedDefeat } = await import("./feigned-defeat.mjs");
        await revealFeignedDefeat(unitId, { relocate: false });
      }
      // Counted and freed ONCE. A Unit can be defeated by two writers at once --
      // a twin's binding is emitted by the damage path and carried here too --
      // and the second write counted it towards the Grail again (#209 review).
      const already = Boolean(resolve(unitId)?.system?.defeated);
      // One body of a legion while others remain is not the Servant's defeat:
      // *"Hassan is only defeated when all 100 Hassans are defeated"* (#226
      // reading 1). Asked before the write, while the count still holds it.
      const { survivesBody, bodyFell, poolOf, exhaustLegion } = await import("./legion.mjs");
      const legionBody = Boolean(poolOf(resolve(unitId)));
      // Sustainability is the hundred's, not one body's (#226 reading 17):
      // when it runs out, the whole count goes and this body is the last.
      if (!already && legionBody && cause === "sustainabilityExhausted") await exhaustLegion(resolve(unitId));
      /** @type {string[]} */
      let freed = [];
      if (!already && !(legionBody && survivesBody(resolve(unitId)))) {
        await countTowardsGrail(unitId, cause);
        freed = await freeContractedServants(unitId, killerId);
      }
      const actor = resolve(unitId);
      if (!actor) return;
      // Every defeat is logged, whoever caused it (#182). A Contagion loss that
      // emptied Asterios's Health defeated him at tick 14 with no entry at all.
      if (!actor.system?.defeated) {
        await this.log([{ kind: "defeat", event: "defeated", unitId, cause, killerId, tick: currentWar()?.system?.globalTurn ?? 0 }]);
        // ...and a card every player reads (#249 reading 33): the log entry was
        // all a defeat ever left, and a Feigned Defeat must look like one.
        const { postDefeatCard } = await import("./defeat-card.mjs");
        await postDefeatCard(unitId, killerId);
      }
      // ...then what the Conquest it decided did with its Servants (#179).
      await postConquestCard(unitId);
      // ...and what the death did to the ones nobody claimed (#260, live):
      // freed, the clock, Mad Enhancement's clause 5, the modes held. Each was
      // a write and a log entry, and the table read only "No Conquest".
      if (freed.length > 0) {
        await ChatMessage.create({ content: `<div class="fgt-card fgt-card--defeat">${freed.map((l) => `<p>${l}</p>`).join("")}</div>` });
      }
      // A Structure is destroyed, not left lying: *"Only Masters can destroy a
      // Bloodmark, and it is done by simply Attacking it."* A broken mark stayed
      // on its panel under a skull (#188). Nothing reads a defeated Structure.
      if (actor.type === "structure") {
        for (const token of actor.getActiveTokens?.() ?? []) await token.document.delete();
        await actor.delete();
        return;
      }
      // Summons that go with their summoner (#193 reading 15): Medea's Dragon
      // Tooth Warriors stood on the board after she fell. Dismissed, not
      // defeated -- they are not killed, they stop being conjured.
      const goWithIt = game.actors.filter((a) => a.system?.summonerId === unitId && a.system?.leavesWithSummoner);
      // A Secret Poison bank dies with its victim: *"a victim defeated first
      // drops its bank"* (#199 reading 16). Key by key, because an ObjectField
      // merges an empty object rather than replacing with it.
      const banks = Object.keys(actor.system?.hiddenDamage ?? {});
      const wasDefeated = Boolean(actor.system?.defeated);
      await actor.update({
        ...Object.fromEntries(banks.map((key) => [`system.hiddenDamage.-=${key}`, null])),
        // The first defeat's cause stands, as its tick does below.
        "system.defeated": true, "system.defeatCause": already ? (actor.system?.defeatCause ?? cause) : cause,
        // The first defeat's tick, kept by a second: the body's clock runs from
        // when it fell (#65, ruling 25).
        ...(actor.system?.defeated ? {} : { "system.defeatedAt": currentWar()?.system?.globalTurn ?? null }),
      });
      // After the defeat is written, so a failed dismissal cannot leave the
      // summoner standing.
      // ...and a line that says so (#260, live): Gilles's seven Horrors left
      // the board with him and the table read only his defeat card. One that
      // had already fallen is cleared without being named among them.
      const leaving = goWithIt.filter((summon) => !summon.system?.defeated);
      const { postLeftWithSummonerCard } = await import("./defeat-card.mjs");
      // Named first: an unlinked summon's document goes with its token.
      await postLeftWithSummonerCard(unitId, leaving);
      for (const summon of goWithIt) await this.dismissSummon(summon.id, "summonerDefeated");
      // A summon KILLED has disappeared too (#247 reading 11): what it leaves
      // behind is written as its timed departure writes it, at full Health.
      const owner = !wasDefeated && actor.type === "summon" && actor.system?.summonerId
        ? resolve(actor.system.summonerId) : null;
      if (owner && !owner.system?.defeated) await rememberDeparture(actor, owner, { killed: true });
      // A legion body leaves the count and the board (#226 reading 1).
      if (!wasDefeated && legionBody) {
        await bodyFell(actor);
        return;
      }
      // The binding, at the one door every defeat passes: *"If either is
      // defeated, the other is too, regardless of remaining Health."* The
      // damage path's defeat chain emitted it and no other writer of `defeat`
      // did, so Castor ran out of Sustainability and Pollux stood on at 1383
      // (#209, found live); an Instakill, Erase, a Command Spell or a field's
      // defeat were the same. A partner already down is left as it is.
      const group = actor.system?.linkedGroup;
      if (!wasDefeated && group?.linkedDeath === "ignoresRevival") {
        for (const id of group.memberIds ?? []) {
          const partner = resolve(id);
          if (partner && !partner.system?.defeated) await this.defeat(id, "linkedDeath");
        }
      }
      // ERASE takes the Unit out of the game, so there is no body to leave
      // lying: *"Unit is removed from the game"* (Appendix A §A.16), and Zero
      // Sail's failed Luck Check *"their bodies disappear immediately"* (#191
      // reading 9). The actor stays, defeated, for the record and the Grail.
      if (cause === "erase") {
        for (const token of actor.getActiveTokens?.() ?? []) await token.document.delete();
        return;
      }
      // The skull. v14's Token has no `overlayEffect` -- that write was dropped
      // and the skull never appeared (#96). The token draws the last applied
      // effect flagged `core.overlay`, the shape `Actor#toggleStatusEffect`
      // makes; built here directly so it does not depend on the client's
      // status table. A core status, not an F/GT effect: it has no `defId`,
      // and the projection leaves it out.
      const skulled = [...(actor.effects ?? [])].some((e) => e.flags?.core?.overlay && e.statuses?.has?.("dead"));
      if (!skulled) {
        await actor.createEmbeddedDocuments("ActiveEffect", [{
          name: "Defeated", img: "icons/svg/skull.svg", type: "base",
          statuses: ["dead"], flags: { core: { overlay: true } },
          // Drawn although it has no duration. The token shows such an effect
          // only when it says ALWAYS, which `ActiveEffect.fromStatusEffect`
          // sets for a status; without it the effect existed and nothing drew.
          showIcon: CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS,
        }]);
      }
    },

    /**
     * Spend or restock an item a unit already carries.
     *
     * An item that hits zero is **deleted**, not left at zero. A spent
     * consumable that stays on the sheet reads as still usable, and the
     * quantity gate then refuses it with no visible reason — exactly the
     * "right and inert" failure this system keeps producing.
     *
     * @param {string} unitId
     * @param {string} itemId
     * @param {number} delta
     */
    async adjustItemQuantity(unitId, itemId, delta) {
      const actor = resolve(unitId);
      const item = actor?.items?.get(itemId)
        ?? actor?.items?.find((i) => i.system?.contentId === itemId);
      if (!item) return;

      const next = (item.system?.quantity ?? 0) + delta;
      if (next <= 0) await item.delete();
      else await item.update({ "system.quantity": next });
    },

    /**
     * Put an item on a unit that may not carry one yet.
     *
     * Stacks onto an existing pile where there is one, because two documents
     * for the same item would each carry their own `transfersThisTurn` and let
     * a unit pass twice per turn.
     *
     * @param {string} unitId
     * @param {string} contentId
     * @param {number} delta
     */
    async grantItem(unitId, contentId, delta = 1) {
      const actor = resolve(unitId);
      if (!actor) return;

      const held = actor.items.find((i) => i.system?.contentId === contentId);
      if (held) {
        await held.update({ "system.quantity": (held.system?.quantity ?? 0) + delta });
        return;
      }
      await this.createHeldItem(actor, contentId, delta);
    },

    /**
     * Create an Item on its holder from the content, and the abilities it gives
     * a holder of that kind (`grants`).
     *
     * @param {object} actor
     * @param {string} contentId
     * @param {number} delta
     * @param {object} [system] fields to write over the content's
     */
    async createHeldItem(actor, contentId, delta = 1, system = {}) {

      const source = await fromContent(contentId);
      if (!source) {
        console.warn(`FGT | Cannot grant unknown item "${contentId}".`);
        return;
      }
      const data = source.toObject();
      data.system.quantity = delta;
      Object.assign(data.system, system);
      await actor.createEmbeddedDocuments("Item", [data]);
      await this.syncItemGrants(actor);
    },

    /**
     * Move an Item, whole, from one holder to another: Avalon placed inside a
     * Master, taken back, passed on (#230). The receiver's copy is built from
     * the content, with the bond written on it; the giver's is deleted. Both
     * holders' granted abilities follow (`syncItemGrants`).
     *
     * @param {string} fromId
     * @param {string} toId
     * @param {string} contentId
     * @param {{bondUnitId?: string|null, bondMasterId?: string|null}|null} bond
     */
    async moveItem(fromId, toId, contentId, bond = null) {
      const from = resolve(fromId);
      const to = resolve(toId);
      const item = from?.items?.find((i) => i.system?.contentId === contentId);
      if (!from || !to || !item) return;
      // The clocks of what it granted the giver go with it, as the Tick each is
      // ready at: the Master's Avalon Cooldown is the Item's, and runs wherever
      // the Item is (#230 readings 26, 28). Passed on, it arrived at 0.
      const tick = currentMoment().tick ?? 0;
      const clocks = { ...(item.system?.grantClocks ?? {}) };
      for (const granted of from.items.filter((i) => i.system?.grantedBy === `item:${contentId}`)) {
        clocks[granted.system.contentId] = tick + (granted.system?.cooldown?.remaining ?? 0);
      }
      const keep = {
        bondUnitId: item.system?.bondUnitId ?? null,
        bondMasterId: item.system?.bondMasterId ?? null,
        grantClocks: clocks,
        ...(bond ?? {}),
      };
      await this.createHeldItem(to, contentId, item.system?.quantity ?? 1, keep);
      await item.delete();
      await this.syncItemGrants(from);
      await this.log([{ kind: "item", event: "itemMoved", itemId: contentId, from: fromId, to: toId }]);
    },

    /**
     * The abilities a holder's Items give it, and nothing they no longer give.
     *
     * An Item's `grants` is `{kinds, abilities}`: whom it reaches by actor type,
     * and the content ids it gives. Avalon gives a MASTER its own Avalon and the
     * right to pass it on, and its Servant nothing (#230). A granted ability
     * carries `grantedBy`, the Item's content id, so it leaves with the Item.
     *
     * @param {object} actor
     */
    async syncItemGrants(actor) {
      if (!actor?.items) return;
      const wanted = new Map();
      for (const item of actor.items) {
        const g = item.type === "equipment" ? item.system?.grants : null;
        if (!g?.abilities?.length) continue;
        if (g.kinds?.length && !g.kinds.includes(actor.type)) continue;
        for (const id of g.abilities) wanted.set(id, { by: `item:${item.system?.contentId ?? item.id}`, item });
      }
      // Only what an ITEM gave (`grantedBy: item:<id>`): a copied ability also
      // records `grantedBy`, and is not this function's to take away.
      const stale = actor.items.filter((i) => String(i.system?.grantedBy ?? "").startsWith("item:")
        && !wanted.has(i.system?.contentId));
      if (stale.length) await actor.deleteEmbeddedDocuments("Item", stale.map((i) => i.id));
      for (const [id, { by, item }] of wanted) {
        if (actor.items.some((i) => i.system?.contentId === id)) continue;
        const source = await fromContent(id);
        if (!source) {
          console.warn(`FGT | An Item grants unknown ability "${id}".`);
          continue;
        }
        const data = source.toObject();
        data.system.grantedBy = by;
        // Where the Item's clock for it has got to (#230 reading 26).
        const readyAt = item.system?.grantClocks?.[id];
        if (typeof readyAt === "number") {
          data.system.cooldown = { ...(data.system.cooldown ?? {}), remaining: Math.max(0, readyAt - (currentMoment().tick ?? 0)) };
        }
        await actor.createEmbeddedDocuments("Item", [data]);
      }
    },

    /**
     * Leave an Item on a panel, as a ground Item anyone may pick up (#180).
     *
     * The `dropped-item` structure, named after the Item and carrying it the
     * way the Vorpal Blade's cache does, with its count.
     *
     * @param {string} contentId
     * @param {number} count
     * @param {{i: number, j: number}|null} panel
     * @param {object|null} barredFrom
     * @param {string|null} byId the Unit it was meant for
     */
    async dropItem(contentId, count, panel, barredFrom = null, byId = null) {
      const scene = canvas?.scene;
      if (!scene || !panel) {
        console.warn(`FGT | "${contentId}" had nowhere to land.`);
        return;
      }
      const source = await droppedItemSource();
      if (!source) {
        console.warn("FGT | The dropped-item structure is missing from the packs.");
        return;
      }
      const item = await fromContent(contentId);
      const data = source.toObject();
      data.name = item?.name ?? contentId; // fgt-name-ok: the summon's document, its name set once
      if (item?.img) data.img = item.img;
      data.system = {
        ...data.system,
        carriesItemId: contentId,
        carriesItemCount: Math.max(1, count ?? 1),
        carriesItemBarredFrom: barredFrom ?? item?.system?.barredFrom ?? null,
        placedById: byId,
        panel: { i: panel.i, j: panel.j },
      };
      const [structure] = await Actor.createDocuments([data]);
      const token = (await structure.getTokenDocument()).toObject();
      token.x = panel.j * scene.grid.size;
      token.y = panel.i * scene.grid.size;
      // The TOKEN's name is its own, copied from the prototype: named only on
      // the actor, it read "Dropped Item" on the board.
      if (item?.name) token.name = item.name; // fgt-name-ok: the summon's document, its name set once
      if (item?.img) token.texture = { ...(token.texture ?? {}), src: item.img };
      await scene.createEmbeddedDocuments("Token", [token]);
      await this.log([{ kind: "item", event: "itemDropped", itemId: contentId, count, panel, for: byId }]);
    },

    /**
     * Where the Holy Grail is standing (Ch. 29).
     *
     * `MatchData.grailPosition` was declared and read and written by nothing,
     * so `grailContest` short-circuited on `!state.position` for the whole of
     * every match. This is the writer it never had.
     *
     * @param {{i: number, j: number}|null} panel
     */
    /**
     * Count a standing Effect's decay event (#296). Its magnitude is computed,
     * never written: `rules/effect-instance.mjs#magnitudeOf`.
     *
     * @param {string} unitId @param {string} effectId the instance's id @param {number} steps
     */
    /**
     * One more event heard by a Mode's tally (#288).
     *
     * @param {string} unitId
     * @param {string} abilityId the Mode's item id
     */
    async tallyMode(unitId, abilityId) {
      const item = resolve(unitId)?.items?.get?.(abilityId) ?? null;
      if (!item) return;
      await item.update({ "system.tally": (item.system?.tally ?? 0) + 1 });
    },

    /**
     * A Unit takes a form (#323): `formTaken`, its pools, and for a form the GM
     * drives, every player owner turned observer -- it and its summons on the
     * board -- so its player keeps sight of it and loses the controls.
     *
     * @param {string} unitId
     * @param {{formId: string, pools: object, handOver: boolean, stands: boolean}} form
     */
    async takeForm(unitId, { formId, pools = {}, handOver = false, stands = false, returns = null }) {
      const actor = resolve(unitId);
      if (!actor) return;
      const sys = actor.system ?? {};
      const patch = { "system.formTaken": formId, "system.formRangeBonus": 0 };
      if (typeof pools.health === "number") Object.assign(patch, { "system.health.max": pools.health, "system.health.value": pools.health });
      if (typeof pools.agility === "number") Object.assign(patch, { "system.agility.max": pools.agility, "system.agility.value": pools.agility });
      if (pools.luck === "refill") patch["system.luck.value"] = sys.luck?.max ?? sys.luck?.value ?? 0;
      // A rolled Luck, as Agility is: Siegfried's *"New Stats have to be rolled"* (#345).
      if (typeof pools.luck === "number") Object.assign(patch, { "system.luck.max": pools.luck, "system.luck.value": pools.luck });
      // What a form that comes back returns to (#345).
      patch["system.formReturn"] = returns ?? null;
      // A defeat it replaces is undone with it: he stands.
      if (stands) patch["system.defeated"] = false;
      await actor.update(patch);
      if (!handOver) return;
      const OBSERVER = CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OBSERVER ?? 2;
      const OWNER = CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OWNER ?? 3;
      const summons = (game.actors ?? []).filter((a) => a.system?.summonerId === unitId && !a.system?.defeated);
      for (const doc of [actor, ...summons]) {
        const ownership = { ...(doc.ownership ?? {}) };
        let changed = false;
        for (const u of game.users ?? []) {
          if (u.isGM || (ownership[u.id] ?? 0) < OWNER) continue;
          ownership[u.id] = OBSERVER;
          changed = true;
        }
        if (changed) await doc.update({ ownership });
      }
    },

    /**
     * Leave a form that comes back: its own pools as they were (#345).
     * @param {string} unitId @param {{pools?: Record<string, {value: number, max: number}>}} back
     */
    async leaveForm(unitId, { pools = {} } = {}) {
      const actor = resolve(unitId);
      if (!actor) return;
      const patch = { "system.formTaken": null, "system.formReturn": null, "system.formRangeBonus": 0 };
      for (const [stat, pool] of Object.entries(pools ?? {})) {
        if (typeof pool?.max === "number") patch[`system.${stat}.max`] = pool.max;
        if (typeof pool?.value === "number") patch[`system.${stat}.value`] = pool.value;
      }
      await actor.update(patch);
    },

    /**
     * A form's grown Range, and the Round a Unit stood in it (#323 reading 19).
     * @param {string} unitId @param {number} value @param {number|null} [seenRound]
     */
    async setFormRange(unitId, value, seenRound = null) {
      await resolve(unitId)?.update({
        "system.formRangeBonus": Math.max(0, value),
        ...(seenRound !== null ? { "system.formRangeSeen": seenRound } : {}),
      });
    },

    /**
     * A teaching's record on one of its Units (`engine/teaching.mjs`, #326).
     * @param {string} unitId @param {object|null} record
     */
    async setTeaching(unitId, record) {
      await resolve(unitId)?.update({ "system.teaching": record ?? null });
    },

    async decayEffect(unitId, effectId, steps) {
      const actor = resolve(unitId);
      const effect = actor?.effects.get?.(effectId) ?? actor?.effects.find((e) => e.system?.defId === effectId);
      if (!effect) return;
      await effect.update({ "system.decayCount": (effect.system?.decayCount ?? 0) + steps });
    },

    async setGrailPosition(panel) {
      await currentWar()?.update({ "system.grailPosition": panel });
    },

    /**
     * Change the Round in progress to Day or Night, for that Round only (#294).
     * Read by `rules/environment.mjs#roundPhase` through the board.
     *
     * @param {"day"|"night"} phase
     * @param {number} round the Round it holds for
     */
    async setRoundPhase(phase, round) {
      await currentWar()?.update({ "system.phaseOverride": { phase, round } });
    },

    /**
     * Set a Servant's contract and its Master (Ch. 32).
     *
     * The Master's roster is updated in the same call. Keeping only the
     * Servant's side would leave the Master sheet showing a Servant it does not
     * have, and Ch. 32's pools are keyed off that roster.
     *
     * @param {string} unitId
     * @param {string} contract
     * @param {string|null} masterId
     */
    async setContract(unitId, contract, masterId) {
      const servant = resolve(unitId);
      if (!servant) return;

      const previous = servant.system?.masterId ?? null;
      // A contracted Servant serves its Master's side (#190).
      const side = masterId ? (resolve(masterId)?.system?.factionId ?? servant.system?.factionId ?? null)
        : (servant.system?.factionId ?? null);
      // A new Contract restarts the Free clock (ruled 2026-10-17, #241):
      // *"the number of Turns a Servant can remain on the field before
      // disappearing after its Master is killed"*, once per death. A Scáthach
      // freed twice went Free again with what was left of her first clock.
      // Free or Unbound, contracted to a Master it did not serve.
      const renewed = contract === "contracted" && masterId
        && (servant.system?.contract !== "contracted" || previous !== masterId);
      const clock = {};
      if (renewed && servant.system?.sustainability !== undefined) {
        const { restartedClock } = await import("./hgob.mjs");
        clock["system.sustainabilityRemaining"] = restartedClock(servant.system, warRule("turnsPerRound") || 3);
      }
      // ...and frees its modes: they are held only "until a new Contract" (Ch. 32).
      const unlocked = contract === "contracted" && masterId && servant.system?.modesLocked ? { "system.modesLocked": false } : {};
      await servant.update({ "system.contract": contract, "system.masterId": masterId, "system.factionId": side, ...clock, ...unlocked });

      if (previous && previous !== masterId) {
        const old = resolve(previous);
        if (old) {
          await old.update({
            "system.servantIds": [...(old.system.servantIds ?? [])].filter((id) => id !== unitId),
          });
        }
      }
      if (masterId) {
        const master = resolve(masterId);
        // Spread: `servantIds` is a SetField and arrives as a `Set`.
        if (master && ![...(master.system.servantIds ?? [])].includes(unitId)) {
          await master.update({ "system.servantIds": [...(master.system.servantIds ?? []), unitId] });
        }
      }
    },

    /**
     * Add Command Spells usable only on one Servant (Ch. 32).
     * @param {string} masterId
     * @param {string} servantId
     * @param {number} count
     */
    async grantCommandSpells(masterId, servantId, count) {
      const master = resolve(masterId);
      if (!master || count <= 0) return;

      const pools = { ...(master.system.commandSpellsPerServant ?? {}) };
      pools[servantId] = (pools[servantId] ?? 0) + count;
      await master.update({ "system.commandSpellsPerServant": pools });
    },

    /**
     * @param {object[]} entries
     * @param {{moment?: import("../domain/moment.mjs").Moment|null}} [at] the Moment
     *   to file them at, when it is not the live one
     */
    async log(entries, { moment = null } = {}) {
      const combat = currentWar();
      if (!combat) return;

      // Two records, deliberately. The flag is the raw intent trail, keyed by
      // whatever `kind` the producer used, and it is what the damage explainer
      // and the process cards read back. `system.log` is Ch. 37's structured
      // record: a closed vocabulary, sequence-numbered, bounded and exportable.
      // Collapsing them would mean either constraining every producer to ten
      // kinds or letting the exportable log accept anything.
      const existing = combat.getFlag("fgt", "log") ?? [];
      await combat.setFlag("fgt", "log", [...existing, ...entries]);

      for (const e of entries) {
        const classified = classifyLogEntry(e);
        if (!classified) continue;
        await record(classified, combat, moment);
      }

      // A revival, said out loud. It was logged and nothing else: Divine
      // Protection brought Ozymandias back at 200 inside his Complex and the
      // attack card read "6 damage" over it (#189). Public, as a defeat is.
      // fgt-scan: revival-cards. Every kind posted as a revival card, and what
      // came off everyone with a Unit that stayed down (#339).
      const revivalCards = new Set(["revive", "reviveFailed", "revivalChanceMissed", "revivalHeld", "effectsEndWithInflicter"]);
      for (const e of entries.filter((x) => revivalCards.has(x?.kind))) {
        const { postRevival } = await import("./revival-report.mjs");
        await postRevival(e);
      }
      // ...and an escape from the Nameless Forest, roll and outcome (#247, live).
      for (const e of entries.filter((x) => x?.kind === "namelessForestEscape")) {
        const { postEscape } = await import("./nameless-forest.mjs");
        await postEscape(e);
      }
      // ...and the Glass Game's rewind, whom it turned back (#247, live).
      for (const e of entries.filter((x) => x?.kind === "glassGameRewind")) {
        const { postGlassGame } = await import("./glass-game.mjs");
        await postGlassGame(e);
      }
      // ...and the forest's death die, whatever came of it (#247, live).
      for (const e of entries.filter((x) => x?.kind === "namelessForestDeathRoll")) {
        const { postDeathRoll } = await import("./nameless-forest.mjs");
        await postDeathRoll(e);
      }
      // ...and an Item taken off the ground or refused (#247, live).
      for (const e of entries.filter((x) => x?.event === "itemPickedUp" || x?.event === "itemRefused")) {
        const { postItemLine } = await import("./item-report.mjs");
        await postItemLine(e);
      }
    },

    /**
     * Route what this client may not write through the GM.
     * @param {object[]} intents
     * @param {{source: string}} context
     */
    async proxy(intents, context) {
      return FGTSocket.request("applyIntents", { intents, source: context.source });
    },

    /**
     * @param {string} userId
     * @param {object} spec
     */
    async prompt(userId, spec) {
      return FGTSocket.request("prompt", { userId, spec });
    },
  };
}

/**
 * The ground-Item structure every dropped Item is placed as (#180).
 *
 * @returns {Promise<object|null>}
 */
async function droppedItemSource() {
  const { actorFromPacks } = await import("./skill-use.mjs");
  return actorFromPacks("dropped-item");
}

/**
 * Find a content document by its `contentId`, across the item packs.
 *
 * Searched by index rather than by loading every pack: the index already
 * carries `system.contentId`, and granting one item should not pull several
 * hundred documents into memory.
 *
 * @param {string} contentId
 * @returns {Promise<object|null>}
 */
async function fromContent(contentId) {
  for (const pack of game.packs.filter((p) => p.metadata.type === "Item")) {
    const index = await pack.getIndex({ fields: ["system.contentId"] });
    const entry = index.find((e) => e.system?.contentId === contentId) ?? index.get(contentId);
    if (entry) return pack.getDocument(entry._id);
  }
  return null;
}

/**
 * @param {string} unitId
 * @returns {object|null}
 */
function resolve(unitId) {
  // The **token's** actor first, and the world actor only as a fallback.
  //
  // Every rule in the system reads its units from `canvas.tokens.placeables`
  // via `t.actor`. For an *unlinked* token that is a synthetic actor backed by
  // the token's own ActorDelta, and it is not the same document as
  // `game.actors.get(id)` — so preferring the world actor here meant the engine
  // read one actor and wrote to another. Damage was computed, applied, and
  // landed somewhere the board never looks at, which is indistinguishable on
  // screen from damage that was never applied at all.
  //
  // For a linked token the two are the same document, so this changes nothing
  // in the common case and fixes the unlinked one.
  return unitActor(unitId);
}

/**
 * `finalDefeat`, heard by the Unit itself once the revival chain has left it
 * defeated, whatever path defeated it: Fig Tree of Tranquility *"is
 * automatically activated when Avicebron is defeated and not revived"* (#394).
 * `unitDefeated` fires before the revival query, so a clause about a defeat that
 * stands had nowhere to hang. Fired here, in the one door every defeat passes.
 *
 * @param {object} actor the defeated Unit
 * @param {string|null} killerId
 * @param {object|null} [fallen] the Unit as it stood before the defeat
 * @param {object|null} [fallenBoard] the board it fell on
 * @returns {Promise<void>}
 */
async function fireFinalDefeat(actor, killerId, fallen = null, fallenBoard = null) {
  const { currentBoard, unitFrom } = await import("./board.mjs");
  // The board as it stood when the Unit fell, when the caller kept it: the
  // live one is read off the canvas, and a platform's teardown has just moved
  // its riders off its level, so GKM's owner was on no board to reset (#394,
  // live: `subject: owner` found nobody).
  // ...less every Unit that left as it fell: Golems with their summoner, GKM
  // with its owner. Fig Tree healed both by their ids on that board (#394, live).
  const board = fallenBoard
    ? { ...fallenBoard, units: (fallenBoard.units ?? []).filter((u) => u.id === fallen?.id || unitActor(u.id)) }
    : currentBoard();
  // As it stood before the defeat, when the defeat took it off the board.
  const unit = fallen ?? unitFrom(board, actor);
  if (!(unit?.eventHandlers ?? []).some((h) => (h.events ?? [h.event]).includes("finalDefeat") && !h.script)) return;
  const { fireEvent } = await import("./scheduler.mjs");
  const intents = fireEvent("finalDefeat", [unit], { board, killerId, tick: currentMoment().tick, rolls: {} });
  if (intents.length === 0) return;
  const { applyWorldIntents } = await import("./applier.mjs");
  const out = await applyWorldIntents(intents, `finalDefeat:${actor.id}`, { lines: true });
  // Said on a card of its own: GKM's fall took Avicebron's Construction to 0
  // and no player read it (#394, live), as `round-phase.mjs` says a phase's.
  const { postTurnEndReport } = await import("./turn-report.mjs");
  // A heal and a pool are the batch's own lines (clamped, before → after);
  // read off the intents too, the Master's heal was said twice.
  await postTurnEndReport(intents.filter((i) => i?.t !== "heal" && i?.t !== "resource"), null, null,
    "FGT.TurnReport.FinalDefeatTitle", out?.lines ?? []);
}

/**
 * A summon felled by an enemy, tallied on its summoner: Avicebron's *"For every
 * 5 Golems that are destroyed/defeated by enemy Units, Construction is increased
 * by 1"* (#394 reading 14). The summon authors `felledTally`: the summoner's
 * counter, how many make a payment, and what it pays. The count of a part five
 * carries; a summon that leaves with its summoner is dismissed, never defeated,
 * and counts none. Asked only of a kill whose killer is known and an enemy.
 *
 * @param {object} actor the defeated Unit
 * @param {string|null} killerId
 * @returns {Promise<void>}
 */
async function tallyFelledSummon(actor, killerId) {
  const tally = actor?.system?.felledTally;
  if (!tally?.counter || !killerId) return;
  const summoner = resolve(actor.system?.summonerId);
  const killer = resolve(killerId);
  if (!summoner || !killer) return;
  const { relationOf } = await import("../rules/relations.mjs");
  const { currentBoard, unitFrom } = await import("./board.mjs");
  const board = currentBoard();
  const a = unitFrom(board, killer);
  const b = unitFrom(board, actor);
  if (!a || !b || relationOf(a, b, board) !== "enemy") return;
  const counter = `system.resources.${tally.counter}.value`;
  const every = Math.max(1, Number(tally.every ?? 1));
  const held = Number(foundry.utils.getProperty(summoner, counter) ?? 0) + 1;
  const paid = Math.floor(held / every);
  const patch = { [counter]: held - paid * every };
  if (paid > 0 && tally.pays?.resource) {
    const path = `system.resources.${tally.pays.resource}`;
    const now = Number(foundry.utils.getProperty(summoner, `${path}.value`) ?? 0);
    const max = foundry.utils.getProperty(summoner, `${path}.max`);
    const next = now + paid * Number(tally.pays.delta ?? 1);
    patch[`${path}.value`] = typeof max === "number" ? Math.min(max, next) : next;
  }
  await summoner.update(patch);
  if (paid > 0 && tally.pays?.resource) {
    const { resourceLabel } = await import("../domain/resources.mjs");
    await ChatMessage.create({
      content: game.i18n.format("FGT.Summon.FelledTallyPaid", {
        count: every, resource: resourceLabel(tally.pays.resource), delta: paid * Number(tally.pays.delta ?? 1),
      }),
      speaker: ChatMessage.getSpeaker({ actor: summoner }),
    });
  }
}

/**
 * The actor whose pool this stat is.
 *
 * *"Luck: Shared with Quetz's"* -- the Quetzalcoatlus, and the Golden Hind for
 * Drake. A platform authoring `inherit.luck: { from: summoner }` has one Luck
 * pool with its owner, so a Luck spent or lowered on the platform's own id is
 * spent from hers (#162). Redirected here, in the one writer, so the three
 * places a Luck Check spends (`engine/attack.mjs`) and any later one need no
 * knowledge of it. Everything else, and every other stat, is its own.
 *
 * @param {object|null} actor
 * @param {string} stat dot path under `system`
 * @returns {object|null}
 */
function luckPoolOf(actor, stat) {
  if (!actor || actor.type !== "platform" || !stat.startsWith("luck.")) return actor;
  if (actor.system?.inherit?.luck?.from !== "summoner") return actor;
  return resolve(actor.system?.ownerId) ?? actor;
}

/**
 * @param {string} unitId
 * @returns {object|null}
 */
function resolveToken(unitId) {
  const direct = canvas?.tokens?.get(unitId)?.document;
  if (direct) return direct;
  return canvas?.tokens?.placeables?.find((t) => t.actor?.id === unitId)?.document ?? null;
}

/**
 * What a summon leaves behind it on its summoner when it goes: the Stats it is
 * summoned back with, and its summoner's `countFrom: "destroyed"` clock.
 *
 * > *"When the Jabberwock is summoned again after disappearing, its Stats will be
 * > the same as when it disappeared. Cooldown: 5◈ Turns after the Jabberwock
 * > disappears."*
 *
 * Both doors a summon leaves by: its stay running out, and being killed. Killing
 * it is disappearing (#247 reading 11): the clock starts, and it comes back at
 * FULL Health, still without what the Vorpal Blade took. Only the timed door
 * wrote this, so a killed Jabberwock started no cooldown and came back with
 * its lifesteal.
 *
 * @param {object} summon the summon's Actor
 * @param {object} owner its summoner's Actor
 * @param {{killed: boolean}} how
 * @returns {Promise<void>}
 */
async function rememberDeparture(summon, owner, { killed }) {
  const contentId = summon.system?.contentId ?? null;
  if (!contentId) return;
  const health = summon.system.health ?? {};
  // The SAME record `engine/fields.mjs` writes when a field closes over its
  // Sphinxes, and the same one `placeSummons` reads back. Kept on the owner
  // because it is the only thing that outlives the summon.
  await owner.update({
    [`system.fieldSummonStats.${contentId}`]: {
      health: { value: killed ? (health.max ?? null) : (health.value ?? null), max: health.max ?? null },
      agility: { value: summon.system.agility?.value ?? null, max: summon.system.agility?.max ?? null },
      // ...and what has been PERMANENTLY taken from it: the subtle half of the
      // Vorpal Blade, which the next summoning would otherwise undo.
      suppressedScopes: [...(summon.system?.suppressedScopes ?? [])],
    },
  });

  // *"5◈ Turns AFTER the Jabberwock disappears."* The same `countFrom`
  // `engine/platforms.mjs#setCooldownOnDestruction` starts for a mount: *"the
  // mount may stand for twenty Turns and the clock has not begun."*
  const ability = owner.items?.find?.(
    (i) => (i.system?.phases ?? []).some(
      (ph) => ph.kind === "summon" && Object.values(ph.spec?.types ?? {}).includes(contentId),
    ),
  );
  const cd = ability?.system?.cooldown ?? null;
  if (cd?.countFrom === "destroyed" && cd.max) {
    const ticks = resolveTicks(parseTick(String(cd.max)), {
      turnsPerRound: warRule("turnsPerRound"),
    });
    if (ticks > 0) await ability.update({ "system.cooldown.remaining": ticks });
  }
}

/**
 * Count a removal towards the Grail's materialization.
 *
 * *"A disappeared Servant counts towards the number of Servants needed for the
 * Grail to materialize (but not if inflicted with Erase)."* So the cause
 * matters and only Servants count — and `grailCounter` had sat on `MatchData`
 * since it was written with nothing ever incrementing it, which meant the
 * Grail could never appear.
 *
 * @param {string} unitId
 * @param {string} cause
 * @returns {Promise<void>}
 */
async function countTowardsGrail(unitId, cause) {
  const combat = currentWar();
  if (!combat || !game.user.isGM) return;

  const actor = unitActor(unitId) ?? canvas?.tokens?.get(unitId)?.actor;
  const next = registerDefeat(
    {
      threshold: combat.system?.grailThreshold ?? 9,
      defeatedCount: combat.system?.grailCounter ?? 0,
      materialized: Boolean(combat.system?.grailMaterialized),
    },
    { kind: actor?.type },
    cause,
  );
  if (next.defeatedCount === (combat.system?.grailCounter ?? 0)) return;

  // BEFORE the write, because the write is what makes it true. This was read
  // after the `await` -- `!combat.system?.grailMaterialized` on the line below
  // a write that had just set it -- so the guard was `next.materialized &&
  // false` every time and the hook has never fired. A document's `system` is
  // current the moment `update()` resolves; measured live rather than assumed.
  const wasMaterialized = Boolean(combat.system?.grailMaterialized);

  await combat.update({
    "system.grailCounter": next.defeatedCount,
    "system.grailMaterialized": next.materialized,
  });
  if (next.materialized && !wasMaterialized) {
    Hooks.callAll("fgtGrailMaterialized", next);
  }
}

/**
 * A Master's death frees its Servants (Ch. 32).
 *
 * `null` Sustainability is not zero: one has no clock and stays indefinitely,
 * the other disappears immediately. And an active Mad Enhancement locks in
 * whatever state it was in, which locks in its own penalty.
 *
 * @param {string} unitId
 * @returns {Promise<string[]>} the lines its card says
 */
async function freeContractedServants(unitId, killerId = null) {
  const master = unitActor(unitId);
  // Whoever holds a Contract, not only a `master` actor: Medea's Servants
  // taken by Rule Breaker stayed contracted to her body (#193 reading 18).
  const holds = master?.type === "master" || game.actors.some((a) => a.system?.masterId === unitId);
  if (!holds || !game.user.isGM) return [];

  // CONQUEST FIRST, and the ordering is correctness rather than preference
  // (#27, ADR 0002). `conquestContract` selects the Servants to claim by
  // `masterId === deadMaster.id`, and the freeing loop below nulls that very
  // field as it goes -- so a conquest resolved afterwards would find nobody.
  // Deciding it here also means both outcomes are written by one function,
  // which is what makes Ch. 32's "no Free state is observable" true by
  // construction rather than by two engines cooperating.
  // The bound actors are collected BEFORE the conquest runs, because the
  // conquest rewrites `masterId` on everyone it claims -- so filtering after it
  // would drop exactly the Servants whose consequences still have to be
  // decided. Harmless while `conquestSparesServants` is on (they are owed
  // nothing), and a silent skip the moment a table turns it off. Measured that
  // way live.
  const bound = game.actors.filter((a) => a.system?.masterId === unitId);
  const conquered = await resolveConquest(unitId, killerId);
  const spares = warRule("conquestSparesServants") !== false;

  const turnsPerRound = warRule("turnsPerRound");

  /** @type {string[]} */
  const freed = [];
  for (const actor of bound) {
    // Read before the writes below, one of which can be this Servant's own end.
    const fallen = Boolean(actor.system?.defeated);
    // ONE projection, and `abilities` off it rather than a hand-rolled `modes`.
    //
    // `onMasterDefeated` asks *"was Mad Enhancement active when the Master
    // died?"* by walking `servant.abilities` for a `slug`/`active` pair — it
    // was moved there precisely because `modes` was a field nothing wrote. This
    // call site kept building `modes` and never started building `abilities`,
    // so the rule's own comment about the field being unwritten stayed true by
    // a different route and clause 5 went on charging nobody. Measured live,
    // side by side on the same Servant: called with `modes` it returned
    // setContract and lockModes; called with `abilities` it returned those and
    // the Sustainability charge.
    const projected = snapshotUnit(actor, { turnsPerRound });
    const snapshot = {
      id: actor.id, kind: actor.type,
      // The RESOLVED clock. This handed `onMasterDefeated` the authored "2◈"
      // and it did arithmetic on it, so a Free Servant never ran out and Mad
      // Enhancement's -2◈ wrote NaN.
      sustainability: projected.sustainability,
      abilities: projected.abilities,
    };
    const descriptors = onMasterDefeated(snapshot, {
      conquered: conquered.has(actor.id), spares, turnsPerRound,
      // *"Servant's Sustainability +1◈ Turns"* for a High Rank Master, added
      // to the clock its death starts (#241 reading 4).
      highRankMaster: isHighRank(master?.system),
      // Which Mad Enhancement clause 5 this War plays (#260 reading 3).
      revisions: revisionRules(warOfUnit(actor) ?? currentWar()),
    });
    for (const d of descriptors) {
      if (d.kind === "setContract") await actor.update({ "system.contract": d.contract, "system.masterId": null });
      else if (d.kind === "defeat") {
        await actor.update({
          "system.defeated": true, "system.defeatCause": d.cause,
          ...(actor.system?.defeated ? {} : { "system.defeatedAt": currentWar()?.system?.globalTurn ?? null }),
        });
      }
      else if (d.kind === "resource") {
        // Read through the snapshot, which resolves the ◈ expression to turns:
        // the raw field is "2◈" and `Math.max(0, "2◈" + -2)` is NaN.
        const current = d.key === "sustainability" ? snapshot.sustainability : (actor.system?.[d.key] ?? 0);
        const path = d.key === "sustainability" ? "sustainabilityRemaining" : d.key;
        if (typeof current === "number") {
          await actor.update({ [`system.${path}`]: Math.max(0, current + d.delta) });
        }
      } else if (d.kind === "lockModes") await actor.update({ "system.modesLocked": true });
    }
    // Its contract ends with its Master like any other's, but there is nothing to say of a Servant that had already
    // fallen: the card said "Rider is Free ... and stays" long after Rider's defeat.
    if (fallen) continue;
    // Imported here, as this file's other cards do: both sit above `io` in the graph.
    const { shownName } = await import("./public-identity.mjs");
    const { currentBoard } = await import("./board.mjs");
    freed.push(...freedLines(actor, descriptors, shownName(actor, currentBoard())));
  }
  // Said by `defeat`, after the Master's own defeat card and the Conquest's.
  return freed;
}

/**
 * The lines a Master's death writes about one of its Servants, from the
 * descriptors `onMasterDefeated` returned and the clock they left.
 *
 * @param {object} actor the Servant, after the descriptors were applied
 * @param {object[]} descriptors
 * @param {string} shown its public name
 * @returns {string[]}
 */
function freedLines(actor, descriptors, shown) {
  const name = foundry.utils.escapeHTML(shown);
  const left = actor.system?.sustainabilityRemaining;
  const lines = [];
  for (const d of descriptors) {
    if (d.kind === "setContract" && d.contract === "free") {
      lines.push(typeof left === "number"
        ? game.i18n.format("FGT.Free.Freed", { name, turns: left })
        : game.i18n.format("FGT.Free.FreedNoClock", { name }));
    } else if (d.kind === "defeat") {
      lines.push(game.i18n.format("FGT.Free.Exhausted", { name }));
    } else if (d.kind === "note" && d.note === "madEnhancementClassic") {
      lines.push(game.i18n.format("FGT.Free.MadClassic", { name, turns: d.turns }));
    } else if (d.kind === "note" && d.note === "madEnhancementRevised") {
      lines.push(game.i18n.format("FGT.Free.MadRevised", { name }));
    } else if (d.kind === "lockModes" && actor.items?.some((i) => i.system?.isMode)) {
      lines.push(game.i18n.format("FGT.Free.ModesLocked", { name }));
    }
  }
  return lines;
}

/**
 * Hand the dead Master's Servants to whoever claimed the kill (Ch. 32).
 *
 * > *"When a Master is killed, its Servants become Free **and** any Servant of
 * > the killer within 2 panels of its own Master immediately contracts to the
 * > killer in a single transaction -- ensuring no Free state is observed."*
 *
 * Returns the ids it claimed, so the caller knows which Servants must NOT then
 * be freed. A killer of `null` claims nothing: Conquest needs a claimant, and a
 * Master killed by a field, a death roll or Sustainability was killed by
 * nobody.
 *
 * The rules layer decides who may claim -- the killer itself when it is a
 * Master or a Caster, otherwise its own Master within the enemy clearance --
 * and a refusal is logged rather than silent, because the ABSENCE of a contract
 * here is a rule and a player will otherwise assume the system missed it.
 *
 * @param {string} deadMasterId
 * @param {string|null} killerId
 * @returns {Promise<Set<string>>} the Servant ids conquered
 */
async function resolveConquest(deadMasterId, killerId) {
  if (!killerId) return new Set();

  const { currentBoard } = await import("./board.mjs");
  const board = currentBoard();
  const killer = board.units.find((u) => u.id === killerId) ?? null;
  const deadMaster = board.units.find((u) => u.id === deadMasterId) ?? null;
  if (!killer || !deadMaster) return new Set();

  const out = conquestContract({ killer, deadMaster, board });
  if (!out.ok) {
    // `record` takes ONE entry object, not a list: spreading an array into it
    // loses every key, and the log's own kind validator then rejects
    // `undefined` -- which is how this was caught, loudly, on the first live run.
    await record({
      kind: "contract", event: "conquestDeclined",
      killerId, deadMasterId, reason: out.reason,
    });
    conquestCards.set(deadMasterId, await conquestCardContent({ board, killer, deadMaster, declined: out.reason }));
    return new Set();
  }

  const claimed = new Set();
  for (const d of out.descriptors) {
    if (d.kind === "setContract") {
      const servant = resolve(d.unitId);
      if (!servant) continue;
      // Straight to the new Contract. Never `free` first, and never through a
      // separate freeing pass -- that is the whole point of the transaction.
      // ...and onto the new Master's SIDE. The faction stayed the dead
      // Master's, so a conquered Servant went on fighting for the side that
      // lost her, under a Master of the other (#190).
      const side = resolve(d.masterId)?.system?.factionId ?? servant.system?.factionId ?? null;
      await servant.update({ "system.contract": d.contract, "system.masterId": d.masterId, "system.factionId": side });
      claimed.add(d.unitId);
    } else if (d.kind === "grantCommandSpells") {
      const claimant = resolve(d.masterId);
      if (!claimant || d.count <= 0) continue;
      const pools = { ...(claimant.system.commandSpellsPerServant ?? {}) };
      pools[d.servantId] = (pools[d.servantId] ?? 0) + d.count;
      await claimant.update({ "system.commandSpellsPerServant": pools });
    } else if (d.kind === "log") {
      // Mapped onto the log's `contract` kind rather than passed through: the
      // descriptor's own `kind` is the literal string "log", which is not one
      // of the kinds the game log accepts.
      await record({
        kind: "contract", event: d.event,
        masterId: d.masterId, servantId: d.servantId, spellsGranted: d.spellsGranted,
      });
    }
  }
  if (claimed.size > 0 || (out.refused ?? []).length > 0) {
    conquestCards.set(deadMasterId, await conquestCardContent({ board, killer, deadMaster, claimed, out }));
  }
  for (const servantId of out.refused ?? []) {
    await record({ kind: "contract", event: "conquestRefused", killerId, deadMasterId, servantId, reason: "independentAction" });
  }
  return claimed;
}

/**
 * Conquest cards decided and not yet posted, by dead Master: the Conquest is
 * decided before the Servants are freed, and so before the defeat card, which
 * it follows on the chat log (`postConquestCard`).
 * @type {Map<string, object|null>}
 */
const conquestCards = new Map();

/**
 * Post the Conquest card a Master's defeat decided, after its defeat card.
 * @param {string} deadMasterId
 * @returns {Promise<void>}
 */
async function postConquestCard(deadMasterId) {
  const card = conquestCards.get(deadMasterId);
  conquestCards.delete(deadMasterId);
  if (card) await ChatMessage.create(card);
}

/**
 * The card a Conquest posts, or its refusal: every player reads who changed
 * sides, to which Master, and where the dead Master's Command Spells went.
 * Built while the board still shows the Servants under the dead Master.
 *
 * The contract was written and logged and said nowhere: Yan Qing, conquered by
 * Saber's Master, turned up on Blue's Turn with the only line on the chat log
 * *"Master of Assassin of Red is defeated by Saber."* (#179, live). A refusal
 * is a rule too, and a player will otherwise assume the system missed it.
 *
 * @param {object} args
 * @param {object} args.board the board before the contract
 * @param {object} args.killer
 * @param {object} args.deadMaster
 * @param {Set<string>} [args.claimed] the Servant ids conquered
 * @param {object} [args.out] `conquestContract`'s result
 * @param {string} [args.declined] the refusal's reason
 * @returns {Promise<object|null>} the message's data, or null for nothing to say
 */
async function conquestCardContent({ board, killer, deadMaster, claimed = new Set(), out = null, declined = null }) {
  const { shownName } = await import("./public-identity.mjs");
  const { factions } = await import("./board.mjs");
  const escape = foundry.utils.escapeHTML;
  const named = (id) => escape(shownName(resolve(id), board));
  // A legion is one Servant for its Contract: one line, under its first body.
  const lines = [];
  if (declined) {
    const theirs = (board?.units ?? []).filter((u) => u.masterId === deadMaster.id && u.kind === "servant");
    if (theirs.length === 0) return null;
    const servants = [...new Set(theirs.map((u) => named(u.id)))].join(", ");
    const key = `FGT.Conquest.Declined.${declined}`;
    lines.push(game.i18n.format(game.i18n.has?.(key) === false ? "FGT.Conquest.Declined.other" : key, {
      killer: escape(shownName(killer, board)), servants,
    }));
  } else {
    const seen = new Set();
    for (const d of out.descriptors) {
      if (d.kind !== "setContract" || !claimed.has(d.unitId)) continue;
      const servant = board.units.find((u) => u.id === d.unitId);
      const pool = servant?.legionKey || d.unitId;
      if (seen.has(pool)) continue;
      seen.add(pool);
      const master = resolve(d.masterId);
      const side = factions().find((f) => f.id === master?.system?.factionId)?.name ?? "";
      const spells = out.descriptors.find((g) => g.kind === "grantCommandSpells" && (g.servantId === d.unitId || g.servantId === pool))?.count ?? 0;
      lines.push(game.i18n.format("FGT.Conquest.Claimed", {
        servant: named(d.unitId), master: named(d.masterId), side: escape(side), spells,
      }));
    }
    // Independent Action at EX or A+: Free, not conquered (#258 reading 12).
    for (const servantId of out.refused ?? []) {
      lines.push(game.i18n.format("FGT.Conquest.Refused", { servant: named(servantId), killer: escape(shownName(killer, board)) }));
    }
  }
  if (lines.length === 0) return null;
  return {
    content: `<div class="fgt-card fgt-card--conquest">${lines.map((l) => `<p>${l}</p>`).join("")}</div>`,
    flags: { fgt: { conquest: { deadMasterId: deadMaster.id, claimed: [...claimed], declined } } },
  };
}

/**
 * Which raw intent-log entries earn a place in the structured record.
 *
 * A deliberate narrowing. The intent trail carries two dozen kinds, most of
 * them mechanism -- "terrainRollMissing", "commandSpellWindowClosed" -- and a
 * record that kept all of them would be a transcript rather than a history.
 * Ch. 37's ten kinds are the events a player or a maintainer goes looking for.
 *
 * An unmapped kind returns `null` and stays in the intent trail only. That is
 * the safe direction: it is still recorded, just not promoted.
 *
 * @param {object} e
 * @returns {object|null}
 */
function classifyLogEntry(e) {
  const map = {
    damage: "attack", counter: "attack", normal: "attack", injury: "attack",
    cost: "ability", revive: "ability", reviveFailed: "ability", event: "effect", poisonStage: "effect",
    commandSpell: "commandSpell", multiServantTax: "commandSpell",
    surviveKill: "defeat", disappear: "defeat",
    // The defeat itself: logged since #182 and left out of the structured log
    // until #249, so the log said when a body was cleared and never when it fell.
    defeat: "defeat",
    // A body leaving the board one tick after it fell (#65, ruling 25).
    bodyCleared: "defeat",
    boarding: "movement", platformStep: "movement",
    roundStart: "scheduler", roundEnd: "scheduler",
  };
  const kind = map[e?.kind];
  if (!kind) return null;

  return {
    kind,
    actorIds: [e.unitId, e.attackerId, e.defenderId, e.masterId, e.servantId].filter(Boolean),
    summary: e.text ?? summaryOf(e),
    detail: e,
    rolls: e.rolls ?? [],
    messageId: e.messageId ?? null,
  };
}

/**
 * A one-line summary for an entry that did not carry one.
 * @param {object} e
 * @returns {string}
 */
function summaryOf(e) {
  const who = e.unitId ? unitActor(e.unitId)?.name ?? e.unitId : null;
  const amount = e.amount !== undefined ? ` (${e.amount})` : "";
  return who ? `${e.kind}: ${who}${amount}` : `${e.kind}${amount}`;
}
