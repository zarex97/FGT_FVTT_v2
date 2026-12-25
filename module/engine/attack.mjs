/**
 * @file The attack flow — declaration through to applied damage.
 * @see docs/21-combat-process.md, docs/23-reactions.md
 *
 * Layer 3. This is the orchestrator: it drives the Combat Process state
 * machine, asks humans for their rungs, runs the pure pipeline, and applies the
 * result. It does not decide anything the rules layer can decide.
 *
 * The process state is stored on a **chat message flag** rather than in memory,
 * because the ladder spans up to five prompts across two clients and has to
 * survive a reconnect (Ch. 23). Every rung re-reads it, advances it, and writes
 * it back.
 */

import {
  computeDamage, computeDamageHits, isNPAttack, modifierSourceUnits, usesBaseOptions, injuryThresholdOf,
} from "../rules/damage/pipeline.mjs";
import { inflictedEffectIds, ridersFire, successfullyAttacked } from "../rules/damage/riders.mjs";
import { expandInstances, damageBaseOf, breakMultipliers } from "../rules/damage/instances.mjs";
import { displaceToken } from "./io.mjs";
import { askOwner, chooseFor } from "./ask.mjs";
import { offerOverpowerSave, saveOnCard } from "./overpower-save.mjs";
import { resolveTargets, pendingChoiceErrors, measuredReach } from "../rules/targeting/resolve.mjs";
import { deliveryOf, isDelivery } from "../rules/delivery.mjs";
import { currentBoard, currentMoment, unitFrom, unitOf, roundRecordOf, unitActor } from "./board.mjs";
import { damageRange, negationBounds } from "../rules/preview.mjs";
import {
  evade as evadeCheck, luckCheck, chance, checkPlan, critChance, mergePlans,
  pendingCheckRolls, resolveCheck, agilityTableAgainst,
} from "../rules/checks.mjs";
import * as rollLog from "../rules/roll-log.mjs";
import { effectivePhases } from "../rules/copy.mjs";
import { cooldownFor, alsoTriggered, sharedAcrossGroup, settleDelta } from "./cooldown.mjs";
import { cooldownChanges, statChangeLine, checkLine, rollConcealmentBreak, commandSpellCostIntents, postCostCards } from "./skill-use.mjs";
import { splitCooldownRider } from "../rules/cooldown-riders.mjs";
import {
  classifyAbility, targetSpecFor as specForAbility, dealsNoDamage,
  effectSpecsOf, windowUseKind, reactionPlacement, hasChannelPhase, interruptedByDeclaration,
} from "../rules/ability-use.mjs";
import { counterRedirect, counterMustCatchAttacker, counterRefusal } from "../rules/counter.mjs";
import { Rank } from "../domain/rank.mjs";
import { lookup } from "../domain/tables.mjs";
import { inAttackRangeBetween, chebyshev, chebyshevBetween, occupiedPanels } from "../domain/geometry.mjs";
import { missChance, missSourceOf, nullifiedBy, PLAIN_MISS } from "../rules/miss.mjs";
import { rollOptionsFor, ownerOptionsOf } from "../rules/options.mjs";
import { collectContributions } from "../rules/elements.mjs";
import { test as testPredicate, explain as explainPredicate } from "../rules/predicate.mjs";
import { thresholdFor, damageFromDice, thresholdModifiers } from "../rules/damage/dice-count.mjs";
import { normalAttackAt } from "../rules/normal-attack.mjs";
import { strPartUnderSeal } from "../rules/mag-seal.mjs";
import {
  actionSourceFor, turnPartnersOf, attackSourceOf, platformFactorsOf, platformTierModifiers,
} from "../rules/platforms.mjs";
import { GRANTS, hasGranted } from "../rules/granted.mjs";
import { coveringServantsFor, coverFactor, shoveDestination, isCovering } from "../rules/cover.mjs";
import { absorb, refreshShield, landBarrier, ridersHeldBy } from "./shield.mjs";
import { identityOfProcess, recordedAttack } from "../rules/revival.mjs";
import { abilityRecordOf } from "../rules/snapshot.mjs";
import { removalPlan, pendingRemovalRolls, selectorMatches, removalCandidatesOf, removalTargets } from "../rules/removal.mjs";
import { isStrongestNP, isDamagingNP, harmlessToSelf, EXPECTED_ATTACK_ROLL } from "../rules/np-strength.mjs";
import { currentHealth, isUndamageable, maxHealth } from "../domain/health.mjs";
import * as process from "./combat-process.mjs";
import * as I from "./intents.mjs";
import { applyIntents } from "./applier.mjs";
import { worldIO } from "./io.mjs";
import { offerWeakPoint, resolveWeakPoint, weakPointIntents, resolveObjectAim } from "./weak-point.mjs";
import { luckChecksBlocked } from "../rules/bounded-fields.mjs";
import { attackCone, directionalEvade } from "../rules/targeting/facing.mjs";
import { luckChecksApply } from "../rules/difficulty.mjs";
import { renderAttackCard, updateAttackCard } from "../apps/chat/cards.mjs";
import { landEffect, landEntry } from "./landing.mjs";
import { entryOf } from "../rules/effect-flow.mjs";
import { tableFor, rollsTable, entriesFor, rollFaces } from "../rules/roll-table.mjs";
import { relationOf } from "../rules/relations.mjs";
import { unitDistance } from "../rules/count.mjs";
import { EffectRegistry } from "../rules/registry.mjs";
import { spentFirstOf, holdsFamily } from "../rules/effects/families.mjs";
import { polarityOf } from "../rules/effect-instance.mjs";
import * as budget from "./budget.mjs";
import { resolveDefeat, pendingRolls, fireEvent } from "./scheduler.mjs";
import { terrainConversions } from "../rules/terrain.mjs";
import { paintTerrain, removeTerrainType } from "./terrain.mjs";
import { injuryCheck, injuryTotalsOf, INJURY_STAT } from "../rules/injury.mjs";
import { meetsRequirement } from "../rules/items.mjs";
import { resolveCosts, additionalCostsFor } from "../rules/costs.mjs";
import { attackPreflight, abilityKind } from "./attack-preflight.mjs";
import { pressGate, offerable, pressesAsAttack } from "./press-gate.mjs";

// Re-exported for the tests and callers that reach it through this module (#159).
export { abilityKind };
import {
  NP_DECLARATION_WINDOW, DAMAGE_STEP_WINDOW, ALLY_DAMAGE_STEP_WINDOW, COMBAT_PHASE_START_WINDOW, DEFENDING_PHASE_START_WINDOW, PROCESS_END_WINDOW,
  windowsOf,
} from "../rules/windows.mjs";
import {
  reactionAbilities, allyReactions, abilityFromOption, abilitiesAtWindow, windowSubject } from "../rules/reactions.mjs";
import { mayAttackCivilian, civilianKill, inOwnHomeBase, grailStrike, atHomeAgainst } from "../rules/environment.mjs";
import { overpowerCheck, resolveOverpower, resolveUnderpower } from "../rules/relationships.mjs";
import {
  reactionsRefused, reactionRefusedByAgility, aoeOutcome, isConcealed, concealmentProfile, veiledFromAttacks, CONCEALMENT_EFFECTS,
} from "../rules/concealment.mjs";
import { selectBranch, isNestedCheck, MAX_CHECK_DEPTH } from "../rules/checks/branches.mjs";
import { publicSpeakerFor, publicIdentityOf } from "./public-identity.mjs";
import { criteriaMet, declarationCriteria, multiplierOf } from "../rules/count.mjs";
import { emptyUseRecord, noteFact, useFacts, declarationRecord } from "../rules/use-record.mjs";
import { regionSizedTargeting } from "./fields.mjs";
// The name a line prints is the PUBLIC one (#230 rolls, #235 every card):
// the one door is `public-identity.mjs#shownName`.
import { shownName, shownNameById } from "./public-identity.mjs";
import { historyOf } from "./state-history.mjs";
import { chosenTierView } from "../rules/tiers.mjs";
import { fieldsEndedBy, struckAbilities, causedBy } from "../rules/listed-abilities.mjs";
import { warRule, currentWar, isWarGM, warOfScene } from "./war.mjs";
import { shownAbility, shownAbilityRank } from "./public-ability.mjs";

/**
 * The ability a Process was declared with, as the Rank its user chose reads.
 *
 * The one door from a Process to its ability: the damage, the riders and the die
 * table all read the Rank in force (#374 reading 2). A Process with no choice
 * stored reads the ability as it stands.
 *
 * @param {object} state the Process
 * @param {object|null|undefined} attackerDoc
 * @returns {object|null}
 */
function declaredAbility(state, attackerDoc) {
  const item = state.attack?.abilityId ? attackerDoc?.items.get(state.attack.abilityId) : null;
  return item ? (chosenTierView(item, state.attack.tier) ?? item) : null;
}

/**
 * Declare an attack. Runs on the GM client (Model B — contested outcomes are
 * computed where the authoritative snapshot lives).
 *
 * @param {object} args
 * @param {string} args.attackerId
 * @param {string} args.abilityId  `null` for a normal attack
 * @param {object} args.placement  the player's targeting choices
 * @param {boolean} [args.atWindow] the engine declaring a window-only attack at its
 *   window (Kiritsugu's shot, a reaction). Never set by the socket operation
 * @returns {Promise<{messageId: string, state: object}>}
 */
export async function resolveAttack({
  attackerId, abilityId, placement, resume = false, preflighted = null, atWindow = false,
}) {
  const attacker = unitActor(attackerId);
  if (!attacker) throw new Error(`FGT | Unknown attacker ${attackerId}`);

  let board = boardSnapshot();
  // Every gate a declaration passes before anything is spent or written lives in
  // `engine/attack-preflight.mjs`, so a Riding Attack can ask them BEFORE it
  // moves the token (#114). It returns the Unit, the ability it resolved to and
  // what the use will cost; a refusal is thrown from here, as it always was.
  const combat = currentWar();
  // A Riding Attack asked these gates BEFORE it moved the token, and that is
  // the declaration (#114). Asking them again after the ride judged a ZON the
  // ride itself had changed: Troias Tragoidia carried Achilles four panels from
  // a Master who could not land beside him, was refused "outside its Master's
  // ZON", and left him moved, his ride spent and no attack made (#184).
  // A RESUMED declaration passed every gate, this one included, when it was first made.
  const gates = (b) => preflighted ?? attackPreflight({
    attacker, abilityId, placement, board: b, combat, resume, atWindow: atWindow || resume,
  });
  const refuse = (verdict) => {
    // TOLD, not just thrown. A refusal for want of budget was logged and
    // swallowed, so a Unit that had already attacked -- after Gather, most
    // naturally -- clicked Attack, was shown `✓ Legal`, confirmed, and got
    // silence (§46.4-AW). The throw stays: callers depend on it.
    if (verdict.budgetReason) {
      ui.notifications?.warn(`${game.i18n.localize("FGT.Action.Attack")} — ${verdict.budgetReason}`);
    }
    throw new Error(`FGT | ${verdict.message}`);
  };
  let pre = gates(board);
  if (!pre.ok) refuse(pre);
  // Aimed from where the attacker stands: asked again after a ghost's reveal.
  const aim = (verdict, b) => {
    const { self, ability } = verdict;
    // The caster's own options, for `targeting.branches`/`cooldown.branches`/
    // `damage.branches` (Summoning: Bašmu) -- computed once here rather than
    // per call site, since `self` does not change across this declaration.
    const options = rollOptionsFor({ attacker: self });

    // A Riding Attack supplies its own target list: *"Can Attack all Units in
    // its path while Moving in a straight line as its Normal Attack"*, and a
    // Normal Attack's own spec picks ONE unit. The path decided who is hit
    // before this was called, so the shape is a straight-line multi-target for
    // this declaration only -- not a change to what a Normal Attack is.
    const spec = placement?.pathTargets
      ? {
        anchor: { kind: "self" },
        shape: { kind: "unit" },
        selection: { relations: ["enemy"], chooser: "all" },
        pathTargets: placement.pathTargets,
      }
      : targetSpecFor(attacker, ability, options, b);
    // The scale travels with the placement so the isolation filter can honour a
    // field's `piercedBy` -- see `rules/targeting/resolve.mjs` step 4c.
    const targets = spec.pathTargets
      ? {
        units: spec.pathTargets.map((id) => ({ unitId: id, distance: 0, band: 0, relation: "enemy" })),
        panels: [], anchor: {}, warnings: [], errors: [], needsChoice: false,
        candidates: [], excluded: [],
      }
      : resolveTargets(spec, self, b, {
        // An ATTACK: a platform's protection of its occupants is read against what
        // is being done, and it bars an Attack where it may let a Skill through.
        ...placement, npTags: [...(ability?.system?.npTags ?? [])], reach: "attack",
        // A Noble Phantasm, or a Skill Categorized as one (#351).
        isNP: Boolean(ability?.system?.isNP || ability?.system?.categorizedAsNP),
      });

    // A choice still owed is a refusal, not a quiet return: the interface settles
    // it before anything is sent (`rules/targeting/resolve.mjs#validate`, the
    // review dialog), so one that arrives here came from a path that never asked,
    // and returning `{needsChoice}` made it do nothing and say nothing (#129).
    const refusals = [...targets.errors, ...pendingChoiceErrors(targets)];
    if (refusals.length > 0) {
      throw new Error(`FGT | Illegal attack: ${refusals.join(" ")}`);
    }
    return { options, targets };
  };
  // A sweep that also strikes everyone its user holds (#385 reading 40): read at the
  // declaration, back on the board for this Attack, Effects still paused.
  /** @type {string[]} */
  let struckHeld = [];
  if (!resume && pre.ability?.system?.strikesHeld) {
    const { openForStrike } = await import("./bug-space.mjs");
    struckHeld = await openForStrike(attacker);
    if (struckHeld.length > 0) board = boardSnapshot();
  }
  let aimed;
  try {
    aimed = aim(pre, board);
  } catch (err) {
    // A refusal puts them back where they were.
    for (const id of struckHeld) await unitActor(id)?.update({ "system.heldStruck": false });
    throw err;
  }
  // A ghost's Attack reveals it (#249 readings 18, 27, 29) -- once the Attack
  // is legal, its targets included, so one refused out of Range reveals nothing
  // (found live): off a shared panel, the marker gone, then aimed again from
  // where it now stands, spending the budget as any other.
  if (!resume) {
    const { revealFeignedDefeat } = await import("./feigned-defeat.mjs");
    if (await revealFeignedDefeat(attackerId)) {
      board = boardSnapshot();
      pre = gates(board);
      if (!pre.ok) refuse(pre);
      aimed = aim(pre, board);
    }
  }
  const { self, ability, actionKind, free, master, usage } = pre;
  const { options, targets } = aimed;
  if (struckHeld.length > 0) {
    const caught = new Set(targets.units.map((t) => t.unitId));
    for (const unitId of struckHeld) {
      if (caught.has(unitId)) targets.units.find((t) => t.unitId === unitId).heldStruck = true;
      else targets.units.push({ unitId, distance: 0, band: 0, relation: relationOf(self, unitFrom(board, unitActor(unitId)), board), heldStruck: true });
    }
  }

  // Declaring the attack is what spends the budget, not landing it: a Noble
  // Phantasm that misses still consumed the Servant's attack for the turn, and
  // *"non-damaging NPs count as the Unit's Attack for that Turn"* says so
  // explicitly.
  // `resume` is the second half of a PRE-EMPTED declaration (see
  // `offerPreemption`): the budget, the costs and the cooldown were all paid
  // when the attack was first declared, before the defender swung first.
  // Charging them again would bill a Servant twice for one attack.
  // A free attack skips the TURN RECORD as well as the budget. The two are
  // separate ledgers and both would refuse him: the budget caps the faction's
  // attacks for the Turn, and `attacked`/`acted` is what stops the Servant
  // attacking again on their own. *"Kiritsugu can INSTANTLY perform a Normal
  // Attack"* on somebody else's Turn has to survive both, or it silently costs
  // him the swing he had not taken yet.
  if (combat?.started && !resume && !free) {
    await budget.spend({ combat, unit: self, action: actionKind, ability, board });
    const isAttack = actionKind !== "skill";
    const patch = isAttack
      ? { attacked: true, acted: true }
      : { usedActiveSkill: true, acted: true };
    // A rider and the mount that replaces her Normal Attack share ONE Attack per
    // Turn (ruled, 2026-10-01): a Spell is "Quetz's & the Quetzalcoatlus'
    // Attack", and after hers the mount's own is spent, in either order. Only an
    // Attack is shared -- a Skill spends neither.
    const partners = isAttack ? turnPartnersOf(self, board, "attack") : [];
    await applyBatch(
      [I.markTurn(attackerId, patch), ...partners.map((p) => I.markTurn(p.id, patch))],
      "attack:declared",
    );
  }

  // The ability's criteria (#283), counted ONCE over the declaration's DUs --
  // before the price, because the price reads the number: Excalibur Proto's
  // Master pays 5 more and its clock runs ½◈ longer per criterion met. Said on a
  // card of its own before any Process, and carried on every Process's state for
  // the multiplier its damage reads.
  const criteria = declarationCriteria(ability?.system?.criteria, targets, self, board);
  if (criteria.total > 0 && !resume) await postCriteriaCard(attacker, ability, criteria);
  // The Rank its user chose is the first thing the table hears of it (#374).
  if (ability?.system?.tierChoice && !resume) await postChosenTier(attacker, ability);

  // The ability's OWN price -- its shield refresh, its use record, its costs
  // and its cooldown. Shared with the Ch. 21 Counter path, which pays all of it
  // and none of the budget above.
  const price = await payAbilityPrice({
    ability, attackerId, attacker, self, master, usage, board, resume, use: { criteriaMet: criteria.met },
    rollsFailure: true,
  });
  // A held concealment roll survives a pre-emption: the resume pays nothing and
  // rolls nothing, so the placement carries it (#249 reading 9b).
  const keepsConcealment = Boolean(price?.keepsConcealment || (resume && placement?.keepsConcealment));
  // The declaration's commit facts, which every Process's record starts from (#320).
  const use = emptyUseRecord({ abilityId: ability?.id ?? null, unitId: attackerId });
  noteFact(use, "criteriaMet", criteria.met);
  noteFact(use, "overCooldown", Boolean(usage?.overCooldown));
  noteFact(use, "concealmentBroken", Boolean(price?.concealmentBroken));
  // A channel begun here starts no clock, so the settle must not move one
  // (Review Focus 4): the clock is started when the channel completes.
  noteFact(use, "channelStarted", Boolean(price?.channelStarted));
  if (keepsConcealment) placement = { ...(placement ?? {}), keepsConcealment: true };

  // A use that failed outright (`UseFailure`, #300): paid in full above, its
  // clock never started, and no Process opens. The card shows the die.
  if (price?.failed) {
    noteFact(use, "failed", true);
    noteFact(use, "die", price.failed.roll);
    const { useFailurePatch, postUseFailureCard } = await import("./skill-use.mjs");
    const patch = useFailurePatch(price.failed, ability, self);
    if (Object.keys(patch).length > 0) await applyBatch([I.markTurn(attackerId, patch)], "attack:failed");
    await postUseFailureCard(attacker, ability, price.failed);
    return { failed: price.failed, processes: [], use };
  }

  // A Noble Phantasm that LANDS LATER (`engine/schedule.mjs`). Enki's use is its
  // activation: paid in full above, its mark placed and its clock started here,
  // and nothing declared until the clock runs out (#232 reading 11).
  if (ability?.system?.schedule && !placement?.scheduled) {
    const { scheduleStrike } = await import("./schedule.mjs");
    const strike = await scheduleStrike({ ability, attacker, self });
    return { scheduled: true, strike };
  }

  // "Used during your Turn OR at the start of a Combat Phase" -- the attacker's
  // second window, offered once for the whole Phase rather than per Process,
  // because a Combat Phase is one exchange however many defenders it catches
  // (§E, `combatPhaseEnd`). Karna's Uncrowned Arms Mastership is the only
  // ability in the reference set that names it, and it had no moment to be used
  // at: the sheet button covers "during your Turn" and nothing covered the rest.
  //
  // After the cost and the cooldown, so an attack that was refused never opens
  // the window, and before any Process exists, so the switch is in force for the
  // crit coin it is about to change.
  // *"If Mounted at the start of a Combat Phase, Achilles can Dismount at the
  // start of the Combat Phase"* (#184). Asked of the attacker only: off his
  // own Turn he is always Dismounted, so as a defender there is nothing to
  // get off. Before the window's abilities, so Runner Comet -- Unmounted only,
  // at the start of a Combat Phase -- is offered to the Achilles who just
  // stepped down.
  // Not for damage that is only measured as an attack (#184 reading 8): the
  // shove is no Combat Phase, so neither is anything offered at its start.
  const plainDamage = Boolean(placement?.plainDamage);
  if (!resume && !plainDamage) {
    const { offerStanceTransition } = await import("./stance.mjs");
    await offerStanceTransition(attackerId, COMBAT_PHASE_START_WINDOW);
  }
  // The Phase's DU, when it has one: a cast there that is aimed *"on the DU"*
  // takes it (Knacken, #345, found live: the window had no Process yet, so it
  // was cast at nobody and refused "Choose a target").
  const phaseDefenders = [...new Set((targets?.units ?? []).map((t) => t.unitId))].filter((id) => id !== attackerId);
  const phaseWindow = resume || plainDamage
    ? { windowAbilities: [] }
    : await offerAttackerWindow({ attackerId, defenderId: phaseDefenders.length === 1 ? phaseDefenders[0] : null },
      COMBAT_PHASE_START_WINDOW, null);
  if ((phaseWindow.windowAbilities ?? []).length > 0) {
    // Loud, because the alternative is this project's signature defect. A
    // non-mode ability at this window would contribute rules that only
    // `applyDamage` can fold in, and there is no Process yet to carry them to --
    // so they would be collected, discarded, and look like they had applied.
    console.warn(
      "FGT | combatPhaseStart offered a non-mode ability; its rules reach no Combat Process:",
      phaseWindow.windowAbilities,
    );
  }
  // ...and the same moment for every Unit this attack is aimed at. Karna's
  // Uncrowned Arms Mastership switches *"at the start of a Combat Phase"*, any
  // he is in, defending included (#206 reading 4); "during your Turn" already
  // covered his own attacks. Once per defender, before any Process exists, so
  // the switch is in force for the crit coin and the damage of this exchange.
  /** Defenders who left the Attack at its start (Disengage, #339 ruling 2). */
  const withdrawn = new Set();
  if (!resume && !plainDamage) {
    const defenders = [...new Set(targets.units.map((t) => t.unitId))].filter((id) => id !== attackerId);
    for (const defenderId of defenders) {
      const answered = await offerAttackerWindow({ attackerId: defenderId }, DEFENDING_PHASE_START_WINDOW, null);
      if ((answered.windowAbilities ?? []).length > 0) {
        console.warn("FGT | defendingPhaseStart offered a non-mode ability; its rules reach no Combat Process:",
          answered.windowAbilities);
      }
      // Kazıklı Bey's Active 2: *"If this NP is used at the start of a Combat
      // Process where Vlad is receiving the Attack; the AU's Attack is
      // cancelled, then Vlad can Counter if the enemy Unit is within Range."*
      // The whole Attack, every Process (#330 ruling 9); it was declared and
      // paid for above, so it still counts as the AU's Attack.
      const defenderDoc = unitActor(defenderId);
      const canceller = (answered.castAbilities ?? [])
        .map((id) => defenderDoc?.items.get(id))
        .find((item) => item?.system?.cancelsAttackWhenDefending);
      if (canceller) return cancelAttackFrom({ attackerId, defenderDoc, canceller });
      // Disengage: *"used at the start of a Combat Phase when Cu is Attacked.
      // The enemy Unit's Attack is cancelled"*. Hassan's Battle Retreat's rule
      // at the Phase's start (#226 readings 12, 24; #339 ruling 2): a targeted
      // Attack is cancelled whole, an area one he alone leaves. No Counter
      // follows; the attacker's Attack is spent either way.
      const withdrawer = (answered.castAbilities ?? [])
        .map((id) => defenderDoc?.items.get(id))
        .find((item) => item?.system?.withdrawsWhenDefending);
      if (withdrawer) {
        const byArea = targets.units.some((t) => t.unitId === defenderId && t.caughtByArea);
        if (!byArea) return cancelAttackFrom({ attackerId, defenderDoc, canceller: withdrawer, offerCounter: false });
        withdrawn.add(defenderId);
        await ChatMessage.create({
          content: `<div class="fgt-card"><p>${foundry.utils.escapeHTML(game.i18n.format("FGT.Window.LeftTheAttack", {
            name: shownName(defenderDoc, board), ability: withdrawer.name,
          }))}</p></div>`,
          speaker: publicSpeakerFor(defenderDoc, board),
        });
      }
    }
  }

  // Civilians never enter a Combat Process: "the Civilian is instantly killed"
  // -- no damage calculation, no reaction ladder, no Overpower (Ch. 06).
  // Resolved here, before any Process exists, because a Process that always
  // ends the same way is a ladder with one rung.
  const civilians = targets.units
    .map((t) => board.units.find((u) => u.id === t.unitId))
    .filter((u) => u?.kind === "civilian");
  if (civilians.length > 0) {
    const verdict = mayAttackCivilian(self, { overrides: placement?.overrides ?? [] });
    if (!verdict.ok) {
      throw new Error(
        "FGT | A Good-aligned Servant will not kill Civilians. " +
        "Spend a Command Spell (Kill Humans) to override.",
      );
    }
    const descriptors = civilians.flatMap((c) => civilianKill(self, c));
    // The attacker killed them, and is told so (#185): the defeat names the
    // killer, and `unitKilled` fires on it as `killedBy` does for a Process.
    // Jack's Free Servant clause listens there, and a Civilian -- the one
    // Human she meets most -- never reached it.
    const killed = civilians.flatMap((c) => fireEvent("unitKilled", [self], {
      tick: currentWar()?.system?.globalTurn ?? 0, board,
      turnsPerRound: warRule("turnsPerRound") || 3,
      options: rollOptionsFor({ attacker: self, defender: c }),
    }));
    const { lines: paid = [] } = await applyBatch([...civilianIntents(descriptors, self.id), ...killed], "civilianKill", { lines: true });
    // ...and what the kill paid him is said (#330, found pressing): Ch. 06's
    // 100 Health and 1 Agility, and whatever his own `unitKilled` handlers gave.
    if (paid.length > 0) {
      const { postLinesCard } = await import("./defeat-card.mjs");
      await postLinesCard(paid);
    }
  }
  // ...and so they are no defenders of the Processes below. A Civilian in the
  // Dendera Bulb's 2x2 was killed here AND given a Process of its own, whose
  // card read "0 -- Negated by invulnerable-by-nature" over a Unit that had
  // just died (#189).
  const killedCivilians = new Set(civilians.map((c) => c.id));
  // fgt-scan: civilians-are-no-defenders
  const defenders = targets.units.filter((t) => !killedCivilians.has(t.unitId))
    // ...and none who left it at its start (Disengage, #339).
    .filter((t) => !withdrawn.has(t.unitId));

  // One Combat Process per target — which is what the comment here has always
  // said, and what the code did not do. It took `targets.units[0]` and dropped
  // the rest, so a Noble Phantasm over seven units damaged one of them.
  // `ability.id`, not the declared `abilityId`: a Normal Attack that an ability
  // stands in for has no declared id, and passing the null through left
  // `state.attack.abilityId` empty -- so `applyDamage` looked up no ability,
  // found no `damage` block, and Dendera Electric Bulb's 2x multiplier was
  // silently 1x. Measured that way: stage 3 read "Ability multiplier --".
  const attackSpec = {
    ...buildAttackSpec({ attacker, ability, abilityId: ability?.id ?? null, options, placement, board }),
    // An additional Normal Attack (Bab-ilu, #232): it never earns another.
    ...(placement?.followUp ? { followUp: true } : {}),
    // Funshindan's held roll: PC.5 passes this Attack by (#249 reading 9b).
    ...(keepsConcealment ? { keepsConcealment: true } : {}),
    // PC.5 is *"after an Attack while PC is Active"*: read once its price is
    // paid. A concealment the Attack itself lands on its user -- Danzō's
    // Kawarimi into her own Dongyū (ruled 2026-10-18) -- is not ended by it.
    // Either concealment: the Normal one ends after its own Attack too (#418).
    concealedAtDeclaration: veiledFromAttacks(unitOf(attacker, boardSnapshot())),
    // The panels this declaration resolved against. Two clauses ask for the
    // area and neither ever got it: Fire in a Forest *"If the attack's area
    // is larger than 3x3, the whole attack area converts"* (`terrainConversions`
    // read `state.attack.areaPanels`, which nothing set), and the Holy Grail
    // struck by an AoE NP (#104).
    areaPanels: targets.panels ?? [],
    // How many of its criteria the declaration met, and which (#283).
    ...(criteria.total > 0 ? { criteriaMet: criteria } : {}),
    // How many Units it was declared at: a figure *"divided by the number of
    // affected Units"* reads it (`base.dividedAmong`, Strike Air, #336 ruling 4).
    targetCount: (targets.units ?? []).filter((t) => t.unitId !== self?.id).length,
    // A rider's follow-up hit, made with the Base Attack its face names
    // (Four Elements' face 5, #328 ruling 16).
    ...(placement?.rider ? { rider: placement.rider, ...(placement.rider.component ? { component: placement.rider.component } : {}) } : {}),
  };
  // A Noble Phantasm that rides a Normal Attack: offered here, at the
  // declaration, its die rolled and its face folded onto the Attack before
  // any Process exists (Four Elements, #328 ruling 16).
  if (!resume && !placement?.followUp && !plainDamage) {
    const anchor = targets.anchor?.panel ?? targets.anchor ?? null;
    const range = anchor && typeof anchor.i === "number" && self.panel
      ? chebyshev(self.panel, anchor)
      : (targets.units[0]?.distance ?? null);
    const { offerAttackRiders } = await import("./attack-riders.mjs");
    const taken = await offerAttackRiders({ attackerDoc: attacker, ability, attackSpec, range, board });
    if (taken) Object.assign(attackSpec, taken);
  }
  // "EMIYA performs 2 Normal Attacks in a row." Two Combat PROCESSES against
  // the same defender, inside ONE Combat Phase -- which is the distinction that
  // matters, because a Combat Phase is what pays him his Aria and two phases
  // would pay twice for one action.
  //
  // Bašmu's Dragon Wing Warriors: "X times, where X = a d6 roll + 4" -- a
  // repeat count decided once per declaration rather than a fixed number, so
  // `repeat` accepts `{roll}` alongside the plain integer EMIYA uses. Each
  // repeat is still its own Combat Process and so still its own Injury Roll;
  // "Damaged Units only perform an Injury Roll once regardless of number of
  // hits taken" is a known, unmodelled simplification -- see basmu.yml.
  const resolved = resolvedDamage(ability, options) ?? {};
  const repeatSpec = resolved.repeat ?? null;
  // The `{roll}` form is evaluated BEFORE the expansion, because the expansion
  // is pure and this needs an await. Bašmu's Dragon Wing Warriors is its only
  // holder: *"X times, where X = a d6 roll + 4."*
  const rolledRepeat = repeatSpec && typeof repeatSpec === "object" && repeatSpec.roll
    ? (await new Roll(repeatSpec.roll).evaluate()).total
    : null;
  // The block is chosen PER TARGET, with that target in the options: a
  // `damage.branches` predicate may ask about the defender. Brahmastra's 4x/2x
  // asks whether any of the DU's Parameters beats Karna's, and resolved once
  // here with no defender in sight every `not:target:paramVsSelf:*:gt` held,
  // so Heracles (STR A+) took the 4x the preview had shown as 2x (#206, found
  // live). The repeat count stays the declaration's: one roll per attack.
  const instancesFor = (unitId) => {
    const defender = (board.units ?? []).find((u) => u.id === unitId) ?? null;
    return instancesAgainst(ability, self, defender, attackSpec, { fallback: resolved, repeat: rolledRepeat });
  };
  const perTarget = defenders.map((t) => ({ t, specs: instancesFor(t.unitId) }));
  // One Combat Process per instance per target, INSTANCE-MAJOR within each
  // target, so the declared order reads down the chat log: a player matching
  // five cards to five sentences of Dohatsu Tenshou should find them in the
  // sheet's order. An instance that strikes ONE defender drawn at random
  // (Dainisshō's *"Hits a random enemy Unit within the Spell area"*, #353
  // reading 31) makes the order the sheet's across targets instead, each draw
  // rolled here, at the declaration, and carried to its card.
  const rows = await processRows(perTarget);
  const targetIds = rows.map((r) => r.unitId);
  // The spec each of those processes resolves under, in the same order. The
  // whole instance travels as `instanceBlock` too, because the damage step
  // reads its multiplier, base and element from a BLOCK: it read the ability's
  // top-level block, so Dohatsu Tenshou's four 0.5x sub-attacks dealt 1x with
  // no element and its 3.5x+200 BA(MAG) part dealt 1x BA(STR) (#195).
  const perProcess = rows.map((r) => r.spec);

  // WHICH RING each target stands in, carried forward from the geometry pass.
  //
  // `resolveTargets` computes a band index per target -- `shapes.mjs`'s
  // `banded` case builds a panel→band map and `toTargeted` reads it -- and
  // this line is where it used to be dropped, along with `distance` and
  // `relation`. Stage 6 of the damage pipeline is *named after* the ability
  // that needs it ("banded AoE. Nemo's Triton's Conch"), reads
  // `ctx.bandMultiplier`, and nothing in the repository has ever written that
  // field.
  //
  // Carried as a MAP rather than re-derived from the distance at the damage
  // site. The two would agree today -- both are Chebyshev from the caster --
  // but they are two answers to one question, and the geometry pass is the one
  // that actually chose these targets.
  //
  // `bandOf`, NOT `bands`: the damage block has a `bands` key of its own -- the
  // index-aligned multipliers -- and `expandInstances` spreads the block onto
  // each Process's attack, so a map called `bands` was overwritten by the list.
  // Every target then read ring 0: Triton's Conch dealt Karna, two panels out,
  // 1.5x and an 85% Deafen where the targeting had shown band 1 (#191).
  attackSpec.bandOf = Object.fromEntries(defenders.map((t) => [t.unitId, t.band ?? 0]));

  // The Hanging Gardens' activation: "If Semiramis is Attacked during this
  // period, the period... is interrupted." Declared against, not necessarily
  // hit -- fired here, at declaration, rather than after the damage step.
  // ...but never her own, which is what `interruptedByDeclaration` strips: this
  // fires a hundred lines AFTER `payAbilityPrice` started the channel, and the
  // Gardens' targeting is `{ relations: [self], includeSelf: true }`. So the
  // declaration interrupted the channel it had just begun (Ch. 46 §46.4-Z).
  const interrupted = interruptedByDeclaration(targetIds, attackerId);
  if (interrupted.length > 0) {
    const { interruptChannels } = await import("./channel.mjs");
    await interruptChannels(interrupted);
  }

  // "Whenever Jack is Attacked by an enemy Unit, and the AU is within Jack's
  // Range, Jack can Attack first INSTEAD of the opposing Unit."
  //
  // Offered after the declaration is fully paid for and before any Process
  // exists, because the pre-emption replaces the ORDER of this exchange rather
  // than any part of its cost: a pre-empted attacker has still spent its
  // attack for the Turn whether or not it survives to swing.
  if (!resume && targetIds.length > 0) {
    const preempted = await offerPreemption({
      attackerId, abilityId, placement, targetIds, board, self,
    });
    if (preempted) return { preempted: true, messageId: preempted.messageId };
  }

  // "Can be used when a Noble Phantasm is used against Mannanán." The one
  // ability in the corpus that CANCELS another Unit's resolution rather than
  // answering it, and the reason the interrupt machinery had to be generalised
  // past Command Spells (Ch. 33).
  //
  // Offered at the same moment a pre-emption is, and for the same reason: after
  // the attacker has paid in full, before any Combat Process exists. The
  // attacker still spent its Noble Phantasm — that is what "cancelled" means
  // here, and it is the whole cost of walking into her.
  if (!resume && targetIds.length > 0 && isDamagingNP(ability)) {
    const cancelled = await offerNPCancellation({
      attackerId, attacker, ability, targetIds, board, self, options,
    });
    if (cancelled) return { cancelled: true, ...cancelled };
  }

  // The rest of a declaration -- the fan-out, the cards, the events -- is
  // shared with the Ch. 21 Counter path, which needs every step of it.
  const primary = await declareProcesses({
    attackerId, attacker, ability, attackSpec, targetIds, targets, placement, board, perProcess, use,
    // A scheduled strike landing was USED at its activation: its caster phases
    // ran and `abilityUsed` was raised there (`engine/schedule.mjs`).
    declaresUse: !placement?.scheduled,
  });

  await declareAftermath({
    attackerId, attacker, ability, options, board, placement, targetIds,
    groupId: primary.groupId,
  });

  return primary;
}

/**
 * The attack spec of an aftermath: built from the aftermath's own damage block,
 * with the panels the splash caught as its area.
 *
 * Not the primary's spec with keys painted over it. `areaPanels` is what Fire
 * in a Forest (`terrainConversions`) and the Holy Grail's strike read; the
 * overlay left it holding the DU's single panel.
 *
 * @param {object} args
 * @param {object} args.attacker the actor document
 * @param {object|null} args.ability
 * @param {Set<string>|null} args.options
 * @param {{panels?: object[], units?: object[]}} args.caught the aftermath's own `resolveTargets`
 * @returns {object}
 */
export function aftermathSpecFor({ attacker, ability, options, caught, board = null }) {
  return {
    ...buildAttackSpec({ attacker, ability, abilityId: ability?.id ?? null, options, aftermath: true, board }),
    isAftermath: true,
    areaPanels: caught?.panels ?? [],
    bandOf: Object.fromEntries((caught?.units ?? []).map((t) => [t.unitId, t.band ?? 0])),
  };
}

/**
 * A second, unconditional resolution the same ability declares.
 *
 * > *"Then (regardless of whether the NP hits the DU or not), deals normal
 * > damage to all Units within a 2 panel area of Quetzalcoatl except herself and
 * > the previously targeted Unit (Base Attack (MAG) is used)..."*
 * > — Xiuhcoatl
 *
 * **Not an area attack with a hole in it.** It fires from a different anchor
 * (her, not the target), on a different base attack (MAG alone, not the
 * combined 250), at a different multiplier (1×, not 4×), and carries different
 * riders — Burn for 1◈ and NP Seal at 25%, against the primary's Burn for 2◈
 * and NP Seal outright. Four numbers, none of them shared.
 *
 * Declared BESIDE the primary rather than chained behind it, and
 * `unconditional` is why: the sheet does not wait to see what the first
 * resolution achieved, so there is nothing to wait for. Sequencing it after the
 * group would also mean holding it across every defender's reaction ladder, and
 * a splash that lands several player decisions later is not what "then" means.
 *
 * It shares the primary's `groupId`, so the two are one Combat Phase.
 *
 * @param {object} args
 * @returns {Promise<void>}
 */
async function declareAftermath({
  attackerId, attacker, ability, options, board, placement, targetIds, groupId,
}) {
  const spec = ability?.system?.aftermath ?? null;
  if (!spec?.unconditional) return;

  const self = board.units.find((u) => u.id === attackerId);
  if (!self) return;

  // The anchor of the resolution that just happened, which the splash excludes.
  const primaryTargetId = placement?.unitId ?? placement?.targetId ?? targetIds[0] ?? null;
  const caught = resolveTargets(spec.targeting, self, board, { primaryTargetId, reach: "attack" });
  if ((caught.units ?? []).length === 0) return;

  // The Hanging Gardens' *"If Semiramis is Attacked during this period, the
  // period is interrupted"*, for a Semiramis the SPLASH caught. `resolveAttack`
  // does this for the primary's targets before it declares anything; the splash
  // is declared by this function and used to skip it (#137).
  const caughtIds = caught.units.map((t) => t.unitId);
  const interrupted = interruptedByDeclaration(caughtIds, attackerId);
  if (interrupted.length > 0) {
    const { interruptChannels } = await import("./channel.mjs");
    await interruptChannels(interrupted);
  }

  await declareProcesses({
    attackerId,
    attacker,
    ability,
    // Its own spec, built from its own block. The primary's was overlaid before
    // (#136), and every key the aftermath did not restate stayed the primary's:
    // the element fraction, the Magic Resistance exemption, the area.
    attackSpec: aftermathSpecFor({ attacker, ability, options, caught, board }),
    targetIds: caughtIds,
    targets: caught,
    placement: null,
    board,
    groupId,
    // The use was declared once, by `resolveAttack`'s own call: its caster
    // phases ran and `abilityUsed` was raised there. The splash's defenders
    // still get a Combat Process, a card and the declaration events (#137).
    declaresUse: false,
  });
}



/**
 * Charge an ability's own price: its use record, its costs and its cooldown.
 *
 * Separated from the BUDGET immediately above its old home, because a Ch. 21
 * Counter pays one and not the other. A Counter costs no turn — it is a
 * reaction — but the Noble Phantasm it is declared with costs exactly what it
 * would on the counterer's own turn. Without this split a Servant could
 * answer every attack with its Noble Phantasm forever, since the cooldown is
 * the only thing most of them cost.
 *
 * `resume` is the second half of a PRE-EMPTED declaration: everything here
 * was paid when the attack was first declared, and charging it again would
 * bill a Servant twice for one attack.
 *
 * @param {object} args
 * @returns {Promise<void>}
 */
export async function payAbilityPrice({
  ability, attackerId, attacker, self, master, usage, board, resume, use = {}, rollsFailure = false,
}) {
  if (resume) return;

  // A barrier is refreshed on the way up, BEFORE the use is recorded: *"every
  // time Rho Aias is used after its first usage, its Health is restored by half
  // of its current Health"*, and `refreshShield` decides first-versus-later
  // from the same counter `recordUse` is about to increment.
  if (ability?.system?.shield) await refreshShield(ability);

  // The record every use gate reads: `oncePerTurn`, both exclusion scales and
  // the whole-match use budget. An ABILITY rule, not a turn rule, which is why
  // it moved here from beside the budget spend -- a Counter records its use and
  // pays no turn.
  if (ability) {
    await applyBatch(
      [I.recordUse(attackerId, ability.id, ability.system?.contentId ?? null)],
      "attack:declared",
    );
  }


  // Confirmation: targeting is settled and legal, so the costs are now paid.
  //
  // Plural, and resolved against each other first (Ch. 17). A cost may declare
  // that it `supersedes` another -- Karna's NP cost overwrites the 20 Health his
  // Master loses when he Acts, and the Hanging Gardens upkeep overwrites the NP
  // cost the other way -- and charging both would bill more than the rules say.
  // ...unless the ability has not happened yet.
  //
  // *"Cannot Act for 3◈ Turns... the Master only loses Health as per NP usage
  // rules ONLY WHEN HGoB SUCCESSFULLY ACTIVATES, not at the start."* Starting
  // the channel is what defers the price, so it has to be decided HERE, above
  // the charge — not in `runCasterPhases`, which does not run until the damage
  // has landed. `useSkill` has always had both halves of this and the attack
  // path had neither: the Hanging Gardens declared as an attack charged
  // Semiramis's Master the full 100 on the spot and began no channel at all
  // (Ch. 46 §46.4-Z).
  //
  // `channelStarted` and not `hasChannelPhase` alone, because a unit already
  // channelling starts nothing — and a declaration that earns no deferral pays
  // like any other.
  let channelStarted = false;
  if (ability && hasChannelPhase(ability)) {
    const { runCasterChannel } = await import("./skill-use.mjs");
    channelStarted = await runCasterChannel(ability, attacker, board);
  }

  const pending = resume || channelStarted ? [] : pendingCosts({ usage, ability, self, master, board, use });
  const { charged, superseded } = resolveCosts(pending, { payer: self });

  for (const cost of charged) await applyBatch(costIntents(cost, self), "attack:cost");
  await postCostCards(charged, { ability, self });

  // A use that may fail outright (`UseFailure`, #300), rolled once it is
  // paid for and before its clock: a failure starts none. A declaration's own
  // roll; a Counter's caller does not ask for it.
  let failed = null;
  if (rollsFailure && ability && !channelStarted) {
    const { rollUseFailure } = await import("./skill-use.mjs");
    failed = await rollUseFailure(attacker, ability, self);
  }

  // The cooldown, at the same moment as the cost and for the same reason: the
  // ability has been committed. `resolveAttack` never did this, so every Attack
  // Skill and every Noble Phantasm was infinitely reusable -- limited only by
  // the attack budget, which is a different rule.
  // `channelStarted` here for the same reason as the cost above: the clock on
  // an ability that has not gone off yet starts when it does, in
  // `completeChannel`.
  // A use ON the Cooldown leaves the clock as it was: *"using it in this way
  // does not reset Cooldown"* (Arturia's Mana Burst, #230).
  if (ability && !resume && !channelStarted && !usage?.overCooldown && !failed) {
    const plan = cooldownFor(ability, attackerId, { unit: self, use });
    // *"When either Castor or Pollux uses a Skill, the Skill enters Cooldown
    // for both of them."* Spread beside `alsoTriggered` so the shared clocks
    // and the triggered ones become the same intents.
    const clocks = [
      ...plan.cooldowns,
      ...sharedAcrossGroup(plan.cooldowns, self, board),
      ...alsoTriggered(ability, attacker),
    ];
    const intents = [
      ...clocks.map((c) => I.cooldown(c.actorId, c.abilityId, c.ticks, "set")),
      // A waived cooldown is PAID for -- Scáthach's PRS Token. Her damaging
      // Rune Spells come through this path rather than `useSkill`, so the
      // waiver has to be honoured in both places or it works for Ár and not
      // for Þurs.
      ...plan.spends.map((sp) => I.resource(sp.unitId, sp.key, sp.delta)),
    ];
    if (intents.length > 0) await applyBatch(intents, "attack:cooldown");
  }
  if (superseded.length > 0) {
    // Logged, because a Master who paid 50 where they expected 70 needs to see
    // which rule did that; a silently smaller number reads as a bug.
    await applyBatch(
      [I.log({ kind: "cost", event: "superseded", superseded, unitId: master?.id ?? self.id })],
      "attack:cost",
    );
  }

  // *"Can be used when Presence Concealment is Active, has a 50% chance of
  // deactivating Presence Concealment when used"* -- on use, before any Process
  // exists, so a broken roll sends the Attack without PC (no +100%, Block and
  // Counter open) and a held one keeps PC through it (#249 readings 9, 9b).
  // Here and not in `resolveAttack`, so a Counter declared with it rolls too.
  const held = ability ? await rollConcealmentBreak(attacker, ability, self) : null;
  return {
    keepsConcealment: Boolean(held?.kept), concealmentBroken: Boolean(held?.rolled && !held?.kept), failed, channelStarted,
  };
}
/**
 * The `attack` descriptor a Combat Process carries.
 *
 * Extracted alongside `declareProcesses` and for the same reason: a Ch. 21
 * Counter declares a real attack, so it needs a real spec, and building a
 * second one beside this would be the copy nobody updates. Every field here
 * exists because some rule reaches for it and cannot reach the ability
 * document — the comments say which.
 *
 * @param {object} args
 * @param {object} args.attacker the Actor
 * @param {object|null} args.ability
 * @param {string|null} args.abilityId
 * @param {object|null} args.options roll options for the attacker
 * @param {object} [args.placement] the declaration's placement, for a ride's own facts
 * @returns {object}
 */
/**
 * What a Riding Attack leaves for a magnitude to read.
 *
 * The DERIVED numbers are computed here rather than in the content, because the
 * expression grammar is deliberately `N * @path` and its own comment argues
 * against widening it — *"a general arithmetic evaluator here would be an
 * expression language nobody asked for, running on data from a shared
 * compendium."* So the rounding, which is a system rule (fractions always round
 * down), lives in code; the `X0%` from the sheet stays in the content as
 * `10 * @ride.x`, where a reader comparing the two will find it.
 *
 * @param {object} placement
 * @returns {{panels: number, hitCount: number, remainingMov: number, x: number, xLessOne: number}}
 */
function rideFacts(placement) {
  const remainingMov = placement.remainingMov ?? 0;
  // *"X = (the amount of remaining MOV Achilles has divided by 2)"*, rounded
  // down by CONTEXT.md's blanket rule.
  const x = Math.floor(remainingMov / 2);
  return {
    panels: placement.ridePanels,
    hitCount: placement.hitCount ?? 0,
    remainingMov,
    x,
    // *"if NP (X−1)0%"*, floored at zero: a ride with nothing left must not
    // hand out a negative buff.
    xLessOne: Math.max(0, x - 1),
  };
}

/**
 * The attack properties the attacker's own buffs contribute.
 *
 * **`attacker` here is an Actor DOCUMENT, not a snapshot.** `componentOf` eight
 * lines below reads `attacker.system.normalAttack.component`, and the `aim`
 * clause reads raw ActiveEffect documents off `attacker.effects` -- so reading
 * a projected field like `attacker.attackProperties` would find `undefined`
 * every single time and silently grant nothing. That is precisely the
 * document-for-snapshot mix-up that made `normalAttackAt` return a null element
 * for every Servant in the game, from a call site in this same function.
 *
 * @param {object} attacker an Actor document
 * @returns {Array<{property: string, value: number|boolean}>}
 */
function attackerProperties(attacker, board) {
  if (!attacker) return [];
  return unconditional(unitOf(attacker, board)?.attackProperties ?? []);
}

/**
 * The granted properties that hold whatever the attack: no predicate.
 *
 * A predicate on an `AttackProperty` is about the attack (Anastasia's
 * Watermelon: *"at a Range of 1 to 2 while inflicted with Blind"*; Arjuna's
 * Agni: Normal Attacks not made with Mana Burst), and the declaration knows no
 * defender and no Range. Read here unasked, Watermelon's Pierce reached every
 * Attack she made and Agni would have made Pashupata Fire (#234). The
 * conditional ones are decided per defender, in `attackFacts`.
 *
 * @param {Array<{property: string, value: unknown, predicate?: string[]|null}>} props
 * @returns {Array<object>}
 */
function unconditional(props) {
  return props.filter((p) => !(Array.isArray(p.predicate) && p.predicate.length));
}

/**
 * The granted properties whose predicate this attack, on this defender, meets.
 *
 * @param {object} attacker attacker snapshot
 * @param {object} defender defender snapshot
 * @param {object} facts the attack's facts so far
 * @returns {Array<object>}
 */
function conditionalGrants(attacker, defender, facts) {
  const props = (attacker?.attackProperties ?? [])
    .filter((p) => Array.isArray(p.predicate) && p.predicate.length);
  if (!props.length) return [];
  const options = rollOptionsFor({ attacker, defender, attack: facts });
  return props.filter((p) => testPredicate(p.predicate, { options }));
}

/**
 * The element, and its share, the attacker's own state grants an attack, read
 * from a unit's `attackProperties`.
 * @param {Array<{property: string, value: unknown}>} props
 * @returns {{element: string|undefined, fraction: number|undefined}}
 */
function grantedElementIn(props) {
  const element = props.find((p) => p.property === "element" && typeof p.value === "string")?.value;
  const fraction = element ? props.find((p) => p.property === "elementFraction")?.value : undefined;
  return { element, fraction: typeof fraction === "number" ? fraction : undefined };
}

/**
 * Does a buff on the attacker grant this boolean attack property?
 *
 * @param {object} attacker an Actor document
 * @param {string} property
 * @returns {boolean}
 */
function attackerGrants(attacker, property, board) {
  return attackerProperties(attacker, board).some(
    (p) => p.property === property && p.value !== false && p.value !== 0,
  );
}

/**
 * The strongest numeric value any buff contributes for this property.
 *
 * `Math.max`, because these all say "how much of the defence gets through" and
 * two sources must not multiply into near-total bypass by accident.
 *
 * @param {object} attacker an Actor document
 * @param {string} property
 * @param {number} fallback
 * @returns {number}
 */
function attackerProperty(attacker, property, fallback, board) {
  const values = attackerProperties(attacker, board)
    .filter((p) => p.property === property && typeof p.value === "number")
    .map((p) => p.value);
  return values.length > 0 ? Math.max(...values) : fallback;
}

export function buildAttackSpec({
  attacker, ability, abilityId, options, placement = null, aftermath = false, board = null,
}) {
  // The attacker as the board sees it, for the buffs it carries: every engine
  // caller passes the board it holds. With none, a lone projection, on purpose.
  const view = board ?? null;
  // The damage block THIS resolution is under: an aftermath's own, else the
  // primary's resolved for whichever behaviour fires. Reading the primary's for a
  // splash is what made it inherit the hit's element fraction and its Magic
  // Resistance exemption (#136).
  const block = damageBlockFor(ability, options, { isAftermath: aftermath });
  // A branch that does not state a key falls back to the block's own top level;
  // an aftermath is a whole second block and has nothing to fall back to.
  const topLevel = aftermath ? null : (ability?.system?.damage ?? null);
  return {
      abilityId,
      kind: ability ? abilityKind(ability) : "normal",
      // A Skill whose attack IS the Normal Attack (#206 reading 5): its kind
      // stays its own, and `rollOptionsFor` adds `attack:kind:normal` beside it.
      asNormalAttack: Boolean(ability?.system?.countsAsNormalAttack),
      // An ability the sheet CATEGORIZES as a Noble Phantasm (EMIYA's Overedge),
      // stamped on the declaration so the option set can say `attack:kind:np` from
      // the one definition (`isNPAttack`). Read from the identity builder, which
      // is the ONE place an ability's NP category is read (the pipeline got it
      // there; the options were built before it was added -- #208).
      categorizedAsNP: attackIdentityOf(ability, options).categorizedAsNP,
      // Damage only MEASURED as an attack's (#184 reading 8): Akhilleus Kosmos's
      // sidestep *"receives damage equivalent to a Normal Attack"*, and the
      // ruling is that it is not an Attack. The declaration already read it to
      // close the reaction rungs; carried here so a Clause about "damage
      // received from an Attack" can ask (`attack:plainDamage`) -- Def Dwn (A)
      // and (C) do (#223).
      plainDamage: Boolean(placement?.plainDamage),
      // Which Base Attack this uses, and whether Magic Resistance sees it at all.
      // Both are read by Magic Resistance's Instakill/Death ladder, which is
      // exempted for *"an Attack/Attack Skill/Spell/NP that deals STR damage or
      // that is not affected by Magic Resistance"* -- a property of the attack,
      // so it has to travel with the attack.
      component: componentOf(attacker, ability, options, block, view ? unitOf(attacker, view) : null),
      // Facts that do not exist until the ride has happened. Troias Tragōidia
      // reads two of them — how much MOV he had left when he used it, and how
      // many Units he actually reached — and neither can come off a document.
      ride: placement?.ridePanels !== undefined
        ? rideFacts(placement)
        : null,
      // Appendix A treats `Aim` and `Pierce` as properties of the ATTACK, and
      // `evade`/the pipeline have read both by name since they were written --
      // against a spec that carried neither, so no authored Noble Phantasm could
      // ever have one. EMIYA's Hrunting is Aim and his Caladbolg II is Pierce.
      // Declared by the ATTACK (EMIYA's Hrunting is Aim outright) or carried
      // by the ATTACKER as a buff. Appendix A §A.3 makes `Aim` an effect --
      // *"ignores Dodge and the Evade action"* -- and Nemo's Great Ram
      // Nautilus applies it to himself before swinging, so an attack spec that
      // only read the ability's own flag would have thrown the buff away.
      //
      // Read by name, exactly as `rollEvade` reads the defender's `dodge`.
      // `attacker` here is the ACTOR DOCUMENT, so `.effects` is Foundry's
      // `EmbeddedCollection` -- a Map subclass with no `.includes`. Calling it
      // threw a TypeError, and it threw on EVERY attack in the game, not only
      // one carrying `Aim`: `buildAttackSpec` runs before any target is
      // resolved, so a plain Normal Attack died here too. Found live, on a
      // Heracles swinging at nobody in particular.
      //
      // Read as effect DEFINITION ids, the way `rules/snapshot.mjs`'s
      // `activeEffectIds` reads them -- an ActiveEffect's `system.defId` is the
      // catalogue id, and the document's own `name` is the display string.
      aim: Boolean(block?.aim)
        || [...(attacker?.effects ?? [])].some(
          (e) => !e.disabled && !e.isSuppressed && (e.system?.defId ?? e.name) === "aim",
        ),
      // The ability's own damage block OR a buff on the attacker. Kiritsugu's
      // Affection of the Holy Grail (*"Applies Pierce to himself"*) and
      // Penetration (*"the Ignore Def effect and halves the effect of Invuln"*)
      // are the first buffs in the game to grant an attack property, and until
      // `AttackProperty` existed there was nowhere for them to put it -- which
      // is why the corpus had no Pierce document at all.
      pierce: Boolean(block?.pierce)
        || attackerGrants(attacker, "pierce", view),
      // *"If the NP is a 'thrown weapon', Rho Aias' Health cannot drop below
      // 1."* The shield has asked `attack:thrownWeapon` since it was written and
      // no attack ever carried it. A damage block says so; no content NP does
      // yet -- which ones throw is the author's ruling to make (Wave B).
      thrownWeapon: Boolean(block?.thrownWeapon),
      // What the attack's own phases inflict on the Unit it hits, so a Clause
      // can ask (`attack:inflicts:<id>`): Soaked adds 25 to an Attack's Freeze
      // chance, or rolls 25 alone when it has none (#258 reading 4).
      inflicts: inflictedEffectIds(ability),
      ignoresDefUp: Boolean(block?.ignoresDefUp)
        || attackerGrants(attacker, "ignoresDefUp", view),
      // How much damage SURVIVES an Invuln, for a clause that weakens it rather
      // than bypassing it. 0 is the default and reproduces total negation.
      invulnFactor: attackerProperty(attacker, "invulnFactor", 0, view),
      // The damage TYPE, carried on the attack for the same reason `component` is.
      // The pipeline has read `ctx.attack.element` at stage 0 since it was written
      // -- Fire breaks Freeze, `flamHeal` converts it -- and the attack spec never
      // carried one, so `element:` on an ability document reached the pipeline
      // only through `damageContext` and never through the predicate vocabulary.
      // Karna's Mana Burst (Flames) resists by type in both directions.
      // A Normal Attack has no ability document; its element comes from the
      // unit's own `normalAttack` spec, which `normalAttackAt` resolves.
      // `attacker` is the ACTOR DOCUMENT and `normalAttackAt` reads the SYSTEM
      // shape, so this handed it a document whose `.normalAttack` is undefined
      // and got `null` back every time. Every Servant whose ordinary swing has
      // a type has therefore been swinging with NO element: Ozymandias's Light,
      // Nemo's Water, and all four of Raikou's copies -- so no Freeze break, no
      // `flamHeal` conversion, no element-scoped resistance and no
      // `attack:element:` predicate. The same document-for-snapshot mix-up as
      // the `.effects` read above, eight lines away.
      element: block?.element ?? ability?.system?.element
        ?? (ability ? null : normalAttackAt(attacker?.system ?? attacker, null)?.element) ?? null,
      // "Fire damage (half)": how much of the total carries that element, which
      // the pipeline's stage 4b scales element-scoped modifiers by. Travels
      // BESIDE `element` at all three spec-building sites, because an element
      // that arrives without its fraction is silently a whole-element attack.
      elementFraction: block?.elementFraction
        ?? topLevel?.elementFraction
        // ...and a Normal Attack's own "(half)", from the same spec its element
        // comes from. Without it an element arrives unfractioned, which stage 4b
        // reads as a whole-element attack -- the exact silent widening the
        // comment above warns about.
        ?? (ability ? undefined : normalAttackAt(attacker?.system ?? attacker, null)?.elementFraction)
        ?? undefined,
      // Inside `damage`, where the authored key lives. A top-level fallback
      // read a key no schema declares and no content authors (#104).
      ignoresMagicResistance: Boolean(
        block?.ignoresMagicResistance,
      ),
      // *"Effect of Magic Resistance is halved"* (Agni Gandiva, #234 reading
      // 10): how much of the Resistance this attack meets, read at stage 11.
      magicResistanceFactor: typeof block?.magicResistanceFactor === "number" ? block.magicResistanceFactor : undefined,
      // *"Damage dealt is not affected by Atk Up or other damage increasing
      // effects on Ozymandias."* Narrower than `bypassModifiers`, which skips
      // the whole middle of the pipeline for both sides: this drops the
      // ATTACKER's increases and nothing else, so a Def Up on the target still
      // protects them and an Atk Dwn on him still costs him.
      ignoresAttackerIncreases: Boolean(
        block?.ignoresAttackerIncreases
        ?? topLevel?.ignoresAttackerIncreases,
      ),
      // *"This Normal Attack is not affected by effects which increase or
      // decrease Crit Damage dealt"*: the attacker's Crit DmUp and Crit DmDwn,
      // and not the DU's Crit resistance (Defender of Humanity, #328 ruling 7).
      ignoresCritDamageDealt: Boolean(block?.ignoresCritDamageDealt),
      // Per-attack RESTRICTIONS on the reaction ladder. Appendix A treats the
      // ladder as a fixed three, and Mannanán's Fragarach Counter is the first
      // attack in the corpus that narrows it: *"A Fragarach Counter cannot be
      // Blocked, and cannot be Evaded except with Dodge."* Both are properties
      // of the ATTACK, so they travel with it -- `unblockable` removes Block
      // from the rung at declaration and `evadableOnlyBy` makes the Evade roll
      // fail automatically unless the defender holds one of the named effects.
      // ...and a non-damaging ability's own Process, which names the reactions
      // it leaves: Rhongomyniad Mythos *"If this NP is not successfully
      // Evaded"*, an Evade and nothing else (#362 reading 20).
      unblockable: Boolean(block?.unblockable) || onlyReactions(ability)?.includes("block") === false,
      // *"These DUs can Evade/Block, but cannot Counter"*: Blasted Tree's
      // splash (#345). The rung closes for the hit, as Block does above.
      uncounterable: Boolean(block?.uncounterable) || onlyReactions(ability)?.includes("counter") === false,
      // A non-damaging ability's own Process lands its riders and is its user's
      // Attack, but is no successful Attack: no "damage received", no "hit"
      // (#362 Q9, ruled 2026-11-01).
      nonDamaging: Boolean(onlyReactions(ability)),
      // The attack's own *"damage dealt is reduced by 30%"* or *"deals 20% extra
      // damage"*, an ordinary damage-dealt figure summed with Atk Up at stage 4,
      // never a Total cut: Rama's Vishnu Bhuja Normal Attacks (#347 ruling 2e).
      dealtModifiers: [...(block?.dealtModifiers ?? [])],
      evadableOnlyBy: [...(block?.evadableOnlyBy ?? [])],
      // *"This NP can only be Evaded with a Luck Check (Lucky Evasion)"*
      // (Yuugao, #249 reading 23): no Evade succeeds, Dodge included, and the
      // failed Evade's own rung, Lucky Evasion, is the one way out.
      evadeOnlyByLuck: Boolean(block?.evadeOnlyByLuck),
      // *"The only way to avoid it is passing the Luck Check it imposes"*
      // (Scáthach's Gate of Skye, #204 reading 15). No Evade, Dodge, automatic
      // evasion, Substitution or concealment coin saves its target; a Block
      // still answers, and cuts the damage of a passed check.
      unavoidable: Boolean(block?.unavoidable),
      // *"If a Servant fails to shove their targeted Master out of the NP
      // area, the effect of the NP is applied to the Master (Servant unable to
      // interfere)."* The shove is still offered; a failed one is no Cover
      // (#204 reading 18).
      noCover: Boolean(block?.noCover),
      // *"If the DU Evades, its Evade Roll is increased by 3."* A penalty the
      // ability imposes, alongside the ones the attack's kind and the
      // defender's own effects impose (`evadeModifiers`).
      evadeModifier: block?.evadeModifier ?? 0,
      // *"If any Evade fails, the remaining hits cannot be Evaded."* A property
      // that spans the SIBLING Processes of one multi-hit declaration, which is
      // why it is on the attack rather than on any one Process.
      noEvadeAfterFail: Boolean(block?.noEvadeAfterFail),
      // The SCALE, carried on the attack for exactly the reasons `element` and
      // `pierce` are: three separate rules ask about it and none of them can
      // reach the ability document. Doomsday Come's isolation opens for an
      // [Anti-World] NP, its vulnerability ends on one, and its interior halves
      // that one's damage -- all three keyed on tags the attack never carried.
      npTags: [...(ability?.system?.npTags ?? [])],
      // WHICH ABILITY made this attack, by content id; none for a bare Normal
      // Attack. Arturia's DRC is *"Normal Attacks performed with Mana Burst are
      // not affected"*, and a Mana Burst is a Normal Attack by its own flag
      // (`attack:kind:normal`), so nothing could tell the two apart (#230).
      sourceContentId: ability?.system?.contentId ?? null,
      // The Rank its user chose (#374): every later step reads the ability
      // through `declaredAbility`, and a Process outlives this call.
      tier: Number.isInteger(placement?.tier) ? placement.tier : null,
      // The areas this use ends, read where its user stands at the declaration
      // (#374 reading 18): *"used within"* is a "while X", and the damage lands
      // first. Ended by `fireAttackPerformed`, once every Process is over.
      endsFields: view && ability?.system?.endsFieldsInside
        ? fieldsEndedBy(ability.system.endsFieldsInside, unitOf(attacker, view), view) : [],
      // WHAT ITS USER HELD when it was declared, by definition id: a charge
      // spent by "the next" NP is spent by an NP declared holding it, never by
      // one whose Combat Phase closes after the charge was gained (NP DmUp
      // (Round), Overcharge; #336, found live). `attack:heldAtDeclaration:<id>`.
      heldAtDeclaration: [...new Set([...(attacker?.effects ?? [])]
        .filter((e) => !e.disabled && !e.isSuppressed)
        .map((e) => e.system?.defId)
        .filter(Boolean))],
      // HOW IT IS DELIVERED, as the sheet states it: `{R}`, `{M}` or `{S}` (#281).
      // The block's own, or the ability's; a `damage.instances` entry spreads
      // its own over this per Process (`instancesAgainst`), the closest winning
      // (ruling 11). `null` is decided per defender by `attackFacts`.
      delivery: [block?.delivery, topLevel?.delivery].find(isDelivery) ?? null,
      // The Range an Attack that states no delivery is MEASURED by: its anchor's,
      // else its user's (`measuredReach`, the platform check's own).
      reach: measuredReach(
        ability?.system?.targeting?.anchor ?? null,
        view ? unitOf(attacker, view) : { range: attacker?.system?.range?.panels ?? 1 },
      ),
      // The Noble Phantasm's own RANK, beside its tags. Achilles's barrier
      // answers *"an AoE Noble Phantasm of Rank A and above"* -- a threshold on
      // the rank rather than on the scale tag, which is a different axis
      // (Ch. 28) and the one his sheet does not use.
      rank: ability?.system?.rank ?? null,
  };
}
/**
 * What one defender may answer an attack with, decided for that Unit.
 *
 * Extracted from `declareProcesses` so the two places a Process gains a
 * defender ask one reader: the declaration, and a swap that puts another Unit
 * on the attacked panel (Kawarimi, `rebindDefender`, #249). Everything here is
 * a fact about THIS defender against THIS attack; what belongs to the panel or
 * the Process (`caughtByArea`, `bandOf`, the primary target's Pierce) is not.
 *
 * @param {object} args
 * @param {string} args.attackerId
 * @param {string} args.defenderId
 * @param {object} args.attack the Process's attack spec
 * @param {boolean} args.isAoE
 * @param {object|null} args.ability the declaring ability Item
 * @param {object} args.board
 * @param {{plainDamage?: boolean, forbidReactions?: string[]}} [args.declared] the placement's own say
 * @returns {{reactionAbilities: Record<string, object[]>, forbiddenReactions: string[], defenderInert: boolean}}
 */
function defenderFields({ attackerId, defenderId, attack, isAoE, ability, board, declared = {} }) {
  return {
    // Damage only MEASURED as a Normal Attack has nothing to react to:
    // Akhilleus Kosmos's shove (#184 reading 8). No Evade, no Block, no
    // Counter, and no reaction ability offered against it.
    reactionAbilities: {
      // ...nor against a hit its DU *"cannot React to"*: Four Elements' follow-up
      // after a failed Evade closes the reaction abilities too (#328, found live).
      // ...nor against a non-damaging ability's own Process that names its
      // reactions: Rhongomyniad Mythos is Evaded and nothing else, and Medea
      // was offered Argos and Trofa against it (#362 reading 20, live).
      [defenderId]: declared.plainDamage || (declared.forbidReactions ?? []).includes("abilities")
        || onlyReactions(ability)
        ? []
        : offeredReactions(defenderId, attack, isAoE, attackerId, board),
    },
    // Presence Concealment clause 2: *"This Unit's Attacks cannot be
    // Blocked or Countered unless the DU's current AGI Rank is equal to or
    // higher than it."* Decided once, at declaration, alongside the offer --
    // the same moment and for the same reason.
    //
    // Plus whatever the ATTACK itself forbids. A Fragarach Counter *"cannot
    // be Blocked"*, and the rung is where that has to be said: the card
    // filters the buttons, and `process.advance` refuses the event, so a
    // stale card or a macro cannot Block one anyway.
    forbiddenReactions: [...new Set([
      ...concealmentRefusals(attackerId, defenderId, board),
      // An ABILITY that narrows the ladder by a rank comparison rather than
      // by naming rungs. Kiritsugu's Lethal Gunfire Suppression: *"cannot
      // be Reacted to unless the AU's AGI Rank is higher than Kiritsugu's."*
      // One boundary apart from concealment's, which is why both live in
      // `rules/concealment.mjs` rather than one being reimplemented here.
      ...agilityRefusals(ability, attackerId, defenderId, board),
      ...(attack?.unblockable ? ["block"] : []),
      ...(attack?.uncounterable ? ["counter"] : []),
      // Only its own check avoids it (#204 reading 15). Closing the rung
      // closes what follows a failed Evade too: Lucky Evasion and that
      // rung's escape. A Command Spell bought on the card still beats it
      // (ruled 2026-10-14, Q6): Escape and Teleport Servant carry the
      // defender out (`engine/command-spells.mjs#interruptsOf`).
      ...(attack?.unavoidable ? ["evade"] : []),
      // Aim *"ignores Dodge and the Evade action"*: no Evade at all,
      // while Block stays (ruled 2026-10-14, #206 §46.4-MB).
      ...(attack?.aim ? ["evade"] : []),
      // Appendix A §A.3 `Accel`: *"Opponents cannot React to this unit's
      // attacks."*
      //
      // REACT, not "counter". `combat-process.mjs#canCounter` has taken an
      // `attackerHasAccel` flag since the Counter rung was written, and
      // `engine/attack.mjs` has passed it -- so the third rung was closed
      // and the first two were not, which made Accel a strictly weaker
      // effect than the catalogue describes. Nothing noticed because no
      // content could apply it: `accel` had no effect document until now,
      // and authoring one is what put a Unit on the near side of the gap.
      //
      // Here rather than beside the counter flag because THIS is where the
      // ladder is narrowed for every other reason -- concealment, an AGI
      // comparison, an unblockable attack -- and a rung closed in two
      // places is a rung that can be reopened in one.
      ...(accelRefusals(attackerId, board) ),
      // Whatever the ATTACKER carries that takes rungs from its target:
      // Normal Presence Concealment's Hidden Strike (#103).
      ...attackerRefusals(attackerId, board),
      // ...and the rungs the DEFENDER may not take itself. Invuln's
      // "cannot Block" and the Hanging Gardens' "cannot Evade, Block" were
      // read only by the counter check, so the react rung still offered
      // them (#68).
      ...defenderRefusals(defenderId, board),
      ...(declared.plainDamage ? ["evade", "block", "counter"] : []),
      // The second Attack of Bab-ilu's passive: *"if the DU Blocked the
      // first Attack, it also has to Block the second"* (#232 reading 24).
      ...(declared.forbidReactions ?? []),
    ])],
    // A Structure takes no action at all (`rules/actions.mjs`), so it
    // answers no rung (`process.inertAnswer`). A Master's swing at a
    // Bloodmark stopped to ask the Bloodmark to Block or Evade (#188).
    defenderInert: unitActor(defenderId)?.type === "structure",
    // A reaction the defender takes without being asked: Aphotic's automatic
    // Block (#353 reading 11), read as the Process opens, after the Phase's
    // start window where Kokutendō is cast.
    forcedReaction: forcedReactionOf(defenderId, board),
  };
}

/**
 * The name of the rule that refuses a Master-Servant coin, or `null`.
 *
 * Overpower is a Servant's Attack on a Master, its refusal on the Master;
 * Underpower a Master's Attack on a Servant, its refusal on the attacking
 * Master (`rules/relationships.mjs`). Fox Spouse refuses both (#353).
 *
 * @param {object} attacker
 * @param {object} defender
 * @param {"overpower"|"underpower"} scope
 * @returns {string|null}
 */
function refusedCoin(attacker, defender, scope) {
  const pair = scope === "overpower"
    ? attacker?.kind === "servant" && defender?.kind === "master" ? defender : null
    : attacker?.kind === "master" && defender?.kind === "servant" ? attacker : null;
  const hit = (pair?.suppressions ?? []).find((s) => s.scope === scope);
  if (!hit) return null;
  // By its name, never its id (found live: "no coin (foxSpouse)").
  const source = String(hit.source ?? scope);
  return EffectRegistry.get(source)?.name ?? source;
}

/**
 * The reaction a defender takes on every Attack, unasked, or `null`.
 *
 * @param {string} defenderId
 * @param {object} [board]
 * @returns {string|null}
 */
function forcedReactionOf(defenderId, board = boardSnapshot()) {
  const defender = defenderId ? unitActor(defenderId) : null;
  if (!defender) return null;
  return (unitOf(defender, board).suppressions ?? []).find((s) => s.scope === "forcedReaction")?.reaction ?? null;
}

/**
 * Put the Unit now standing on this Process's panel in its defender's place.
 *
 * Kawarimi (#249 readings 13, 36): after a swap the Attack lands on whoever
 * stands on the attacked panel, its Range not rechecked, and that Unit reacts
 * as usual. Everything decided per defender is asked again of the one reader
 * the declaration used (`defenderFields`); what belongs to the panel or the
 * Process -- `caughtByArea`, the primary target's Pierce -- stays, and the
 * per-defender maps on the attack are re-keyed. Only at the reaction rung,
 * before anything but a free reaction has been taken. A rung key that moves
 * (`history`) is what lets the new defender answer.
 *
 * @param {object} state
 * @param {string} newId
 * @param {object} board
 * @param {{steppedIn?: boolean}} [opts] `steppedIn`: the new defender chose to
 *   take this Attack while concealed (reading 32): no coin, and PC ends with it
 * @returns {object} the rebound state
 */
function rebindDefender(state, newId, board, { steppedIn = false } = {}) {
  const oldId = state.defenderId;
  if (!oldId || oldId === newId || state.state !== "react") return state;
  const attacker = (board?.units ?? []).find((u) => u.id === state.attackerId) ?? null;
  const defender = (board?.units ?? []).find((u) => u.id === newId) ?? null;
  const ability = state.attack?.abilityId ? unitActor(state.attackerId)?.items?.get(state.attack.abilityId) ?? null : null;
  const rekey = (map) => {
    if (!map || !(oldId in map)) return map;
    const { [oldId]: v, ...rest } = map;
    return { ...rest, [newId]: v };
  };
  return {
    ...state,
    defenderId: newId,
    ...defenderFields({
      attackerId: state.attackerId, defenderId: newId, attack: state.attack, isAoE: state.isAoE,
      ability, board, declared: state.declared ?? {},
    }),
    reactionsOffered: [],
    reaction: null,
    evaded: false,
    cone: attackCone(defender, attacker),
    caughtConcealed: Boolean(state.caughtByArea && veiledFromAttacks(defender)),
    ...(steppedIn ? { steppedIn: true } : {}),
    attack: {
      ...state.attack,
      ...(state.attack?.bandOf ? { bandOf: rekey(state.attack.bandOf) } : {}),
      ...(state.attack?.platformFactors ? { platformFactors: rekey(state.attack.platformFactors) } : {}),
    },
    history: [...state.history, { state: "react", event: "rebound", detail: { from: oldId, to: newId } }],
  };
}

/**
 * Two Units trade places at the reaction rung, and the Attack goes on.
 *
 * Kawarimi (#249 readings 12-14, 32, 36, 38). The moves are forced, as every
 * engine displacement is; then every Process of this declaration still at its
 * reaction rung whose panel either Unit stood on is rebound to whoever stands
 * there now, so an area that caught both trades their Processes and each is
 * hit once. One public line names both. Never `withdrawFromAttack`, which
 * cancels a targeted Attack's siblings.
 *
 * @param {object} args
 * @param {object} args.state this Process
 * @param {object} args.message its card
 * @param {string} args.ownerId the Unit who swaps
 * @param {string} args.partnerId the Unit swapped with
 * @returns {Promise<object>} this Process, rebound
 */
async function swapIntoAttack({ state, message, ownerId, partnerId }) {
  const board = currentBoard();
  const owner = (board.units ?? []).find((u) => u.id === ownerId);
  const partner = (board.units ?? []).find((u) => u.id === partnerId);
  if (!owner?.panel || !partner?.panel || ownerId === partnerId) return state;
  const { swapPlan } = await import("../rules/swap.mjs");
  const plan = swapPlan(owner, partner, board);
  if (!plan) return state;

  const ownerFrom = owner.panel;
  const partnerFrom = (partner.panels ?? []).length > 0 ? partner.panels : [partner.panel];
  await applyBatch([I.move(ownerId, [plan.mover], true), I.move(partnerId, [plan.partner], true)], "swap");
  if (plan.knockback.length > 0) {
    const { displacePlan } = await import("./movement-hooks.mjs");
    await displacePlan(plan.knockback);
  }

  const after = currentBoard();
  const standsOn = (panel) => {
    const key = `${panel?.i},${panel?.j}`;
    if (`${ownerFrom.i},${ownerFrom.j}` === key) return partnerId;
    if (partnerFrom.some((p) => `${p.i},${p.j}` === key)) return ownerId;
    return null;
  };
  // Concealed and stepping in for an ally (reading 32): she takes the Attack,
  // with no coin, and PC ends with this Process.
  const stepsIn = (newId) => newId === ownerId && isConcealed((after.units ?? []).find((u) => u.id === ownerId));

  const { shownName } = await import("./public-identity.mjs");
  // The card remembers its defender's public name; a rebound card names the new one.
  const retitle = async (m, newId) => {
    await m.setFlag("fgt", "defenderId", newId);
    await m.setFlag("fgt", "names", { ...(m.getFlag("fgt", "names") ?? {}), defender: shownName(unitActor(newId), after) });
  };

  let mine = state;
  const others = siblingMessages(state).filter((m) => m.id !== message.id);
  for (const m of [message, ...others]) {
    const theirs = m.id === message.id ? state : process.deserialize(m.getFlag("fgt", "process"));
    if (theirs?.state !== "react" || theirs.attackerId !== state.attackerId) continue;
    // This Process's own defender is the partner's whatever its panel says: a
    // targeted Attack keeps no panel of its own before #249's declarations.
    const newId = standsOn(theirs.panel) ?? (m.id === message.id ? (state.defenderId === ownerId ? partnerId : ownerId) : null);
    if (!newId || newId === theirs.defenderId) continue;
    const rebound = rebindDefender(theirs, newId, after, { steppedIn: stepsIn(newId) });
    await retitle(m, newId);
    if (m.id === message.id) { mine = rebound; continue; }
    await m.setFlag("fgt", "process", process.serialize(rebound));
    await updateAttackCard(m, rebound);
  }

  await ChatMessage.create({
    content: `<p>${game.i18n.format("FGT.Swap.Traded", {
      a: foundry.utils.escapeHTML(shownName(unitActor(ownerId), after)),
      b: foundry.utils.escapeHTML(shownName(unitActor(partnerId), after)),
    })}</p>`,
  });
  return mine;
}

/**
 * Turn resolved targets into live Combat Processes: one per defender, each with
 * its reaction offer, its card, its flags and its events.
 *
 * Extracted from `resolveAttack` so the **Counter** path can use it too. A
 * counter needs every one of these steps — the fan-out, the per-defender
 * reaction offer, the concealment refusals, `attackDeclared`, `attacked`, the
 * caster phases, `abilityUsed` and the ladder-collapse flag — and a second copy
 * would be the one nobody updates. This file has been bitten by exactly that
 * twice: `resolveAttack` kept no use record, and an attack's rider phases
 * ignored `target`.
 *
 * What deliberately did NOT move is the budget spend. It stays in
 * `resolveAttack`, above this call, so a Counter does not *skip* paying for a
 * turn — the payment is not on its path at all.
 *
 * @param {object} args
 * @param {string} args.attackerId
 * @param {object} args.attacker the Actor
 * @param {object|null} args.ability
 * @param {object} args.attackSpec
 * @param {string[]} args.targetIds
 * @param {object} args.targets the resolved target set
 * @param {object|null} args.placement
 * @param {object} args.board
 * @param {boolean} [args.isCounter] Ch. 21: this declaration answers an attack
 * @param {string|null} [args.requiredTargetId] the unit the Counter was aimed at
 * @param {number} [args.counterDepth]
 * @param {boolean} [args.declaresUse] false for an aftermath, which resolves inside a
 *   declaration `resolveAttack` already made: no second pass of the caster phases, no
 *   second `abilityUsed` (#137)
 * @returns {Promise<{groupId: string, processes: Array<{messageId: string, state: object}>, messageId: string, state: object}>}
 */
async function declareProcesses({
  attackerId, attacker, ability, attackSpec, targetIds, targets, placement, board,
  isCounter = false, requiredTargetId = null, counterDepth = 0, groupId = null,
  perProcess = null, declaresUse = true, use = null,
}) {
  // Ch. 21's flag, folded into the ATTACK rather than only onto the Process
  // state. `rules/options.mjs` emits `attack:isCounter` from the attack spec,
  // which is what travels into the damage context, the card and every
  // predicate -- and Avenger's counter bonus is the first clause to ask.
  // Carried on the state too, which is where `mayCounterAgain` reads it.
  const counterSpec = isCounter ? { ...attackSpec, isCounter: true } : attackSpec;
  // A field this use spends ends FIRST (`endExpendedFields`): before any
  // Process is declared, so none resolves under it, and a Unit it took with it
  // is no longer a defender.
  if (ability && declaresUse && !isCounter) {
    const { endExpendedFields } = await import("./skill-use.mjs");
    if (await endExpendedFields(ability)) {
      board = currentBoard();
      const standing = new Set((board.units ?? []).map((u) => u.id));
      targetIds = targetIds.filter((id) => standing.has(id));
    }
  }
  // Who this declaration caught at a platform's area tier (*"Quetz receives 50%
  // Total Damage"*), recorded per defender the way `bands` is: the resolver is
  // what knew the occupant was caught by an AREA, which `state.isAoE` cannot say
  // for an area that catches one Unit.
  const platformFactors = platformFactorsOf(targets);
  const caughtConcealed = new Set((targets?.units ?? []).filter((t) => t.concealedAoE).map((t) => t.unitId));
  const caughtByArea = new Set((targets?.units ?? []).filter((t) => t.caughtByArea).map((t) => t.unitId));
  const unseenByAttacker = new Set((targets?.units ?? []).filter((t) => t.unseen).map((t) => t.unitId));
  const heldStruck = new Set((targets?.units ?? []).filter((t) => t.heldStruck).map((t) => t.unitId));
  const spec = Object.keys(platformFactors).length > 0 ? { ...counterSpec, platformFactors } : counterSpec;

  // A resolution that caught no units is still a resolution — a ground-placed
  // non-damaging NP has a shape and no defenders — so it keeps its single
  // null-defender process rather than becoming an empty fan-out.
  // "Has the Pierce effect ON THE TARGETED UNIT" -- the anchor of the area, not
  // everyone in it. Pierce ignores Invuln and the Block action, so spreading it
  // across the splash would hand the Noble Phantasm a property the sheet gives
  // to one panel.
  const primaryId = attackSpec.pierce && ability?.system?.damage?.pierceOn === "primary"
    ? (placement?.unitId ?? placement?.targetId ?? null)
    : null;
  // The start of the Combat Phase for an Attack aimed at a guarded Master
  // (#181): case 2 changes the target to the adjacent guard, case 3 lets a
  // guard within 2 step in on an Agility Check. Only a TARGETED Attack -- the
  // Master is the anchor -- and never a Counter, which has Ch. 21's own
  // redirect. Case 1 was refused at targeting.
  const aimedAt = targets?.anchor?.unitId ?? placement?.unitId ?? null;
  /** The Master a guard took the Attack from: still involved in the Phase. */
  let guardedMasterId = null;
  if (!isCounter && targetIds.length === 1 && aimedAt === targetIds[0]) {
    const { guardMasterTarget } = await import("./master-guard.mjs");
    const guardId = await guardMasterTarget({ attackerId, targetId: targetIds[0] });
    if (guardId) {
      guardedMasterId = targetIds[0];
      targetIds = [guardId];
    }
  }
  // An [Anti-World] Noble Phantasm breaking Doomsday Come: *"all Units within
  // it receive the damage from that NP"* (ruled 2026-10-04, #180 reading 7).
  // Every Unit inside at THIS moment, each in its own Combat Process -- an area
  // attack, with its reactions and the NP's riders -- and never the user. A
  // target inside is hit once. Cover is not the breaking's: those it adds are
  // marked, and the group remembers whether the NP was an area of its own.
  /** @type {Set<string>} */
  let caughtByBreaking = new Set();
  const ownAoE = new Set(targetIds).size > 1;
  if (!isCounter && attackSpec.kind === "np" && (attackSpec.npTags ?? []).length > 0) {
    const { breakingCatch } = await import("../rules/bounded-fields.mjs");
    const extra = breakingCatch(currentBoard(), {
      attackerId, npTags: attackSpec.npTags, targetIds, areaPanels: targets?.panels ?? [],
    });
    caughtByBreaking = new Set(extra);
    targetIds = [...targetIds, ...extra];
  }
  const states = targetIds.length > 0
    ? process.beginFanOut({
      attackerId,
      targetIds,
      attack: spec,
      // DISTINCT defenders, not processes. Overedge's two swings are two
      // processes against one Unit and are not an area attack; deriving it from
      // the process count would have flipped `attack:isAoE` on for them and
      // suppressed the defender's facing change into the bargain.
      isAoE: new Set(targetIds).size > 1,
      // Ch. 21: a Combat Phase is the declaration PLUS its counters, and
      // `fireCombatPhaseEnd` counts unfinished siblings by group. A Counter
      // therefore inherits the parent's group rather than minting its own, or
      // the phase would end while the counter was still resolving. `null` on an
      // ordinary declaration, which mints one.
      groupId,
      // Ch. 21. Null on an ordinary declaration; set on every process of a
      // Counter's fan-out, so a bystander it caught cannot counter it in turn
      // unless `fgt.counterChain` says so.
      isCounter, requiredTargetId, counterDepth,
    }).map((state, index) => {
      // The per-instance overrides, folded into this process's own attack spec.
      // `kind` is the field that costs something: the first four instances of
      // Dohatsu Tenshou emit `attack:kind:normal` and the fifth
      // `attack:kind:np`, from ONE declaration -- which decides whether the
      // `Raikou` buff pays out four times or none, whether Magic Resistance
      // reads the MAG portion as a Noble Phantasm, and which half of every
      // `[normal, vsNP]` table pair the defender gets.
      const instance = perProcess?.[index] ?? null;
      const withBreaking = caughtByBreaking.size > 0
        ? { ...state, breaking: { ownAoE }, ...(caughtByBreaking.has(state.defenderId) ? { caughtByBreaking: true } : {}) }
        : state;
      // Where the attack comes from, as the defender stands NOW (#184): the
      // Evade and the Heel both read this, and the defender turns to face the
      // attacker only after the damage, so neither may read the turned facing.
      const coneBoard = board ?? currentBoard();
      const coneOfDefender = attackCone(
        (coneBoard?.units ?? []).find((u) => u.id === withBreaking.defenderId) ?? null,
        (coneBoard?.units ?? []).find((u) => u.id === attackerId) ?? null,
      );
      const withCone = { ...withBreaking, cone: coneOfDefender };
      // Caught by the shape while concealed (#185): an area that holds Jack
      // alone is still an AoE Attack for Presence Concealment's coin, though
      // `isAoE` -- distinct defenders -- is false for it.
      if (caughtConcealed.has(withCone.defenderId)) withCone.caughtConcealed = true;
      // Its card waits for the coin, on the attacker's side (#381).
      if (unseenByAttacker.has(withCone.defenderId)) withCone.unseenByAttacker = true;
      // What the use did, one record per Process, saved with it (#320, Q18):
      // the declaration's commit facts, and this Process's own landings later.
      withCone.use = structuredClone(use ?? emptyUseRecord({ abilityId: ability?.id ?? null, unitId: attackerId }));
      if (caughtByArea.has(withCone.defenderId)) withCone.caughtByArea = true;
      // How many Units the declaration caught, for a clause counted on them:
      // Defender of Humanity's *"Total damage dealt is reduced by 10% for every
      // Unit within the Attack area"* (#328 ruling 7).
      withCone.areaCount = new Set(targetIds).size;
      if (guardedMasterId) withCone.guardedMasterId = guardedMasterId;
      const withInstance = instance
        ? { ...withCone, attack: { ...withCone.attack, ...instance } }
        : withCone;
      return primaryId === null
        ? withInstance
        : {
          ...withInstance,
          attack: { ...withInstance.attack, pierce: withInstance.defenderId === primaryId },
        };
    })
    : [process.begin({
      attackerId, defenderId: null, attack: spec,
      isCounter, requiredTargetId, counterDepth,
    })];

  // "At the start of a Combat Phase, Mannanán can remove 1 Fragarach Token from
  // herself, her Crit Chance is increased by 30% for that Combat Phase."
  //
  // Offered to BOTH sides and before any card exists, because the buff has to
  // be standing when the crit coin is flipped -- and because the window is "a
  // Combat Phase", not "a Combat Phase you declared": she crits when she
  // counters too. `offerOptionalCosts` is idempotent per `groupId`, so the
  // Ch. 21 Counter that shares this group does not ask again.
  {
    const { offerOptionalCosts } = await import("./optional-costs.mjs");
    await offerOptionalCosts({
      unitIds: [attackerId, ...states.map((s2) => s2.defenderId)],
      timing: COMBAT_PHASE_START_WINDOW,
      groupId: states[0]?.groupId ?? null,
    });
  }

  // The declaration window (ruled 2026-10-17, #241): after targeting, before
  // any Process exists, the attacker's Masters may boost the attack -- Noble
  // Phantasm Max, Damage Up, the NP damage Essences -- and every Process starts
  // with what they bought. Offered on each defender's card, a boost reached one
  // target of an area NP. Not for damage only measured as an attack.
  const { openDeclarationWindow, carryDeclarationBoosts } = await import("./declaration-window.mjs");
  const boostWindow = placement?.plainDamage ? null : await openDeclarationWindow({
    attackerId, attack: spec, abilityName: ability?.name ?? game.i18n.localize("FGT.Chat.NormalAttack"), // fgt-name-ok: the attacker's own Masters' window
  });

  // AN EMPTY AIM (#381). Said alike whether the area holds nobody or a Unit its
  // user cannot see, or the line would tell them which. With nobody in it, the
  // use is over: paid, its clock started, its Attack spent, and a Phase closed.
  if (targets?.emptyAim) {
    const closed = targetIds.length === 0
      ? { ...states[0], state: "done", groupId: states[0].groupId ?? foundry.utils.randomID() }
      : null;
    // One line either way: the Phase a close needs rides on it, unseen.
    await postEmptyAim(attacker, ability, closed);
    if (closed) {
      await fireCombatPhaseEnd(closed);
      await endConcealmentAfterAttack(closed);
      return { groupId: closed.groupId, processes: [] };
    }
  }

  const placementSays = {
    plainDamage: Boolean(placement?.plainDamage),
    forbidReactions: [...(placement?.forbidReactions ?? [])],
  };
  /** @type {Array<{messageId: string, state: object}>} */
  const processes = [];
  // Who this declaration attacked, recorded once each on their Turn Record.
  const attackedByRecorded = new Set();
  // The board as the Phase's start left it: a defender's own window was cast
  // after the declaration read its board, and what it cast decides the rungs.
  // Kokutendō at the start of the Combat Phase put Aphotic on Tamamo, and the
  // Process still offered her Evade and asked her to react (found live, #353).
  let live = boardSnapshot();
  // A sheet that strikes in order (Dainisshō's hits, #353 reading 31) is
  // declared one strike at a time: the next is drawn and declared once every
  // Process before it is done, among the Units still standing
  // (`advanceDrawnHits`). fgt-scan: drawn-hits-in-sequence
  const batches = strikeBatches(states);
  const inSequence = batches.length > 1;
  const standing = (id) => Boolean(unitActor(id)) && !unitActor(id).system?.defeated;
  /**
   * Declare one Process: its card, its first rung, its events.
   *
   * @param {object} drawnFrom the Process as the fan-out built it
   * @returns {Promise<boolean>} whether it struck anybody
   */
  const declareOne = async (drawnFrom) => {
    const bound = inSequence ? await drawHit(drawnFrom, standing) : drawnFrom;
    if (!bound) return false;
    // Rebound to the Unit the die chose: what the fan-out derived per defender.
    const declared = bound.defenderId === drawnFrom.defenderId ? bound : {
      ...bound,
      cone: attackCone(
        (live?.units ?? []).find((u) => u.id === bound.defenderId) ?? null,
        (live?.units ?? []).find((u) => u.id === attackerId) ?? null,
      ),
      caughtConcealed: caughtConcealed.has(bound.defenderId) || undefined,
      unseenByAttacker: unseenByAttacker.has(bound.defenderId) || undefined,
      caughtByArea: caughtByArea.has(bound.defenderId) || undefined,
      // Held in a Bug Space: no Evade or Block, no reaction at all (#385 reading 40).
      ...(heldStruck.has(bound.defenderId) ? { forbiddenReactions: ["block", "evade", "counter", "luck"], reactionAbilities: { [bound.defenderId]: [] } } : {}),
    };
    const state = carryDeclarationBoosts(declared, boostWindow);
    // What this defender could answer with, beyond Block and Evade. Recorded on
    // the state because `pendingPrompt` is pure and cannot read documents, and
    // recorded ONCE at creation because the offer is decided by the moment the
    // attack is declared (Ch. 17).
    const withReactions = state.defenderId
      ? {
        ...state,
        ...defenderFields({
          attackerId: state.attackerId, defenderId: state.defenderId, attack: state.attack, isAoE: state.isAoE,
          ability, board: live, declared: placementSays,
        }),
        // What the placement said, kept so a swap can ask `defenderFields` again.
        declared: placementSays,
        // The panel this Process strikes (#249 reading 13): a swap rebinds it
        // to whoever stands there.
        panel: (board?.units ?? []).find((u) => u.id === state.defenderId)?.panel ?? null,
      }
      : state;
    // A weak point the attacker may aim at (Ch. 45). Offered here, at
    // declaration, because the sheet says the attacker states it "during its
    // Attack" -- and because what it forbids (a Block) has to be settled before
    // the defender is shown their rung.
    // Not of a Unit its attacker cannot see: the question would name it (#381).
    const offered = withReactions.unseenByAttacker ? withReactions : await offerWeakPoint(withReactions, { board });
    // Aimed at an object, the defender's reactions are asked again: what
    // answers only such an Attack is offered now (Substitution, #323).
    const aimed = offered.aimedAt && !withReactions.aimedAt
      ? { ...offered, reactionAbilities: { ...offered.reactionAbilities,
        [offered.defenderId]: offeredReactions(offered.defenderId, offered.attack, offered.isAoE, offered.attackerId, board) } }
      : offered;
    // Step 1.5 -- the MISS CHECK (Ch. 21). Rolled only when something can
    // actually cause a miss, so an ordinary attack neither rolls a die nor
    // writes a log line it would then have to explain.
    //
    // A miss ENDS the Process here: the card is still rendered, because a swing
    // that vanished with no card at all reads as the interface losing the
    // attack rather than as the rule it is.
    // The BOARD-derived attacker, not `unitSnapshot(attacker)`: the miss ladder
    // asks about Skills through roll options, and only the full projection
    // carries everything those options are built from.
    const advanced = await runMissCheck(
      process.advance(aimed, "done"),
      unitOf(attacker, board),
      board,
    );
    const target = targets.units.find((t) => t.unitId === advanced.defenderId);
    const message = await renderAttackCard({
      state: advanced,
      attacker,
      ability,
      targets: target ? [target] : [],
    });

    // A defender with no Luck, no Command Spells and no automatic evasion has
    // exactly one possible outcome at every rung past step 2, so the whole
    // ladder collapses into a single prompt (Ch. 21). Asked per defender,
    // because one of four may collapse while the others do not.
    const defenderDoc = unitActor(advanced.defenderId);
    const collapse = defenderDoc ? process.laddersCollapse(unitOf(defenderDoc, board)) : true;

    await message.setFlag("fgt", "process", process.serialize(advanced));
    await message.setFlag("fgt", "collapse", collapse);
    processes.push({ messageId: message.id, state: advanced });

    // WHICH ability attacked this Unit, on its Turn Record. The Hanging
    // Gardens' boarding relief asks *"on the same Turn it was Attacked by
    // Dragon Wing Warriors"*, and nothing recorded it (#68). An Ability's
    // attack only: a Normal Attack names no ability to be relieved by.
    const attackerAbility = ability?.system?.contentId ?? null;
    if (attackerAbility && defenderDoc && !attackedByRecorded.has(defenderDoc.id)) {
      attackedByRecorded.add(defenderDoc.id);
      const prior = roundRecordOf(defenderDoc).attackedBy ?? [];
      await applyBatch(
        [I.markRoundState(defenderDoc.id, { attackedBy: [...new Set([...prior, attackerAbility])] })],
        "attack:attackedBy",
      );
    }

    // A rung with no options on it cannot be answered, so nobody would ever
    // advance this Process. `advanceAttack` has a loop that drives through
    // every state needing no human input, but it only runs AFTER an event --
    // and a Process that arrives at its first rung already unanswerable never
    // gets one.
    //
    // Reachable for the first time with Kiritsugu's Lethal Gunfire Suppression:
    // *"cannot be Reacted to unless the AU's AGI Rank is higher than
    // Kiritsugu's"* refuses Block, Counter AND Evade together, where every
    // earlier `ForbidReaction` in the corpus took at most two of the three. The
    // shot's card appeared with an empty button row and sat there for ever.
    //
    // `nothing` rather than a bespoke event: no reaction WAS taken, which is
    // precisely what that rung's "Do nothing" means.
    // ...and a Unit that is only the subject of its own ability, which does it
    // no harm, has nothing to react to (§46.4-CK).
    const ownSubject = advanced.defenderId && advanced.defenderId === advanced.attackerId && harmlessToSelf(ability);
    // A swing that MISSED (step 1.5) is over: its one legal event is `done`,
    // which closes it and ends its Combat Phase. The guard below sent it
    // `nothing`, an illegal transition, so every Blind or Drowning miss threw at
    // the declaration and its Phase never ended (#232, found live: Karna under
    // Drowning).
    // A defender whose reaction is fixed answers it: Aphotic's automatic Block
    // (#353 reading 11), never this rung's "Do nothing".
    const forced = ownSubject ? null : process.forcedAnswer(advanced);
    if (advanced.state === "missed") {
      await advanceAttack({ messageId: message.id, event: "done" });
    } else if (forced) {
      await advanceAttack({ messageId: message.id, event: forced });
    } else if (!process.pendingPrompt(advanced) || ownSubject) {
      await advanceAttack({ messageId: message.id, event: "nothing" });
    }

    // §E.3's `attackDeclared`, raised for the first time. It is the moment
    // EMIYA's Kanshou & Bakuya asks about -- "used when EMIYA performs a Normal
    // Attack at a Range of 2 or lower" -- which is a question about the SWING
    // rather than about whether it landed, so `damageStepEnd` would be the
    // wrong rung: a Servant who projected the swords and then missed still
    // projected them.
    await fireAttackDeclared(advanced);
    // ...and the mirror on the defender, which nothing raised before. A Unit
    // that is about to be hit may have something to say about it -- a Kagome
    // Spirit vanishes rather than take a Light attack.
    await fireAttacked(advanced);
    return true;
  };
  /**
   * Declare one strike of the sheet's order, saying so when nobody is left.
   * @param {object[]} batch
   * @returns {Promise<void>}
   */
  const declareBatch = async (batch) => {
    let struck = false;
    for (const declared of batch) struck = (await declareOne(declared)) || struck;
    if (struck || !inSequence) return;
    const hit = (batch[0].attack?.instanceIndex ?? 0) + 1;
    await ChatMessage.create({
      content: `<div class="fgt-card"><p>${game.i18n.format("FGT.Card.DrawnNone", {
        ability: foundry.utils.escapeHTML(ability ? shownAbility(ability) : game.i18n.localize("FGT.Chat.NormalAttack")),
        hit,
      })}</p></div>`,
    });
  };
  const queued = inSequence
    ? {
      batches: batches.slice(1), busy: true,
      // A later strike reads the board its earlier ones left.
      declareBatch: async (batch) => {
        board = currentBoard();
        live = boardSnapshot();
        await declareBatch(batch);
      },
    }
    : null;
  if (queued) drawnHits.set(states[0].groupId, queued);
  await declareBatch(batches[0]);

  // Everything the ability does to its USER, which the Combat Process has no
  // rung for: spending a Resource, opening a bounded field, conjuring a squad,
  // asking the player a question. A Noble Phantasm silently did none of it --
  // Unlimited Blade Works consumed no Aria and created no Reality Marble while
  // charging its Master in full.
  //
  // Only when this resolution DECLARES the use. An aftermath is a second
  // resolution inside one declaration, so a second pass here ran the caster
  // phases twice -- Xiuhcoatl's `zone` painted Burning twice -- and raised
  // `abilityUsed` twice (#137, the shape of §46.4-X).
  if (ability && declaresUse) {
    const { runCasterPhases, postCard } = await import("./skill-use.mjs");
    // The ride's own facts travel with the caster phases, because Troias
    // Tragōidia's Agility restore is "X" and X is how much movement he had
    // left -- a number that does not exist on any document.
    const casterApplied = await runCasterPhases(ability, attacker, board, {
      ...(attackSpec.ride ? { ride: attackSpec.ride } : {}),
      // The panels this attack actually resolved against, for a `zone` phase
      // that paints *"the NP area"* rather than a shape of its own. Pyramid
      // Drop is the first: *"the NP area becomes 'Day' for 2 ticks"* -- the
      // same 5x5 the damage just went through, wherever the player put it.
      // Recomputing it from the caster would paint a square around HIM, which
      // for a Range-5 strike is the wrong square.
      areaPanels: targets.panels ?? [],
    });
    // ...and what they did, on a card of their own (#204 LK, ruled
    // 2026-10-14). The Skill path posted these lines and this one dropped
    // them, so Troias Tragōidia's Agility restore was seen by nobody.
    // A held removal is news too: Haradhanu Janaka's cleanse reaching only an
    // Unremovable Curse posted nothing (#348, live).
    if ((casterApplied ?? []).some((a) => ["applied", "failed"].includes(a.summary?.outcome))) {
      await postCard(attacker, ability, [], casterApplied);
    }
  }

  // The event two of EMIYA's passives listen for. On the ATTACK path as well as
  // the Skill path, because a Projection Noble Phantasm is a Thaumaturgy Spell
  // by his own sheet's note -- and firing it in only one place is exactly how
  // `abilitiesUsed` came to be recorded by half the game.
  if (ability && declaresUse) {
    const { fireAbilityUsed, postCard: postUsedCard } = await import("./skill-use.mjs");
    // ...and what its handlers did is said, as the Skill path says it: Arondight
    // spending For Someone's Glory for the rest of the game was a log entry no
    // card printed (MO.lancelot, found live 2026-11-13).
    const used = await fireAbilityUsed(attacker, ability, { involvedIds: targetIds });
    if ((used ?? []).length > 0) await postUsedCard(attacker, ability, [], used);
  }
  // An Attack resets a form's grown Range (#323 reading 19).
  if (declaresUse && attacker?.system?.formTaken) {
    const { resetFormRange } = await import("./form-range.mjs");
    await resetFormRange(attacker.id);
  }

  if (queued) {
    queued.busy = false;
    await advanceDrawnHits(states[0].groupId);
  }

  return {
    groupId: states[0].groupId,
    processes,
    // The first process, for callers that predate the fan-out.
    messageId: processes[0]?.messageId ?? null,
    state: processes[0]?.state ?? null,
  };
}

/**
 * The strikes a declaration has still to make, by its group (#353 reading 31):
 * the batches left and the declaring run's own way to declare them. In memory,
 * as the declaring run is: a reload loses both alike.
 *
 * @type {Map<string, {batches: object[][], busy: boolean, declareBatch: (batch: object[]) => Promise<void>}>}
 */
const drawnHits = new Map();

/**
 * Has this group strikes still to make? Its Combat Phase is not over until it has made them.
 * @param {string|null} groupId
 * @returns {boolean}
 */
export function drawnHitsPending(groupId) {
  return Boolean(groupId) && drawnHits.has(groupId);
}

/**
 * Make a group's next strike once every Process before it is done, and end its
 * Combat Phase after the last.
 *
 * @param {string|null} groupId
 * @returns {Promise<void>}
 */
async function advanceDrawnHits(groupId) {
  const queued = groupId ? drawnHits.get(groupId) : null;
  if (!queued || queued.busy) return;
  const siblings = phaseMessages(groupId);
  if (siblings.some((m) => !process.isComplete(process.deserialize(m.getFlag("fgt", "process"))))) return;
  const batch = queued.batches.shift();
  if (!batch) {
    drawnHits.delete(groupId);
    const last = siblings[siblings.length - 1];
    if (last) await fireCombatPhaseEnd(process.deserialize(last.getFlag("fgt", "process")));
    return;
  }
  queued.busy = true;
  try {
    await queued.declareBatch(batch);
  } finally {
    queued.busy = false;
  }
  await advanceDrawnHits(groupId);
}

/**
 * The rungs being answered right now: `messageId:history:state` → the answer in flight.
 *
 * A Process stores its next rung only once the answer has run -- a question, a
 * roll, a write later -- so for that whole time the card still shows the rung
 * it was answering. A second press of it (the GM's card and the player's both
 * carry the button; a reaction timeout firing while the player's own answer is
 * running) read that rung and ran it again: Kiritsugu's Return Fire was
 * declared twice, and a Normal Attack dealt its damage twice. The first press
 * claims the rung here, in memory, before anything awaits, and a second waits
 * for it and does nothing (the check-then-act lesson).
 *
 * @type {Map<string, Promise<object>>}
 */
const answering = new Map();

/**
 * Advance a waiting Combat Process by one human decision.
 *
 * Once per rung: a press of a rung that is already being answered waits for
 * that answer and returns its state, running nothing. A call with no question
 * pending -- the engine resuming the Process itself, after a Command Spell
 * interrupt or a self-driving declaration -- is not an answer and claims nothing.
 *
 * @param {object} args
 * @param {string} args.messageId
 * @param {string} args.event  the ladder event: `"evade"`, `"success"`, `"declined"`, …
 * @returns {Promise<object>} the new state
 */
export async function advanceAttack(args) {
  const message = game.messages.get(args.messageId);
  if (!message) throw new Error(`FGT | Unknown attack message ${args.messageId}`);
  const read = process.deserialize(message.getFlag("fgt", "process"));
  const asked = Boolean(process.pendingPrompt(read));
  // The same rung pressed twice: the second waits for the first and runs
  // nothing. Claimed BEFORE anything awaits.
  const rung = `${args.messageId}:${read.history?.length ?? 0}:${read.state}`;
  if (asked && answering.has(rung)) return answering.get(rung);

  // ...and ONE driver per Process at a time, whatever it was asked. A Process
  // stores its state only when its run ends, so a run held at a question (a
  // prevention Luck Check, a Command Spell window) leaves its card at the rung
  // it is answering, and a timeout re-armed meanwhile answered that rung again
  // from the stale read: A Tale for Somebody's Sake hit a Drake it had already
  // defeated a second time, 699 and then 1070 (#247, live). Queued behind the
  // run, and the state read again AFTER it.
  const run = serialized(args.messageId, async () => {
    const state = process.deserialize(message.getFlag("fgt", "process"));
    // An answer to a rung the Process has since left answers nothing: the run
    // it waited for moved past it. A late timeout threw an illegal transition.
    if (asked && `${args.messageId}:${state.history?.length ?? 0}:${state.state}` !== rung) return state;
    // ...and the engine resuming a Process (a Command Spell's interrupt) that
    // the run it queued behind already drove on has nothing left to drive.
    if (!asked && (process.pendingPrompt(state) || process.isComplete(state))) return state;
    return answerRung(args, message, state);
  });
  if (asked) {
    answering.set(rung, run);
    run.finally(() => answering.delete(rung)).catch(() => null);
  }
  return run;
}

/** The run each Process is in the middle of, by message. */
const driving = new Map();

/**
 * Run `fn` once nothing else is driving this Process: calls for one message
 * queue, calls for different messages run side by side (a fan-out's siblings
 * wait on each other at their own rungs, never on this lock).
 *
 * @template T
 * @param {string} messageId
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
export function serialized(messageId, fn) {
  const prior = driving.get(messageId) ?? Promise.resolve();
  const run = prior.catch(() => null).then(fn);
  const settled = run.catch(() => null);
  driving.set(messageId, settled);
  settled.then(() => { if (driving.get(messageId) === settled) driving.delete(messageId); });
  return run;
}

/**
 * @param {object} args as {@link advanceAttack}
 * @param {object} message the Process's chat message
 * @param {object} read the state as read when the press arrived
 * @returns {Promise<object>} the new state
 */
async function answerRung({ event, abilityId = null, placement = null }, message, read) {
  let state = read;
  // Leaving an Attack is what a reaction ability does, never a button: a
  // sibling of a cancelled Attack is withdrawn by `withdrawFromAttack`, which
  // marks it first. A press of the bare event is refused.
  if (event === "withdraw" && !state.withdrawnBy) return state;

  // A reaction ABILITY is used before the ladder moves on, and what it did then
  // shapes the rungs below: Medea's Trofa applies an AutoSucceed on Evade, and
  // Argos applies Def Up that the damage pipeline reads a moment later. So it
  // resolves here rather than being recorded and applied afterwards.
  const reactionAbilityId = abilityFromOption(event);
  if (state.state === "react" && reactionAbilityId) {
    const defender = unitActor(state.defenderId);
    // The ability may belong to somebody else entirely -- Rho Aias is projected
    // by a third party standing up to three panels away -- so the owner is read
    // off the offer rather than assumed to be the defender.
    const offer = (state.reactionAbilities?.[state.defenderId] ?? [])
      .find((a) => a.id === reactionAbilityId) ?? null;
    const owner = unitActor(offer?.ownerId ?? state.defenderId) ?? defender;
    const used = owner?.items?.get(reactionAbilityId);
    if (used) {
      const { useSkill } = await import("./skill-use.mjs");

      // "Kiritsugu can use a Thaumaturgy Spell once BEFORE performing this
      // Normal Attack." Offered here, between accepting the shot and resolving
      // it, because that is the only moment the sheet's word "before" can mean
      // -- and the offered use is exempt from Magecraft's one-a-Turn cap while
      // still entering its own Cooldown.
      if (used.system?.offersSpellCategory) {
        await offerPreAttackSpell(owner, used.system.offersSpellCategory);
      }

      // The Unit in peril is what a third-party reaction points at: Rho Aias is
      // projected in front of the ally who is about to be hit, not in front of
      // its projector. An ability that SHOOTS BACK points the other way --
      // Kiritsugu's target is whoever swung -- and says so with the same field
      // its reach is measured by.
      const pointsAtAttacker = used.system?.timing?.radiusTo === "attacker";
      // ...or at a Unit its user picks: Scapegoat is used *"when an allied Unit
      // ... is Attacked"* and *"on an allied Unit within a 2 panel area"*, two
      // phrases, so any legal target, the Unit in peril first (#243 reading 5).
      // `chosenIfSelf`: Kawarimi's partner is the user's pick when SHE is the
      // Unit Attacked, and the ally Attacked otherwise (#249 reading 12).
      const aimedMode = used.system?.timing?.aimedAt;
      const picks = aimedMode === "chosen" || (aimedMode === "chosenIfSelf" && owner.id === state.defenderId);
      const aimedAt = pointsAtAttacker ? state.attackerId
        // Kawarimi's partner is never herself; Scapegoat may pick himself (#243 reading 4).
        : picks ? await chooseReactionTarget(owner, used, state, { exclude: aimedMode === "chosenIfSelf" ? owner.id : null })
          : state.defenderId;
      // An ability that ATTACKS resolves through the attack flow, not through
      // `useSkill` -- which refuses a `damage` phase outright and says so in
      // the console: *"countsAsAttack should have routed this to
      // resolveAttack."* Kiritsugu's shot is the first reaction in the corpus
      // that deals damage rather than shielding, buffing or cancelling, so
      // this branch had never been needed.
      if ((used.system?.phases ?? []).some((p2) => p2.kind === "damage")) {
        await resolveAttack({
          attackerId: owner.id,
          abilityId: used.id,
          placement: { sourceUnitId: state.attackerId, unitId: aimedAt, targetId: aimedAt },
          atWindow: true,
        }).catch(async (err) => {
          console.error("FGT | Triggered attack refused:", err);
          await tellReactionRefused(owner, used, String(err?.message ?? err));
        });
        // One shot per Attack (#243 reading 8): the offer leaves the rung. It
        // stayed, so the same shot could be pressed again on the same Attack.
        state = {
          ...state,
          reactionAbilities: {
            ...(state.reactionAbilities ?? {}),
            [state.defenderId]: (state.reactionAbilities?.[state.defenderId] ?? []).filter((a) => a.id !== used.id),
          },
        };
        // *"Instantly"*: the shot lands before the Attack it answers, and an
        // attacker it defeats loses that Attack (#243 reading 7). It went on
        // and hit from beyond the grave.
        if (attackerFell(state)) return closeRung(await loseAttackOfFallen(state, message), message);
        await message.setFlag("fgt", "process", process.serialize(state));
        await updateAttackCard(message, state);
        return state;
      }

      const out = await useSkill({
        actorId: owner.id,
        abilityId: used.id,
        // A reaction IS its window: the use gate refuses a window-only ability
        // anywhere else (`windowOnly`, #208 reading 8).
        atWindow: true,
        // `sourceUnitId` is what the `sourceOfAttack` ANCHOR resolves against,
        // and no caller in the codebase had ever set it -- so an ability
        // anchored on "whoever just attacked" failed with "No attacking unit in
        // context" wherever it was used through ordinary targeting. Mannanán's
        // Fragarach declares the same anchor and never reached this path,
        // because a cancelled NP resolves through `cancelsNP` instead.
        //
        // Always supplied here: inside a reaction there is exactly one attack
        // in flight, and its attacker is what the anchor names.
        // `unitId` ALWAYS, including when the projector is the unit in peril --
        // which is the ordinary case for a barrier somebody raises in front of
        // themselves, and the case Rho Aias could never be used in
        // (Ch. 46 §46.4-S).
        placement: reactionPlacement({
          attackerId: state.attackerId, aimedAt, ownerId: owner.id,
          attack: { kind: state.attack?.kind ?? null, isAoE: Boolean(state.isAoE) },
        }),
      });
      if (!out.ok) await tellReactionRefused(owner, used, out.reason);
      // Kawarimi: the user and her partner trade places, and the Attack goes on
      // against whoever stands where it struck (#249 readings 12-14).
      else if (used.system?.swapsPositions && aimedAt && aimedAt !== owner.id) {
        state = await swapIntoAttack({ state, message, ownerId: owner.id, partnerId: aimedAt });
      }
      // Substitution: Horrors in his place, and the Attack goes on against the
      // one on the panel he left (#323 readings 6, 7).
      else if (used.system?.substitutes) {
        const { substituteIntoAttack } = await import("./substitution.mjs");
        state = await substituteIntoAttack({ state, ownerId: owner.id, used, rebind: rebindDefender });
        if (state.substituted) {
          await message.setFlag("fgt", "defenderId", state.defenderId);
          await message.setFlag("fgt", "process", process.serialize(state));
          await updateAttackCard(message, state);
        }
      }
      // Battle Retreat: the defender leaves the Attack (#226 readings 12, 24).
      // Its Move, heal and strip are the ability's own phases, run above.
      else if (used.system?.withdrawsFromAttack) {
        return closeRung(await withdrawFromAttack(state, used, message), message);
      }
    }

    // A FREE reaction ability is not the reaction (#193 reading 8). Argos's
    // Def Up is on her now, and the rung stays where it was: she still chooses
    // to take it, Block or Evade. Every reaction ability leaves the offer, so
    // Trofa cannot follow Argos against the same Attack.
    if (used?.system?.reactionFree) {
      state = {
        ...state,
        // Withdrawn, all but what this ability itself just made answerable.
        // Scapegoat gives the Unit in peril the Decoy, and *"whenever a Unit
        // inflicted with Decoy (Scapegoat) is Attacked"* is true of this Attack
        // now: the shot is offered on it (#243 reading 6). Offers are decided at
        // the declaration, so it never was. One that was offered before stays
        // withdrawn: Trofa cannot follow Argos (#193 reading 8).
        reactionAbilities: {
          ...(state.reactionAbilities ?? {}),
          [state.defenderId]: newlyOffered(state, used.id),
        },
        reactionsOffered: offeredIds(state),
        history: [...state.history, { state: "react", event, detail: { free: true } }],
      };
      await message.setFlag("fgt", "process", process.serialize(state));
      await updateAttackCard(message, state);
      return state;
    }

    // An auto-evade granted by what was just used takes the Evade rung without
    // a roll. Read AFTER the ability resolved, because that is what granted it.
    const auto = await autoEvadeFrom(state, defender);
    if (auto.applies) {
      // A count-limited automatic evasion is SPENT here. `uses` was recorded on
      // every such effect and never decremented, so Medea's Trofa -- authored
      // "1 times" -- evaded every attack for the rest of the match.
      if (auto.consumes) await applyBatch([I.consumeUse(defender.id, auto.consumes)], "autoEvade");

      state = process.advance(state, "evade");
      state = process.advance(state, auto.success ? "success" : "fail", auto.outcome);
      // Intel (#400): an automatic Evade that succeeds is an Evade seen; a
      // failed automatic roll is no act of the defender's.
      if (auto.success) await noteAutomaticEvade(state);
      if (auto.success) await fireEvadeSucceeded(state);
      // A failed Trofa was her Evade, and she may still Block (#193 reading 9):
      // the escape rung offers Block beside accepting, after Lucky Evasion.
      else state = { ...state, blockAfterAutoEvade: true };
      await message.setFlag("fgt", "process", process.serialize(state));
      await updateAttackCard(message, state);
      return state;
    }
  }

  // An Evade and a Block are Acts (#195 reading 12): *"at the end of any Turn
  // Raikou or any of her copies Acts"* charges for a copy that only dodged.
  // Recorded once the rung is taken, below. #194 re-rules Penthesilea by it.
  const reacting = state.state === "react" && (event === "evade" || event === "block")
    ? state.defenderId : null;

  // Ch. 32 rule 4's price: *"in this situation, Servants cannot Evade the enemy
  // Unit's AoE NP if their Master is within a 2 panel range of them."* A
  // Servant that has just failed to shove its Master takes the blast standing.
  //
  // Refused HERE rather than by withholding the option at declaration, because
  // the reaction list is recorded once when the attack is declared and Cover
  // is not decided until the Master's own Evade has failed — several rungs
  // later, on a different Process.
  if (state.state === "react" && event === "evade"
    && isCovering({ id: state.defenderId }, coverStateFor(state))) {
    ui.notifications?.warn(game.i18n.localize("FGT.Cover.CannotEvade"));
    return state;
  }

  // A reaction choice resolves into a roll before the machine moves on --
  // unless the ATTACK redefines what that rung means.
  //
  // Nemo's Quickfire: *"The enemy Unit Evades **(instead of performing an
  // Evade roll)**"*. The rung stays on the ladder and the defender chooses it
  // freely; choosing it does not roll and does not avoid the attack, it raises
  // Nemo's dice threshold by one and the attack proceeds.
  //
  // Distinct from `ForbidReaction` and from `evadableOnlyBy`, which take the
  // rung away or narrow who may use it. Here the rung is offered and answers
  // differently -- a defender who *could not* evade would also not worsen the
  // threshold, and the sheet pays Nemo for the choice rather than forbidding
  // it.
  if (state.state === "react" && event === "evade"
    && reactionOverrideFor(state, "evade")?.kind === "noRoll") {
    state = process.advance(state, "evade");
    state = process.advance(state, "overridden", {
      success: false,
      overridden: true,
      note: game.i18n.localize("FGT.Reaction.EvadeNoRoll"),
    });
  } else if (state.state === "react" && event === "evade") {
    state = process.advance(state, "evade");
    const outcome = await rollEvade(state);
    // A count-limited automatic evasion is SPENT on this rung too, as on the
    // reaction ability's (`autoEvadeFrom`): Het Gele Huis's *"Evade for 1◈
    // Turns, 1 time"* evaded Asterios and kept its one use (#239, live).
    if (outcome.spends) await applyBatch([I.consumeUse(state.defenderId, outcome.spends)], "autoEvade");
    state = process.advance(state, outcome.success ? "success" : "fail", outcome);
    if (outcome.success) await fireEvadeSucceeded(state);
    // Ch. 32 rule 4. A Master who fails to Evade an AoE Noble Phantasm gets one
    // more chance: its Servants throw themselves at it.
    else await resolveCover(state, message);
  } else if (state.state.startsWith("s2") && event === "contest") {
    // A press from a card drawn before the rung closed rolls nothing (#252).
    const closed = closedLuckRung(state);
    if (closed) state = process.advance(state, "declined", { reason: closed });
    else {
      const outcome = await rollLuck(state);
      state = process.advance(state, outcome.success ? "success" : "fail", outcome);
    }
  } else if (state.state === "counter" && event === "counter") {
    // Declaring the counter starts a second Process in the opposite direction
    // and finishes this one. The new Process drives itself from here through
    // the same machinery, and cannot be countered in turn.
    const counter = await runCounter(state, { abilityId, placement });
    // A refused counter must NOT advance the ladder: the rung stays open and
    // the player may aim again. Advancing anyway is how one mis-aimed area
    // would have silently consumed the whole counter.
    //
    // Two kinds of refusal, and only one of them is about aim: `null` is a
    // placement that misses the attacker, and `{refused}` is the ability itself
    // (`counterRefusal`). The attacker message was reused for both, and is wrong
    // for the second (#156).
    if (!counter || counter.refused) {
      ui.notifications?.warn(counter?.refused
        ? counterRefusalText(counter)
        : game.i18n.localize("FGT.Counter.MustIncludeAttacker"));
      return state;
    }
    state = process.advance(state, "counter", { counterMessageId: counter?.messageId ?? null });
    // Intel (#400): a Counter is an act of the defender's; the attacker it answers is involved.
    {
      const { noteActSafely } = await import("./intel.mjs");
      await noteActSafely({ unitId: state.defenderId, kind: "counter", involvedIds: [state.attackerId].filter(Boolean) });
    }
  } else {
    // A Master cannot Evade an attack only its own check avoids, so its Evade
    // has failed the moment it answers: its Servants' shove comes now, before
    // the damage step (#204 reading 18). `resolveCover` asks whether this is
    // an area Noble Phantasm on a guarded Master, and decides once per group.
    //
    // ...and so has one who does not Evade at all (ruled 2026-10-25): *"fails
    // to Evade"* is every answer but a successful Evade, so Do nothing and
    // Block bring the shove too.
    if (state.state === "react" && (state.attack?.unavoidable || event === "nothing" || event === "block")) {
      await resolveCover(state, message);
    }
    state = process.advance(state, event);
  }
  if (reacting && state.state !== "react") {
    await applyBatch([I.markTurn(reacting, { acted: true })], "reaction:acted");
    // Intel (#400): an Evade or a Block, tried, is an act; its attacker is involved.
    const { noteActSafely } = await import("./intel.mjs");
    await noteActSafely({ unitId: reacting, kind: event, involvedIds: [state.attackerId].filter(Boolean) });
  }

  return closeRung(state, message);
}

/**
 * Every reaction ever offered on this Process's rung, by owner and ability.
 *
 * @param {object} state
 * @returns {string[]}
 */
function offeredIds(state) {
  const now = (state.reactionAbilities?.[state.defenderId] ?? []).map((a) => `${a.ownerId}:${a.id}`);
  return [...new Set([...(state.reactionsOffered ?? []), ...now])];
}

/**
 * The reactions a free reaction ability has just made answerable: offered now,
 * never offered on this rung before, and not the ability itself.
 *
 * @param {object} state
 * @param {string} usedId
 * @returns {object[]}
 */
function newlyOffered(state, usedId) {
  const seen = new Set(offeredIds(state));
  return offeredReactions(state.defenderId, state.attack, state.isAoE, state.attackerId)
    .filter((a) => a.id !== usedId && !seen.has(`${a.ownerId}:${a.id}`));
}

/**
 * Whom a reaction whose target its user picks lands on (`timing.aimedAt:
 * chosen`). The Unit in peril is listed first; a prompt left unanswered keeps
 * it, so the reaction is never lost to a closed window.
 *
 * @param {object} owner
 * @param {object} used the ability
 * @param {object} state
 * @returns {Promise<string>} unit id
 */
async function chooseReactionTarget(owner, used, state, { exclude = null } = {}) {
  const { legalSkillTargets } = await import("./skill-use.mjs");
  const ids = legalSkillTargets(used, owner, { sourceUnitId: state.attackerId }).filter((id) => id !== exclude);
  const ordered = [state.defenderId, ...ids.filter((id) => id !== state.defenderId)]
    .filter((id) => ids.includes(id));
  if (ordered.length <= 1) return ordered[0] ?? state.defenderId;
  const [picked] = await chooseFor(owner, {
    // fgt-name-ok: an ability's name, not a Unit's
    title: used.name,
    hint: game.i18n.format("FGT.Reaction.ChooseTarget", { ability: used.name }),
    count: 1,
    min: 0,
    options: ordered.map((id) => ({ id, name: shownNameById(id) })),
  }) ?? [];
  return picked ?? state.defenderId;
}

/**
 * Has the attacker this Process answers fallen?
 *
 * @param {object} state
 * @returns {boolean}
 */
function attackerFell(state) {
  const attacker = unitActor(state.attackerId);
  return Boolean(attacker) && (attacker.system?.defeated === true || currentHealth(unitOf(attacker, null)) <= 0);
}

/**
 * The Attack of an attacker who fell at the rung is lost, on every Process it
 * still has open: Kiritsugu's shot lands *"instantly"*, before it (#243
 * reading 7). Said once, on the board.
 *
 * @param {object} state
 * @param {object} message
 * @returns {Promise<object>} this Process, withdrawn
 */
async function loseAttackOfFallen(state, message) {
  const why = game.i18n.format("FGT.Attack.AttackerFell", { name: shownNameById(state.attackerId) });
  const next = { ...process.advance(state, "withdraw", { by: why }), withdrawnBy: why };
  for (const sibling of siblingMessages(state)) {
    if (sibling.id === message.id) continue;
    const theirs = process.deserialize(sibling.getFlag("fgt", "process"));
    if (theirs?.state !== "react") continue;
    await sibling.setFlag("fgt", "process", process.serialize({ ...theirs, withdrawnBy: why }));
    await advanceAttack({ messageId: sibling.id, event: "withdraw" });
  }
  await ChatMessage.create({ content: `<p>${why}</p>`, speaker: { alias: game.i18n.localize("FGT.Attack.LostTitle") } });
  return next;
}

/**
 * Take the defender out of the Attack.
 *
 * > *"Used when Hassan is Attacked by an enemy Unit. The enemy Unit's Attack is
 * > canceled, Hassan is allowed to Move 7 panels, ..."*
 *
 * Against a targeted Attack the whole Attack is cancelled: every other Process
 * of it still waiting at its reaction rung leaves too (Overedge's second swing,
 * a second chosen target). Against an AoE he alone leaves, as if he had gone
 * before it hit, and the Attack goes on for everyone else (#226 reading 12).
 * The attacker's Attack is spent either way (#226 reading 24).
 *
 * @param {object} state this Process, at its reaction rung
 * @param {object} used the reaction ability
 * @param {object} message this Process's own card, which is not a sibling
 * @returns {Promise<object>} this Process, withdrawn
 */
async function withdrawFromAttack(state, used, message) {
  const next = { ...process.advance(state, "withdraw", { by: used.name }), withdrawnBy: used.name };
  if (!state.caughtByArea) {
    for (const sibling of siblingMessages(state)) {
      if (sibling.id === message.id) continue;
      const theirs = process.deserialize(sibling.getFlag("fgt", "process"));
      if (theirs?.state !== "react") continue;
      await sibling.setFlag("fgt", "process", process.serialize({ ...theirs, withdrawnBy: used.name }));
      await advanceAttack({ messageId: sibling.id, event: "withdraw" });
    }
  }
  return next;
}

/** The automatic rungs that write to a Unit: damage, the Heel's roll, the Injury. */
const WRITES_UNITS = new Set(["damage", "heelResolve", "objectResolve", "injury"]);

/**
 * Drive on every Process on this scene that a lost run left between rungs.
 *
 * A Process is driven by the GM client that answered its last rung, and only
 * while that client lives: reloaded during a held window, the run was gone and
 * the Process sat at that rung for good, its Injury, facing and Counter never
 * reached (#250, live: Medea's card held `injury` after a GM reload). Called
 * when this GM's canvas is ready, for the scene it shows and only if it runs
 * that scene's War. A rung that waits on somebody is theirs and is left alone,
 * and so is a declaration, whose own run fires what follows it.
 *
 * @returns {string[]} the messages resumed
 */
export function resumeStalledProcesses() {
  const sceneId = globalThis.canvas?.scene?.id ?? null;
  if (!sceneId || !isWarGM(warOfScene(sceneId))) return [];
  const stalled = (s) => !process.isComplete(s) && s.state !== "declare"
    && (!process.pendingPrompt(s) || closedLuckRung(s));
  const resumed = [];
  for (const message of game.messages.contents) {
    if (message.speaker?.scene !== sceneId || message.getFlag("fgt", "kind") !== "attack") continue;
    const raw = message.getFlag("fgt", "process");
    if (!raw || !stalled(process.deserialize(raw))) continue;
    resumed.push(message.id);
    // Behind any run this client has in flight, and read again after it.
    serialized(message.id, async () => {
      const state = process.deserialize(message.getFlag("fgt", "process"));
      return stalled(state) ? closeRung(state, message) : state;
    }).catch((err) => console.error(`FGT | Resuming Combat Process ${message.id}:`, err));
  }
  return resumed;
}

/**
 * Drive a Process through every rung that needs nobody, and close it when it
 * is done. The tail of every answered rung, and of a defender who left the
 * Attack (Battle Retreat, #226).
 *
 * @param {object} state
 * @param {object} message
 * @returns {Promise<object>}
 */
async function closeRung(state, message) {
  // Drive through every state that needs no human input — pausing at any rung
  // where somebody could interrupt with a Command Spell.
  // A Luck rung its Unit cannot take is no question: driven through, never drawn.
  while (!process.isComplete(state) && (!process.pendingPrompt(state) || closedLuckRung(state))) {
    const interrupted = await awaitInterrupt(message, state);
    if (interrupted) {
      // Somebody spent. Re-read: the interrupt may have moved the Process to a
      // different rung entirely (Ch. 33, "RESUME, possibly at a different state").
      const reread = process.deserialize(message.getFlag("fgt", "process"));
      // Guard against re-reading BACKWARDS. The flag is written at the end of
      // this function, and before a held rung (`awaitInterrupt`), never after
      // each automatic step, so a spurious interrupt would otherwise restore an
      // earlier rung and lose everything since -- which is exactly the freeze
      // this pair of comments describes.
      if (reread.history.length >= state.history.length) state = reread;
      continue;
    }
    const left = state.state;
    state = await runAutomaticStep(state, message);
    // A rung that wrote to the Units is stored at once. The flag is otherwise
    // written only before a held window and when this run ends, so a run lost
    // with the GM's client between the two left the card at the rung before
    // the write, and its next answer wrote the damage again: Kingprotea took
    // Rain of Light twice, 1700 → 986 → 487 (#250, live).
    if (WRITES_UNITS.has(left)) await message.setFlag("fgt", "process", process.serialize(state));
  }

  await message.setFlag("fgt", "process", process.serialize(state));
  await updateAttackCard(message, state);
  if (process.isComplete(state)) {
    await endConcealmentAfterAttack(state);
    await closeFieldsPiercedBy(state);
    // A duel ends at the defeat (#184 reading 4) -- the one that stuck, so this
    // runs after the Process, when any revival has already been decided.
    {
      const { closeDecidedDuels } = await import("./fields.mjs");
      await closeDecidedDuels();
    }
    await runAfterProcessPhases(state, message);
    // A hit from an enemy ends a teaching its defender is in (#326 ruling 11b).
    {
      const { cancelTeachingOnHit } = await import("./teaching.mjs");
      await cancelTeachingOnHit(state);
    }
    await fireCombatProcessEnd(state);
    // *"When Mannanán is Attacked ... at the end of the Combat Process ... she
    // automatically performs a Fragarach Counter on the DU."* At the end of the
    // PROCESS, not the Phase: an area attack that caught her once owes one
    // counter per Process it opened against her, which is what the sheet says
    // and what makes standing under a Decoy so expensive for the attacker.
    await noteAttackProvocation(state);
    // Bab-ilu's additional Normal Attack, offered once the whole first Attack
    // has closed and before its Combat Phase ends (`engine/follow-up.mjs`).
    {
      const { offerFollowUp } = await import("./follow-up.mjs");
      await offerFollowUp(state, { rollOptions, resolveAttack });
      // ...and a rider face's follow-up hit (Four Elements' face 5, #328).
      const { offerRiderFollowUp } = await import("./attack-riders.mjs");
      await offerRiderFollowUp(state, { resolveAttack });
    }
    await flushAutoCounters(state.groupId);
    // The sheet's next strike, if this declaration has one to make (#353 reading 31).
    await advanceDrawnHits(state.groupId);
    await fireCombatPhaseEnd(state);
    // Last, so the deferred half sees a board on which this Process has fully
    // settled -- including a defeat it caused.
    await resumeDeferredAttack(state, message);
  }
  return state;
}

/**
 * Queue this Process's own provocation, if the defender answers being attacked.
 *
 * "Attacked" is the declaration, not the hit. The sheet says *"when Mannanán is
 * Attacked"* and then *"at the end of the Combat Process (if Attacked)"* --
 * which is a statement about *when*, not a second condition -- so an Evade or a
 * fully-absorbed Block still provokes. That is deliberate on the sheet: the
 * whole point of the `Decoy` pairing is that attacking her at all is a mistake.
 *
 * A Process that is itself a counter does not provoke another one (Ch. 21).
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function noteAttackProvocation(state) {
  if (state.isCounter || !state.defenderId || !state.attackerId) return;
  const board = boardSnapshot();
  const bearer = (board.units ?? []).find((u) => u.id === state.defenderId);
  if (!bearer || !(bearer.autoCounters ?? []).length) return;

  const { provoke } = await import("./auto-counter.mjs");
  provoke({ bearer, provokerId: state.attackerId, cause: "attacked" });
}

/**
 * Declare every automatic counter that has been provoked.
 *
 * Exported because the Skill path needs it too: a debuff inflicted by a Skill
 * opens no Combat Process, so there is no `combatProcessEnd` for its
 * provocation to wait for.
 *
 * GM-only. This declares an attack on somebody else's behalf, and two clients
 * each declaring it would resolve the counter twice.
 *
 * @param {string|null} [groupId] the Combat Phase the provocation happened in
 * @returns {Promise<Array<{messageId: string}>>}
 */
export async function flushAutoCounters(groupId = null) {
  const { takePending, whileDraining, pendingCount } = await import("./auto-counter.mjs");
  if (pendingCount() === 0) return [];
  if (!game.user?.isGM) return [];

  // Pairs the Phase still owes a Process: Toole's three hits, Dohatsu
  // Tenshou's five instances. Their provocations wait for the last one.
  const open = new Set();
  if (groupId) {
    for (const m of game.messages) {
      const raw = m.getFlag("fgt", "process");
      if (!raw) continue;
      try {
        const s = process.deserialize(raw);
        if (s.groupId === groupId && !process.isComplete(s)) open.add(`${s.defenderId}:${s.attackerId}`);
      } catch { /* not a Process */ }
    }
  }
  const holds = (p) => open.has(`${p.bearerId}:${p.provokerId}`);

  return whileDraining(async () => {
    /** @type {Array<{messageId: string}>} */
    const opened = [];

    for (const p of takePending(holds)) {
      const bearer = unitActor(p.bearerId);
      const provoker = unitActor(p.provokerId);
      const ability = bearer?.items?.get?.(p.abilityId)
        ?? [...(bearer?.items ?? [])].find((i) => i.system?.contentId === p.abilityId);
      if (!bearer || !provoker || !ability) {
        console.warn(`FGT | ${p.source} could not counter: missing bearer, target or "${p.abilityId}".`);
        continue;
      }
      // A defeated Unit does not counter, and neither does one that cannot act.
      const board = boardSnapshot();
      const self = unitOf(bearer, board);
      if (self.defeated || currentHealth(self) <= 0 || self.canAct === false) continue;

      const options = rollOptionsFor({ attacker: self });
      const attackSpec = buildAttackSpec({ attacker: bearer, ability, abilityId: ability.id, options, board });

      // `isCounter`, so Ch. 21's *"Counters cannot be Countered again"* closes
      // the chain -- and so the counter does not spend a Turn, which it never
      // had: this is a reaction, and `declareProcesses` sits below the budget.
      const out = await declareProcesses({
        attackerId: bearer.id,
        attacker: bearer,
        ability,
        attackSpec,
        targetIds: [provoker.id],
        targets: { units: [{ unitId: provoker.id }] },
        placement: null,
        board,
        isCounter: true,
        requiredTargetId: provoker.id,
        counterDepth: 1,
        // The PARENT's group, when there is one. Ch. 21: a Combat Phase is the
        // declaration plus its Counters, and `runCounter` inherits it for
        // exactly this reason -- `fireCombatPhaseEnd` counts unfinished
        // siblings by group, and a counter with a group of its own would end
        // the Phase while it was still resolving and offer every
        // once-per-Phase decision a second time. `null` on the Skill path,
        // where the debuff that provoked this opened no Phase at all.
        groupId,
      });
      // A Counter is an Act (#107), the automatic one too: Holder Mode's
      // token *"at the end of every Turn she Acts"* never heard of it (#197).
      await applyBatch([I.markTurn(bearer.id, { acted: true })], "autoCounter:declared");
      await ChatMessage.create({
        content: `<p><strong>${p.source}</strong> — ${shownName(bearer)} counters `
          + `${shownName(provoker)} (${p.cause}).</p>`,
        speaker: publicSpeakerFor(bearer),
      });
      opened.push({ messageId: out.messageId });
    }
    return opened;
  });
}

/**
 * Roll a `diceCount` formula, if this ability has one.
 *
 * Returns the `base` spec stage 1 expects, or `null` for every other ability
 * in the game.
 *
 * The threshold is computed against the same options and refs the pipeline
 * will read, so a modifier cannot be true for the damage and false for the
 * log. `@distance` is supplied explicitly because the predicate's `@`
 * resolution reads `ctx.refs` and the distance lives on the attack facts.
 *
 * @param {object|null} ability
 * @param {Set<string>} options
 * @param {{attacker: object, defender: object, facts: object}} units
 * @param {object} state
 * @returns {Promise<object|null>}
 */
async function rollDiceCount(ability, options, { attacker, defender, facts }, state) {
  const formula = damageBlockFor(ability, options, state?.attack)?.formula;
  if (formula?.kind !== "diceCount") return null;

  const ctx = {
    options,
    refs: { self: attacker, target: defender, attack: facts, distance: facts.range },
  };
  const threshold = thresholdFor(formula, ctx);
  const roll = await new Roll(formula.dice).evaluate();
  const faces = roll.dice.flatMap((d) => d.results.map((r) => r.result));
  const counted = damageFromDice(formula, faces, threshold.threshold);

  const record = rollLog.record({
    id: `${state.attackerId}:${state.defenderId}:diceCount:${currentWar()?.system?.globalTurn ?? 0}`,
    globalTurn: currentWar()?.system?.globalTurn ?? 0,
    entryId: "threshold",
    formula: formula.dice,
    raw: faces.join(", "),
    total: threshold.threshold,
    modifiers: thresholdModifiers(threshold, ctx, explainPredicate),
    purpose: `${shownAbility(ability)}: ${counted.successes} of ${faces.length} dice at ${threshold.threshold}+`,
    actorId: state.attackerId,
  });
  state.rollLog = [...(state.rollLog ?? []), record];

  return {
    diceTotal: counted.total,
    successes: counted.successes,
    diceRolled: faces.length,
    threshold: threshold.threshold,
    // For the card's Rolls: `state.rollLog` is read by nobody that renders, so
    // the six faces and the four modifiers behind "6 of 6 dice at 2+" were
    // recorded and never shown (#191).
    record,
  };
}

/**
 * Phases that can only be answered once the reaction ladder has closed.
 *
 * One clause in the corpus needs this rung, and it is the reason the rung
 * exists. Nemo's *Quickfire*:
 *
 * > *"After performing this Attack Skill, **if the enemy Unit does not perform
 * > a Counter on Nemo**, reduce the Cooldown of Quickfire by 1◈ Turns."*
 *
 * A `cooldown` phase is otherwise a CASTER phase and runs at declaration
 * (`CASTER_PHASES`, `engine/skill-use.mjs`) -- which is several rungs too
 * early: at declaration nobody has decided whether to counter, so the
 * predicate would read an option set that could never contain the answer and
 * the refund would be paid every time.
 *
 * Runs before `combatProcessEnd` fires, so a handler on that event sees the
 * refunded clock rather than the old one.
 *
 * @param {object} state
 * @param {object} [message] the Process's card, which says what the pass turned
 * @returns {Promise<void>}
 */
async function runAfterProcessPhases(state, message = null) {
  const abilityId = state.attack?.abilityId;
  if (!abilityId) return;
  const attackerDoc = unitActor(state.attackerId);
  const ability = attackerDoc?.items.get(abilityId);
  if (!ability) return;

  const phases = effectivePhases(ability.system ?? {}, resolveAbilitySource)
    .filter((p) => p.kind === "cooldown" && p.when === "afterProcess");
  if (phases.length === 0) return;

  const board = currentBoard();
  const attacker = unitFrom(board, attackerDoc);
  const defender = unitFrom(board, unitActor(state.defenderId));
  // The reaction is in THIS option set and in no earlier one -- `attackFacts`
  // carries `state.reaction`, which is null until the ladder resolves it.
  const options = rollOptions(attacker, defender, state);
  // ...and whether it was COUNTERED, which is not a reaction: `state.reaction`
  // is the react rung (nothing, Block, Evade), and a Counter is declared rungs
  // later. So `target:reaction:counter` was never in this set, and Quickfire's
  // *"if the enemy Unit does not perform a Counter on Nemo"* refunded its
  // cooldown after a Counter too (#191).
  if ((state.history ?? []).some((h) => h.state === "counter" && h.event === "counter")) {
    options.add("target:reaction:counter");
  }

  /** @type {object[]} */
  const intents = [];
  for (const phase of phases) {
    if (!testPredicate(phase.predicate, { options })) continue;
    // THROUGH `cooldownChanges`, not a second implementation of it. That
    // function owns the `changes` vocabulary -- `scope`, `category`,
    // `abilityIds`, `ticks`/`direction`/`set`, `perStack`, `excludeSelf` -- and
    // a private reading of `change.ability` here would be a second grammar for
    // one field, silently matching nothing for every spelling it did not
    // happen to implement.
    intents.push(...cooldownChanges(phase, attackerDoc, board, ability));
  }
  // A clock this pass turned is a line on the Process's card, as a settle's is:
  // Quickfire fell 6 → 3 live and no card said so (2026-10-23).
  await applyOnCard(intents, "afterProcessCooldown", state, message);
}

/** The `combatProcessEnd` firings in flight, by attacker (see {@link fireCombatProcessEnd}). */
const processEndQueue = new Map();

/**
 * Raise `combatProcessEnd` on both combatants, once per Process.
 *
 * §E has listed the event since the reference was written and **nothing ever
 * raised it**, so the one clause in the set that is priced per *Process* rather
 * than per *Phase* had no trigger.
 *
 * The distinction is the whole point and Karna states both halves himself.
 * `Kavacha and Kundala` charges his Master *"at the end of every Turn that Karna
 * is involved in a Combat Phase"*; `Vasavi Shakti` charges the same 20 *"at the
 * end of every Combat Process Karna is involved in"*. A Noble Phantasm over
 * seven Units is one Phase containing seven Processes, so trading the armour
 * away multiplies the bill — which is the cost the sheet is describing, and
 * collapsing the two events would erase it.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function fireCombatProcessEnd(state) {
  // One at a time per attacker. Two Processes of one declaration (Overedge's
  // swings, an area Noble Phantasm's defenders) can reach their end together,
  // and a handler that spends a charge (the Circuits' "next NP") decides from a
  // snapshot the sibling has not yet written to: both would see the charge and
  // both would pay. The second waits for the first's batch to land, so it reads
  // the board the first left (#208, the check-then-act shape of §46.4).
  const key = state.attackerId ?? "";
  const run = (processEndQueue.get(key) ?? Promise.resolve())
    .catch(() => undefined)
    .then(() => raiseCombatProcessEnd(state));
  processEndQueue.set(key, run);
  try {
    await run;
  } finally {
    if (processEndQueue.get(key) === run) processEndQueue.delete(key);
  }
}

/**
 * The body of {@link fireCombatProcessEnd}.
 *
 * The ATTACKER hears it with the attack in its option set, so a clause about
 * "an Attack he performed" can say so: EMIYA's Circuits cut his NP Cooldown at
 * the end of every Attack, hit or miss (#208 reading 10), which `damageStepEnd`
 * (a hit's event) could not. `attack:performed` marks it as the one whose
 * hearer made the attack. The defender hears it as before, with none, so a
 * handler with no predicate (Vasavi Shakti's upkeep) is unchanged.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function raiseCombatProcessEnd(state) {
  const board = currentBoard();
  const unitIn = (id) => {
    const doc = id ? unitActor(id) : null;
    return doc ? unitOf(doc, board) : null;
  };
  const attacker = unitIn(state.attackerId);
  const defender = state.defenderId && state.defenderId !== state.attackerId ? unitIn(state.defenderId) : null;
  if (!attacker && !defender) return;

  const ctx = () => ({
    tick: currentWar()?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    rolls: {},
  });

  /** @type {object[]} */
  const intents = [];
  if (attacker) {
    // No defender left to measure a distance to, or an attack that states no
    // kind: the attacker hears the bare event, as it always has.
    const target = defender ?? (state.defenderId === state.attackerId ? attacker : null);
    // Whether it HURT, read off the Damage Step's own record: a clause paid
    // "whenever he deals damage ... at the end of the Combat Process" needs it
    // here, after the Process, not only at `damageStepEnd` (#253 reading 3).
    const options = target && state.attack?.kind
      ? rollOptions(attacker, target, state, { performed: true, dealtDamage: process.damageDealtIn(state) > 0 })
      : new Set();
    intents.push(...fireEvent("combatProcessEnd", [attacker], { ...ctx(), options }));
  }
  if (defender) intents.push(...fireEvent("combatProcessEnd", [defender], { ...ctx(), options: new Set() }));
  if (intents.length > 0) await applyBatch(intents, "combatProcessEnd");
  await breakPlatformsHit(state, board);
}

/**
 * A platform an NP strong enough breaks, at the end of the Combat Process that
 * reached it. Carolus Patricius: *"If the NP used on the Carolus was an
 * [Anti-Fortress] or higher Noble Phantasm, Carolus Patricius is forcefully
 * ended at the end of the Combat Process"* (#351 reading 18): the defender was
 * caught aboard it by the area (`platformFactors`), and the NP's tags meet the
 * platform's `endsOnNpScale` on `rules/np-scale.mjs`'s order.
 *
 * @param {object} state the Combat Process
 * @param {object} board
 * @returns {Promise<void>}
 */
async function breakPlatformsHit(state, board) {
  const caught = state.attack?.platformFactors?.[state.defenderId];
  if (!caught) return;
  const defender = (board.units ?? []).find((u) => u.id === state.defenderId);
  const deck = defender?.platformId ? (board.units ?? []).find((u) => u.id === defender.platformId) : null;
  const threshold = deck?.crossLevel?.endsOnNpScale ?? null;
  if (!deck || deck.defeated || !threshold) return;
  const ability = state.attack?.abilityId ? unitActor(state.attackerId)?.items?.get(state.attack.abilityId) : null;
  const { meetsTagThreshold } = await import("../rules/np-scale.mjs");
  if (!meetsTagThreshold([...(ability?.system?.npTags ?? [])], threshold)) return;
  const { destroyPlatform } = await import("./platforms.mjs");
  await destroyPlatform({ platformId: deck.id, reason: "npScale" });
}

/**
 * Cover — a Servant taking the blast for its Master (Ch. 32 rule 4).
 *
 * > *"When a Master that has its Servant within a 2 panel Range of itself gets
 * > caught in an AoE Noble Phantasm and fails to Evade, the Servant performs an
 * > Agility Check. If Successful, the Servant shoves (Moves) its Master out of
 * > the NP area … If Failed, the Master receives no damage and effects, while
 * > the Total Damage the Servant takes from the AoE NP is increased by 100%."*
 *
 * Resolved on the MASTER's Process, at the moment its Evade fails, and
 * recorded on the fan-out group — because the Servants it changes are being
 * resolved in Processes of their own, and each has to be able to read the
 * decision that was taken over here.
 *
 * The shove is a **success** for the Master and costs the Servants nothing:
 * only a failed Agility Check turns a Servant into a shield. One success is
 * enough, which is why the roll stops at the first.
 *
 * @param {object} state the Master's Process state
 * @param {object} message its chat message
 * @returns {Promise<void>}
 */
async function resolveCover(state, message) {
  // AoE Noble Phantasms only. The sheet offers the same process for a non-NP
  // AoE and makes it *optional* there; that prompt is not built, and Ch. 32
  // records it.
  if (!isNPAttack(state.attack) || !state.isAoE) return;
  // Not the breaking's (ruled 2026-10-04, #180 reading 7, Q9): a Unit caught
  // only because an [Anti-World] NP broke Doomsday Come takes it like anyone,
  // and a single-target NP is not made an area attack for cover by it.
  if (state.caughtByBreaking || (state.breaking && !state.breaking.ownAoE)) return;
  // Once per group, whatever re-enters. Cover writes to chat messages while
  // this Process is still mid-flight, and `attachAwaitTimeouts` re-arms a
  // message's prompt clock on every `updateChatMessage` -- so a write here can
  // wake a timeout that re-runs `advanceAttack` against the process flag as it
  // stood BEFORE this call, rolling the Agility Checks a second time. Found
  // live: a Master was shoved twice, (6,4) to (5,3) to (4,2).
  if (coverStateFor(state)) return;

  const board = currentBoard();
  const master = (board.units ?? []).find((u) => u.id === state.defenderId);
  if (master?.kind !== "master") return;
  // *"An exception to the above three paragraphs is the 'Presence Concealment' Skill"* (the Normal
  // War's rules, after Cover): an Attack a concealed Normal Assassin makes on a Master is not Covered
  // and its Master is not shoved (ruled 2026-11-16, #418). `Suppress scope: cover` on its effect.
  const attackerUnit = (board.units ?? []).find((u) => u.id === state.attackerId);
  if ((attackerUnit?.suppressions ?? []).some((s2) => s2.scope === "cover")) return;

  // The area this Noble Phantasm actually covers: the panels the targeting
  // resolved, carried on the attack (`areaPanels`). Not only the panels its
  // defenders stand on: from those alone "the nearest panel outside" was an
  // empty panel still inside the blast, and the shove left the Master in it
  // (found 2026-10-25, Caladbolg's 3x3). The defenders' panels remain the
  // fallback for an attack that carries no area.
  const siblings = siblingStates(state);
  const declaredArea = state.attack?.areaPanels ?? [];
  const areaPanels = declaredArea.length > 0
    ? declaredArea
    : siblings
      .map((s2) => (board.units ?? []).find((u) => u.id === s2.defenderId)?.panel)
      .filter(Boolean);

  const servants = coveringServantsFor(master, board, areaPanels);
  if (servants.length === 0) return;

  // "The Servant performs an Agility Check." One success shoves, so the rolls
  // stop there -- and the Servant that succeeded is not then also a shield.
  /** @type {object[]} */
  const rolls = [];
  for (const servant of servants) {
    const roll = await new Roll("1d20").evaluate();
    // An AGILITY Check, not an Evade. The same table machinery (Ch. 32 names it
    // *"Agility Check/Agility Check−"*, and the dash is the unfavourable
    // table), but its own name in the plan vocabulary -- resolving it as an
    // Evade would let an Evade-specific bonus help a Servant shove, and
    // Innocent World hands out +4 Evade to half the board.
    // The table is the attacker's comparison, as the guard's step-in is
    // (ruled 2026-10-25): it read favourable whatever the AU's Agility.
    const plan = checkPlan(servant, "agility");
    const outcome = resolveCheck({
      roll: roll.total,
      target: servant.agility,
      table: agilityTableAgainst(servant, (board.units ?? []).find((u) => u.id === state.attackerId) ?? null, plan),
      modifiers: plan.modifiers,
    });
    rolls.push({ unitId: servant.id, name: shownName(servant), roll: roll.total, success: outcome.success });
    if (!outcome.success) continue;

    // "The Servant shoves (Moves) its Master out of the NP area."
    const panel = shoveDestination(master, areaPanels, board);
    if (!panel) break;                       // nowhere to go: the shove fails
    const token = unitActor(master.id)?.getActiveTokens?.()[0]?.document;
    if (!token) break;
    // Displacement, not movement: it spends none of the Master's own budget
    // and is not re-validated as a voluntary step.
    await displaceToken(token, {
      x: panel.j * canvas.scene.grid.size,
      y: panel.i * canvas.scene.grid.size,
    });
    // A shoved Master is OUT of the area, so this Noble Phantasm no longer
    // reaches it — recorded on the group with nobody covering, which is exactly
    // the state the rest of this file already reads: `coverModifiersFor` zeroes
    // the Master at stage 15, the rider guard drops its effects, and an empty
    // `coveringIds` leaves every Servant free to Evade.
    //
    // The sheet spells the immunity out only in the FAILURE branch ("the Master
    // receives no damage and effects"), which reads at first as though a
    // successful shove leaves the Master to take the hit. It cannot: failure
    // would then be strictly better for the Master AND for the Servant, whose
    // reward for succeeding would be an unharmed enemy Master and its own
    // undivided damage. The Agility Check would be a trap nobody should pass.
    // "Moved to one panel OUTSIDE of the NP area" is the protection; "the
    // Combat Process proceeds as normal" is about everyone else's Processes.
    const shoved = { masterId: master.id, coveringIds: [], factor: 1, shoved: true };
    await broadcastCover(state, message, shoved);
    await applyBatch([I.log({
      kind: "cover", event: "shoved", unitId: master.id,
      by: servant.id, panel, rolls,
    })], "cover:shove");
    return;
  }

  // Every Check failed, against a Noble Phantasm its Servants cannot
  // interfere with: Gate of Skye (#204 reading 18). The Master takes it -- its
  // Luck Check, then the Death or the damage -- and no Servant takes +100%.
  // Recorded all the same, with nobody named, so the group decides once and
  // a re-entered Process does not roll the shoves again.
  if (state.attack?.noCover) {
    const uncovered = { masterId: null, uncoveredMasterId: master.id, coveringIds: [], factor: 1 };
    await broadcastCover(state, message, uncovered);
    await applyBatch([I.log({
      kind: "cover", event: "uncovered", unitId: master.id,
      by: servants.map((u) => u.id), rolls,
    })], "cover:uncovered");
    // Said on the board: the shove was tried, and failed, and nobody covers.
    await ChatMessage.create({
      content: `<p>${game.i18n.format("FGT.Cover.Uncovered", {
        servants: rolls.map((r) => r.name).join(", "),
        master: master.name,
        rolls: rolls.map((r) => r.roll).join(", "),
      })}</p>`,
      speaker: { alias: game.i18n.localize("FGT.Cover.Title") },
    });
    return;
  }

  // Every Check failed. "The Master receives no damage and effects, while the
  // Total Damage the Servant takes ... is increased by 100%" -- divided among
  // them, so two Servants take +50% each.
  const cover = {
    masterId: master.id,
    coveringIds: servants.map((u) => u.id),
    factor: coverFactor(servants.length),
  };
  await broadcastCover(state, message, cover);
  await applyBatch([I.log({
    kind: "cover", event: "covered", unitId: master.id,
    by: cover.coveringIds, factor: cover.factor, rolls,
  })], "cover:covered");
}

/**
 * Record a cover decision across the fan-out group.
 *
 * On every message of the group EXCEPT the one whose Process is making the
 * decision, so each Servant's own Process finds it without having to know which
 * sibling recorded it. The exception is not tidiness: writing to this Process's
 * own message fires `updateChatMessage`, which re-arms its prompt clock
 * (`engine/await-timeout.mjs`) against a process flag that has not been written
 * yet -- the timeout then answers the rung this call is still resolving. An AoE
 * always has a second defender, so the record always lands somewhere
 * `coverStateFor` will find it.
 *
 * @param {object} state
 * @param {object} message the deciding Process's own message
 * @param {object} cover
 * @returns {Promise<void>}
 */
async function broadcastCover(state, message, cover) {
  for (const sibling of siblingMessages(state)) {
    if (sibling.id === message?.id) continue;
    await sibling.setFlag("fgt", "cover", cover);
  }
}

/**
 * What Cover does to THIS defender's damage.
 *
 * The Master takes nothing at all — a factor of zero rather than a flat
 * subtraction, because *"receives no damage and effects"* is unconditional and
 * must survive anything that would otherwise add to the number. Each covering
 * Servant takes the multiplied Total.
 *
 * @param {object} state
 * @param {object} defender the defender's snapshot
 * @returns {object[]}
 */
function coverModifiersFor(state, defender) {
  const cover = coverStateFor(state);
  if (!cover) return [];

  if (defender?.id === cover.masterId) {
    return [{
      key: "cover",
      factor: 0,
      source: cover.shoved ? "shoved clear of the area by its Servant" : "covered by its Servant",
    }];
  }
  if ((cover.coveringIds ?? []).includes(defender?.id)) {
    return [{ key: "cover", factor: cover.factor, source: "covering its Master" }];
  }
  return [];
}

/**
 * Wait until every other Process of this group has dealt its damage or ended.
 *
 * Bounded: a sibling left waiting on a player is not allowed to hold the rider
 * for ever, and after the bound the rider lands as it always did.
 *
 * @param {object} state
 * @param {number} [timeoutMs]
 * @returns {Promise<void>}
 */
async function siblingsPastDamage(state, timeoutMs = 120_000) {
  if (!state.groupId) return;
  const PAST = new Set(["damage", "noDamage", "injury", "facing", "counter", "missed", "withdrawn", "done"]);
  const past = () => siblingMessages(state)
    .map((m) => process.deserialize(m.getFlag("fgt", "process")))
    .filter((s2) => s2 && s2.defenderId !== state.defenderId)
    .every((s2) => PAST.has(s2.state) || (s2.history ?? []).some((h) => h.state === "damage"));
  const until = Date.now() + timeoutMs;
  while (!past() && Date.now() < until) await new Promise((r) => setTimeout(r, 250));
}

/** Before-damage self riders being paid, by group, attacker and phase. */
const selfPayments = new Map();

/**
 * Is this the first Process of its group to reach the Damage Step?
 *
 * For what an ability does to its user BEFORE its damage (#184): the defenders
 * answer their rungs in any order, so the first declared is not the first to
 * strike, and a buff pinned to it arrived after the hits it was for.
 *
 * @param {object} state
 * @returns {boolean}
 */
function isFirstToStrike(state) {
  return !siblingMessages(state)
    .map((m) => process.deserialize(m.getFlag("fgt", "process")))
    .some((s2) => s2 && s2.defenderId !== state.defenderId
      && (s2.history ?? []).some((h) => h.state === "damage"));
}




/**
 * Is this the Process a once-per-Phase effect should be paid on?
 *
 * A fan-out is one Combat Phase and many Processes. Anything the ability does
 * to its own USER happens once, so it is pinned to the first message of the
 * group — a stable choice every client makes the same way, rather than "whoever
 * finishes first".
 *
 * @param {object} state
 * @returns {boolean}
 */
function isFirstOfGroup(state) {
  const siblings = siblingMessages(state);
  if (siblings.length <= 1) return true;
  const first = siblings
    .map((m) => process.deserialize(m.getFlag("fgt", "process")))
    .find(Boolean);
  return !first || first.defenderId === state.defenderId;
}

/**
 * The chat messages of this Process's fan-out group, itself included.
 * @param {object} state
 * @returns {object[]}
 */
function siblingMessages(state) {
  if (!state.groupId) return [];
  // The same ATTACKER as well as the same group. A Counter shares its parent's
  // groupId (Ch. 21's Combat Phase), so the parent's first message was the
  // counter's "first of group": Raikou's Mana Burst Counter never applied its
  // own Dodge, because the Process that "paid" it was Mannanán's attack on her
  // (#195).
  return game.messages.filter((m) => {
    const raw = m.getFlag("fgt", "process");
    if (!raw) return false;
    try {
      const sibling = process.deserialize(raw);
      return sibling.groupId === state.groupId && sibling.attackerId === state.attackerId;
    } catch {
      return false;
    }
  });
}

/**
 * The Process states of this fan-out group.
 * @param {object} state
 * @returns {object[]}
 */
function siblingStates(state) {
  const messages = siblingMessages(state);
  if (messages.length === 0) return [state];
  return messages.map((m) => process.deserialize(m.getFlag("fgt", "process")));
}

/**
 * The cover decision taken for this fan-out group, if any. Exported for the
 * card, whose Evade a covering Servant may not press.
 * @param {object} state
 * @returns {object|null}
 */
export function coverStateFor(state) {
  for (const m of siblingMessages(state)) {
    const cover = m.getFlag("fgt", "cover");
    if (cover) return cover;
  }
  return null;
}

/**
 * The DEFENDER-side declaration event.
 *
 * `attackDeclared` fires on the attacker; nothing ever told a Unit it was
 * about to be hit, so a clause like the Kagome Spirits' *"if a damage-dealing
 * NP or Attack that deals Light damage ... is used on a Kagome Spirit"* had no
 * handler slot to hang on. Fired once per defender, with the attack in its
 * option set.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function fireAttacked(state) {
  const board = currentBoard();
  const attacker = unitOf(unitActor(state.attackerId), board);
  const defender = state.defenderId ? unitOf(unitActor(state.defenderId), board) : null;
  if (!attacker || !defender) return;

  // The coin the Kagome Spirits' banishment flips, pre-rolled on the same
  // "caller rolls" contract every other event honours: `fireEvent` is pure and
  // reads totals out of `ctx.rolls`.
  const coin = await new Roll("1d2").evaluate();

  const intents = fireEvent("attacked", [defender], {
    tick: currentWar()?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board: currentBoard(),
    // `self:` here is the ATTACKER, as in every other attack-scoped option
    // set; a handler on the defender predicates on `attack:`.
    options: rollOptions(attacker, defender, state),
    attackerId: attacker.id,
    rolls: { [`coin:${defender.id}`]: coin.total },
  });
  if (intents.length > 0) await applyBatch(intents, "attacked");
}

/**
 * Raise `attackDeclared` on the attacker, once per Combat Process.
 *
 * Per process rather than per Combat Phase, because the option set describes
 * one defender at one distance -- and every handler in the reference set that
 * listens for it is predicated on exactly those two facts.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function fireAttackDeclared(state) {
  const board = currentBoard();
  const attacker = unitOf(unitActor(state.attackerId), board);
  const defender = state.defenderId ? unitOf(unitActor(state.defenderId), board) : null;
  // Intel (#400): an Attack is an act, once a Turn, its defender involved. A
  // Counter's own Process is the Counter's, paid at its rung, never an Attack.
  if (attacker && !state.isCounter) {
    const { noteActSafely } = await import("./intel.mjs");
    await noteActSafely({ unitId: attacker.id, kind: "attack", involvedIds: defender ? [defender.id] : [] });
  }
  if (!attacker || !defender) return;

  const intents = fireEvent("attackDeclared", [attacker], {
    tick: currentWar()?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board: currentBoard(),
    options: rollOptions(attacker, defender, state),
    rolls: {},
  });
  // On the Process's card: Clairvoyance's own clock cut (#326) was written and
  // said to nobody, as Quickfire's refund was (2026-10-23).
  await applyOnCard(intents, "attackDeclared", state);
}

/**
 * Reactions a concealed attacker denies this defender.
 *
 * @param {string} attackerId
 * @param {string} defenderId
 * @returns {string[]}
 */
function agilityRefusals(ability, attackerId, defenderId, board = boardSnapshot()) {
  if (!ability?.system?.refusesReactionsUnlessFaster) return [];
  const attacker = unitActor(attackerId);
  const defender = unitActor(defenderId);
  if (!attacker || !defender) return [];
  return reactionRefusedByAgility(unitOf(attacker, board), unitOf(defender, board));
}

/**
 * Raise `damageStepStart` on the ATTACKER, and write what it decides before
 * any number is computed.
 *
 * Kiritsugu's Suppression is the only handler: *"Successful Normal Attacks
 * remove 1 buff from the DU at the start of the Damage Step and if a buff was
 * successfully removed, apply Atk Up for 1◈ Turns to Kiritsugu."* The ORDER is
 * the clause: the buff it takes may be the Def Up that would reduce this very
 * hit, so the writes land here, awaited, before the pipeline reads the
 * defender.
 *
 * Through `fireEvent` like every other event. A runner of its own here
 * re-implemented it for this one handler; the scheduler now has the words the
 * clause needs: `StripBuff` (target `defender`), `requiresRemoval` on the
 * action after it, and a use spent only by a strip that took something. The
 * removal-resistance dice are rolled here, with Foundry's dice, and handed in:
 * the runner rolled them with `Math.random`, which no table could see.
 *
 * @param {object} state the Combat Process state
 * @returns {Promise<void>}
 */
async function fireDamageStepStart(state) {
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = state.defenderId ? unitActor(state.defenderId) : null;
  if (!attackerDoc || !defenderDoc) return [];

  const board = boardSnapshot();
  const attacker = unitFrom(board, attackerDoc);
  const defender = unitFrom(board, defenderDoc);
  if (!(attacker?.eventHandlers ?? []).some((h) => (h.events ?? []).includes("damageStepStart"))) return [];

  // A die for every buff a resistance could keep, before anything is decided.
  const buffs = (defender.effectInstances ?? [])
    .filter((e) => polarityOf(e) === "buff" && !e.unremovable && !e.suppressed)
    .map((e) => ({ defId: e.defId, polarity: "buff", unremovable: false }));
  const removal = {};
  for (const defId of pendingRemovalRolls({ candidates: buffs, bearer: defender })) {
    removal[defId] = (await new Roll("1d100").evaluate()).total;
  }

  const intents = fireEvent("damageStepStart", [attacker], {
    tick: board.tick,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    // The live attack's facts, so `attack:kind:normal` is answered by the attack.
    options: rollOptions(attacker, defender, state),
    victim: { unitId: defender.id },
    rolls: { removal: { [defender.id]: removal } },
  });
  if (intents.length === 0) return [];
  // What it landed is a line on this card (#202): Suppression's Atk Up.
  const rows = await applyWithLines(intents, "damageStepStart", { process: state });

  // Said on the board either way: a strip, or a resist with its die (#198).
  const lines = intents.filter((i) => i.t === "log" && i.entry?.kind === "strip").map((i) => game.i18n.format(
    i.entry.removed ? "FGT.Removal.Stripped" : "FGT.Removal.StripResisted",
    { name: defenderDoc.name, effect: EffectRegistry.get(i.entry.defId)?.name ?? i.entry.defId, roll: i.entry.roll ?? "—" },
  ));
  if (lines.length > 0) {
    await ChatMessage.create({ content: lines.map((l) => `<p>${l}</p>`).join(""), speaker: { alias: game.i18n.localize("FGT.Removal.Title") } });
  }
  return rows;
}

/**
 * Offer the owner one ability of a named category before their own resolves.
 *
 * Kiritsugu's Lethal Gunfire Suppression is the only source: *"Kiritsugu can
 * use a Thaumaturgy Spell once before performing this Normal Attack (Note:
 * This does not count towards the one Thaumaturgy Spell usage per Turn, but it
 * will still enter Cooldown)."*
 *
 * **Exempt from the count, not from the consequence**, which is why the
 * exemption is a flag on the USE rather than a property of the ability: the
 * same Spell cast on his own Turn does count.
 *
 * @param {object} owner the Actor taking the shot
 * @param {string} category
 * @returns {Promise<void>}
 */
async function offerPreAttackSpell(owner, category) {
  // What the cast below would let through, asked with the cast's own context
  // (#244): this listed every Spell of the category off Cooldown, and a
  // Silenced Kiritsugu was asked to pick among Spells his cast refused.
  const ofCategory = [...(owner.items ?? [])].filter((i) => i.system?.category === category);
  const candidates = offerable(owner, ofCategory, { anyMoment: true, bypassesCategoryLimit: true, target: null });
  if (candidates.length === 0) return;

  // A `choose` question, which a client can draw. Asked with no kind, no client
  // could: the prompt logged "No renderer for prompt kind undefined", answered
  // null, and the spell was never cast. `min: 0`: he may shoot without one.
  const [chosen] = await chooseFor(owner, {
    title: game.i18n.localize("FGT.Kiritsugu.PreShotSpell"),
    count: 1,
    min: 0,
    options: candidates.map((i) => ({ id: i.id, name: i.name })),
  }) ?? [];
  if (!chosen) return;

  const { useSkill } = await import("./skill-use.mjs");
  // `anyMoment`: the trigger is the Spell's moment, whatever its own says --
  // Penetration's and Familiars' *"Used during your Turn"* and Reinforcement's
  // Combat Phase window refused all three on the enemy's Turn the shot is taken
  // on (#243 reading 9). A refusal is said, not swallowed.
  const out = await useSkill({ actorId: owner.id, abilityId: chosen, bypassesCategoryLimit: true, anyMoment: true });
  if (!out?.ok) await tellReactionRefused(owner, owner.items.get(chosen), out?.reason ?? "");
}

/**
 * Rungs `Accel` takes off the ladder.
 *
 * Block and Evade only: the Counter is refused by `canCounter`, which reads the
 * same effect off the same attacker at the moment it decides whether to offer
 * the rung at all. Listing "counter" here as well would be harmless today and
 * would make the two answers separable tomorrow.
 *
 * @param {string} attackerId
 * @returns {string[]}
 */
function defenderRefusals(defenderId, board = boardSnapshot()) {
  const defender = defenderId ? unitActor(defenderId) : null;
  return defender ? (unitOf(defender, board).forbiddenReactions ?? []).filter((r) => r !== "counter") : [];
}

function attackerRefusals(attackerId, board = boardSnapshot()) {
  const attacker = unitActor(attackerId);
  return attacker ? (unitOf(attacker, board).refusesReactions ?? []) : [];
}

function accelRefusals(attackerId, board = boardSnapshot()) {
  const attacker = unitActor(attackerId);
  if (!attacker) return [];
  return (unitOf(attacker, board).effects ?? []).includes("accel") ? ["block", "evade"] : [];
}

/**
 * Rungs Presence Concealment takes off the ladder.
 *
 * @param {string} attackerId
 * @param {string} defenderId
 * @returns {string[]}
 */
function concealmentRefusals(attackerId, defenderId, board = boardSnapshot()) {
  const attacker = unitActor(attackerId);
  const defender = unitActor(defenderId);
  if (!attacker || !defender) return [];
  return reactionsRefused(unitOf(attacker, board), unitOf(defender, board));
}

/**
 * Raise `damageDealt` on the attacker, with the victim in reach.
 *
 * §E.5 has listed it since the reference was written and nothing raised it, so
 * every **on-hit rider** in the catalogue was inert: `Bleed Atk`, `Queen's
 * Poison`, and both halves of Serenity's poisoned daggers. All of them are
 * *"Normal Attacks inflict X on the DU"*, which needs two things this is the
 * only place that has together — that the attack landed, and who it landed on.
 *
 * The victim travels as `ctx.victim` rather than in the unit list: a handler on
 * the ATTACKER is what pays out, and putting the defender in the list would run
 * the defender's own handlers for somebody else's attack.
 *
 * @param {object} state
 * @param {object} result the finished damage result
 * @returns {Promise<void>}
 */
async function fireDamageDealt(state, result) {
  const board = currentBoard();
  const attacker = unitOf(unitActor(state.attackerId), board);
  const defender = state.defenderId ? unitOf(unitActor(state.defenderId), board) : null;
  if (!attacker || !defender) return { records: [], rows: [] };

  // Whatever this attacker's `damageDealt` handlers need to roll, rolled here
  // on the same "caller rolls" contract every other event honours: `fireEvent`
  // is pure and reads totals out of `ctx.rolls`.
  //
  // This was `rolls: {}`, and the gates that read it refuse on a missing die --
  // so a rolled or chance-gated action hung on `damageDealt` fired NEVER, and
  // said nothing about it. Drake's *"15% chance of gaining 1 Galleon Token"* is
  // the first content to hang one here.
  /** @type {Record<string, number>} */
  const tick = currentWar()?.system?.globalTurn ?? 0;
  // A mount that attacks IN PLACE of its driver attacks as her (#187 reading
  // 2): the Golden Hind's Attack is *"Drake's Normal Attack"*, replaced, so its
  // Crit is her Crit and Blazing Golden Rule's *"whenever this Unit performs a
  // Crit"* hears it. Her handlers run beside the ship's, never instead.
  const hearers = swingHearers(attacker, state, board);
  // `attack:crit` is in the set only here, which is right: a clause that asks
  // whether the attack crit is by definition asking about a resolved one.
  // ...and whether it hurt: the event fires on a hit that dealt 0 too (an
  // Invuln, a Block that took it all), and *"successfully deals damage"* asks
  // `attack:dealtDamage` (Kazıklı, Legend of Dracula, #330; found live).
  const options = rollOptions(attacker, defender, state, {
    crit: Boolean(result?.flags?.isCrit ?? result?.isCrit),
    dealtDamage: (result?.total ?? 0) > 0,
  });
  // The chance rolls, filed on this attack's card (#182, ruled 2026-10-04): a
  // Kagome Spirit's *"5% chance of inflicting Death"* was rolled and nobody
  // could see the die.
  const { rolls, filed } = await rollChances(hearers, "damageDealt", options);

  // A handler that throws is reported, and the Process goes on. The 'Raikou'
  // buff's "-⅓◈" threw here, the Damage Step never saved, and every retry of
  // the reaction applied the hit again (#195).
  let intents = [];
  try {
    intents = fireEvent("damageDealt", hearers, {
      tick: currentWar()?.system?.globalTurn ?? 0,
      turnsPerRound: warRule("turnsPerRound"),
      board,
      options,
      victim: { unitId: state.defenderId },
      rolls,
    });
  } catch (err) {
    console.error("FGT | A damageDealt handler failed:", err);
    ui.notifications?.error(`FGT | ${err.message}`);
  }
  const logged = () => (currentWar()?.getFlag?.("fgt", "log") ?? []).length;
  const before = logged();
  // What the handlers landed, took or cut is a line on this card (#202).
  const rows = intents.length > 0 ? await applyWithLines(intents, "damageDealt", { process: state }) : [];
  // What the target's resistance did to a die that came in under the stated
  // chance: "hit" alone hid it (#195).
  return { records: chanceRecords({ filed, rolls, state, attacker, defender, tick, logFrom: before, tag: "rider", rows }), rows };
}

/**
 * Roll what a set of hearers' handlers on `event` need, and say which chances
 * decided something.
 *
 * The caller rolls (`scheduler.pendingRolls`): `fireEvent` is pure and reads
 * totals out of `ctx.rolls`. One reader for `damageDealt` and `damageStepEnd`,
 * which had two copies of these rules and drifted (#209 review).
 *
 * @param {object[]} hearers
 * @param {string} event
 * @param {Set<string>} options the attack's options
 * @returns {Promise<{rolls: Record<string, number>, filed: Array<{spec: object, hit: boolean}>}>}
 */
async function rollChances(hearers, event, options) {
  /** @type {Record<string, number>} */
  const rolls = {};
  /** @type {Array<{spec: object, hit: boolean}>} the chances, filed once the effects have resolved */
  const filed = [];
  for (const [hearer, spec] of hearers.flatMap((u) => pendingRolls(u, event).map((s) => [u, s]))) {
    if (!spec.formula) continue;
    // One die per key, and every spec on it still FILED when its clause
    // applies. Two handlers can share a key: Karna's Mana Burst 25% Burn and
    // Vasavi Shakti's 50% "instead of" it are both `ApplyEffect burn`. The
    // second was skipped outright, so after the Activation the 50% Burn landed
    // with no line on the card at all (#206, found live).
    if (!(spec.key in rolls)) rolls[spec.key] = (await new Roll(spec.formula).evaluate()).total;
    if (spec.chance === undefined) continue;
    // Filed only where its clause applies: a "15% on a Crit" roll on an attack
    // that did not Crit decided nothing, and the card said "missed" (#187).
    if (spec.predicate && !testPredicate(spec.predicate, {
      // Only the hearer's `self:` facts. A bare `rollOptionsFor` also emits
      // `attack:kind:normal` for the attack it was not given, so every
      // "Normal Attacks only" rider was filed on a Noble Phantasm too: Karna's
      // Burn read "hit" on Brahmastra and applied nothing (#190).
      options: new Set([...options, ...ownerOptionsOf(hearer)]),
    })) continue;
    filed.push({ spec, hit: rolls[spec.key] <= spec.chance });
  }
  return { rolls, filed };
}

/**
 * The roll records of the chances {@link rollChances} filed, read AFTER the
 * batch they gated was applied: a die that came in under its chance and lost to
 * the target's resistance says so, as "resisted (rolled N vs M%)", which "hit"
 * alone hid (#195).
 *
 * @param {object} args
 * @returns {object[]}
 */
function chanceRecords({ filed, rolls, state, attacker, defender, tick, logFrom, tag, rows = [] }) {
  const resisted = (currentWar()?.getFlag?.("fgt", "log") ?? []).slice(logFrom)
    .filter((e) => e.kind === "effectResisted" && e.unitId === state.defenderId);
  return filed.map(({ spec, hit }) => {
    // An effect's chance is decided where it LANDS, against the inflicter's
    // bonus and the target's resistance (`chanceGatePasses`), so the landing's
    // own row is the verdict: Rock Snowball's 10% is 15% under Anastasia's Fae
    // Contract, and a 12 read "against 10%: missed" on a card that applied the
    // Bleed (#258). The bare comparison stands only for a chance no effect rides.
    const landed = spec.effectId ? rows.find((r) => r?.summary?.id === spec.effectId
      && (r.unitId ?? state.defenderId) === state.defenderId && r.summary?.chance) : null;
    const lost = !landed && hit ? resisted.find((e) => e.defId === spec.effectId && e.sourceUnitId === state.attackerId) : null;
    const verdict = landed
      ? `${landed.summary.outcome === "applied" ? "hit" : "resisted"} (${landed.summary.chance})`
      : !hit ? "missed" : lost ? `resisted (${lost.chance})` : "hit";
    return rollLog.record({
      id: `${state.attackerId}:${state.defenderId}:${tag}:${spec.key}:${spec.chance}:${tick}`,
      globalTurn: tick, entryId: "rider-", formula: spec.formula,
      raw: rolls[spec.key], total: rolls[spec.key],
      modifiers: [{ source: `against ${spec.chance}%: ${verdict}`, delta: 0, stage: "chance" }],
      // Named for its clause where the handler says which (#209: "Castor: rider").
      // An effect's handler is sourced by its definition id ("soaked"): named
      // as the card names the effect, "Soaked" (#258).
      purpose: `${shownName(attacker)}: ${(spec.source && EffectRegistry.get(spec.source)?.name) || spec.source || spec.label || "rider"} on ${shownName(defender)}`,
      actorId: state.attackerId,
      // The ability whose die it is: a Faction that learned it reads the line (CL.name, #404).
      abilityRef: spec.abilityId ?? null,
    });
  });
}

/**
 * Raise `damageTaken` on the DEFENDER, once the damage has landed.
 *
 * The mirror of `damageDealt`, and §E has listed it since the reference was
 * written with nothing raising it — so every clause in the catalogue that pays
 * out for *receiving* damage had no rung at all. `Def Dwn (C)` is the first
 * content to need it: *"all damage taken is increased by 10%; **and Agility is
 * reduced by 1 when damage is received**"*, which is a handler on the bearer
 * and not on whoever hit them.
 *
 * The attacker travels as `ctx.victim` — the field names the OTHER party, and
 * on this side of the exchange that is the attacker. Naming it something else
 * would give the action vocabulary two words for one idea.
 *
 * @param {object} state
 * @param {object} result the finished damage result
 * @returns {Promise<{records: object[], rows: object[]}>} the dice its chances
 *   rolled, for the card, and the lines its handlers wrote
 */
async function fireDamageTaken(state, result) {
  // Off the BOARD, not off `game.actors`.
  //
  // A summon's token is unlinked, so `game.actors.get(id)` and the token's own
  // actor are two different documents with the same id -- and every write the
  // engine makes goes to the token's, because `io.mjs#resolve` prefers it
  // ("the engine read one actor and wrote to another", as its comment says).
  //
  // Reading the world actor here meant this event was built from state the
  // engine had never written to. Measured live: the Vorpal Blade suppressed the
  // Jabberwock's lifesteal, `contributionsOf` on the board reported zero
  // handlers, and the monster healed 154 anyway -- because the handler that
  // fired was the world actor's, which had never heard of the suppression.
  //
  // `unitFrom` takes the board's projection when there is one, which is built
  // from `canvas.tokens.placeables` like everything else.
  const board = currentBoard();
  const attacker = unitFrom(board, unitActor(state.attackerId));
  const defender = state.defenderId ? unitFrom(board, unitActor(state.defenderId)) : null;
  if (!attacker || !defender) return { records: [], rows: [] };

  // ...and whether it hurt (`attack:dealtDamage`), as `damageDealt` says: the
  // event fires at a total of 0 too, and Soaked's *"receives Ice damage"*
  // needs damage received (#258 reading 4).
  const options = rollOptions(attacker, defender, state, {
    crit: Boolean(result?.flags?.isCrit ?? result?.isCrit),
    dealtDamage: (result?.total ?? 0) > 0,
  });
  // The chances its handlers need, rolled and filed as `damageDealt`'s are: this
  // was `rolls: {}`, and a chance gate refuses a missing die, so a chance hung
  // on `damageTaken` never fired. Soaked's 25% Freeze is the first (#258).
  const tick = currentWar()?.system?.globalTurn ?? 0;
  const { rolls, filed } = await rollChances([defender], "damageTaken", options);
  const before = (currentWar()?.getFlag?.("fgt", "log") ?? []).length;
  const intents = fireEvent("damageTaken", [defender], {
    tick,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    options,
    victim: { unitId: state.attackerId },
    rolls,
    // WHAT LANDED, so a handler can take a share of it.
    //
    // > *"Whenever the Jabberwock receives damage from Servants, its Health is
    // > restored by 75% of the damage received."*
    //
    // `result.total` is the figure after every reduction, which is the only
    // reading of *"the damage received"*: a Servant who swings into a Def Up
    // heals the monster by what got through, not by what was rolled.
    //
    // This event has fired with NO payload at all since it was written, so
    // `@amount` on a `damageTaken` handler resolved to null and the handler
    // emitted nothing. `engine/applier.mjs#fireWriteEvent` is the only path
    // that has ever carried one, and its own comment says why: *"The payload IS
    // the context for a handler that asks about the change rather than about a
    // unit."*
    event: {
      amount: result?.total ?? 0,
      attackerId: state.attackerId,
      isNP: Boolean(result?.flags?.isNP ?? result?.isNP),
      isCrit: Boolean(result?.flags?.isCrit ?? result?.isCrit),
    },
  });
  // Def Dwn (C)'s Agility, a Jabberwock's heal: a line on this card (#202).
  const rows = intents.length > 0 ? await applyWithLines(intents, "damageTaken", { process: state }) : [];
  return { records: chanceRecords({ filed, rolls, state, attacker, defender, tick, logFrom: before, tag: "taken", rows }), rows };
}

/**
 * The Attacks that have already raised `attackReceived` on a Unit: once per
 * Attack, claimed in memory before the event fires, so two Processes of one
 * Attack on one Unit cannot both decide they were first.
 *
 * @type {Set<string>}
 */
const RECEIVED = new Set();

/**
 * Claim this Attack's `attackReceived` on this Process's defender.
 *
 * @param {object} state
 * @param {object} message the Process's message, the Attack's key when it has no group
 * @returns {boolean} whether this Process is the first to claim it
 */
function claimReceived(state, message) {
  const key = `${state.groupId ?? message?.id}:${state.attackerId}:${state.defenderId}:${state.isCounter ? "c" : "a"}`;
  if (RECEIVED.has(key)) return false;
  RECEIVED.add(key);
  if (RECEIVED.size > 500) RECEIVED.delete(RECEIVED.values().next().value);
  return true;
}

/**
 * Raise `attackReceived` on the DEFENDER: it was successfully Attacked.
 *
 * > *"Agility is reduced by 1 whenever this Unit is successfully Attacked."*
 *
 * Once per Attack (#239 reading 3b): an Attack that hits a Unit five times runs
 * five Processes and drained five; the sheet counts Attacks. Every Def Dwn (A) and
 * (C) listens to it (reading 3c), whatever its sheet's wording.
 *
 * @param {object} state
 * @param {object} result the finished damage result (an Instakill's skip has none)
 * @returns {Promise<object[]>} the card's lines (#202)
 */
async function fireAttackReceived(state, result) {
  const board = currentBoard();
  const attacker = unitFrom(board, unitActor(state.attackerId));
  const defender = state.defenderId ? unitFrom(board, unitActor(state.defenderId)) : null;
  if (!attacker || !defender) return [];
  const intents = fireEvent("attackReceived", [defender], {
    tick: currentMoment().tick ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    options: rollOptions(attacker, defender, state, { crit: Boolean(result?.flags?.isCrit ?? result?.isCrit) }),
    victim: { unitId: state.attackerId },
    rolls: {},
  });
  return intents.length > 0 ? applyWithLines(intents, "attackReceived", { process: state }) : [];
}

/**
 * Presence Concealment clause 5, at the end of the Combat Process.
 *
 * > *"After performing an Attack while PC is Active, PC is deactivated at the
 * > end of the Combat Process."*
 *
 * At the END, not at the declaration, and the difference is the whole point of
 * the skill: the attack itself is made from concealment, at +100% damage,
 * unblockable and uncounterable. What it costs is the concealment.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
/**
 * Close any field a big enough Noble Phantasm was just used on.
 *
 * > *"A Noble Phantasm of [Anti-World] or higher can be used on Doomsday Come
 * > (from outside) or within Doomsday Come. If used in this way, Doomsday Come
 * > is **forcibly ended at the end of that Combat Process**."*
 *
 * At the END, and the timing is the whole clause: the damage lands **inside**
 * the field, where its interior halves it, and only then does the area come
 * down. Ending it at declaration would put the target outside the very rule
 * that is supposed to protect them from it.
 *
 * Asked of every open field rather than of the one that was targeted, because
 * "used on … or within" covers both, and a Reality Marble that happens to
 * enclose the fight is as much *used on* as one the attacker aimed at.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function closeFieldsPiercedBy(state) {
  const npTags = state.attack?.npTags ?? [];
  if (state.attack?.kind !== "np" || npTags.length === 0) return;
  // At the end of the LAST Process of the declaration. An NP that broke
  // Doomsday Come fans out to everyone inside (#180, reading 7), and closing
  // the area when the first of them finished took the others out of the very
  // rule that halves their damage. Counted once per use, too.
  const group = siblingStates(state);
  if (group.some((s2) => s2 !== state && s2.defenderId !== state.defenderId && !process.isComplete(s2))) return;

  const { vulnerabilityTriggered, meetsTagThreshold } = await import("../rules/bounded-fields.mjs");
  const { deactivateField, tallyAgainstField, lockOutField } = await import("./fields.mjs");

  // From the BOARD, not `unitSnapshot`. Which fields a unit stands in is a
  // board-wide annotation (`annotateFields`) and a unit projected alone does
  // not carry one — so reading `fields` off a bare snapshot answers
  // `undefined` for everybody, and the test below is false for every field on
  // the board. Measured live: an [Anti-World] NP crossed the boundary exactly
  // as it should and the area did not come down.
  const board = currentBoard();
  const attacker = (board.units ?? []).find((u) => u.id === state.attackerId) ?? null;
  const defender = (board.units ?? []).find((u) => u.id === state.defenderId) ?? null;
  const defenders = group.map((s2) => (board.units ?? []).find((u) => u.id === s2.defenderId) ?? null);

  for (const field of board.fields ?? []) {
    // Only a field this Process actually reached. One at the far end of the
    // board is not "used on" by an NP fired at somebody else, however large.
      const touched = [attacker, defender, ...defenders].some((u) => (u?.fields ?? []).includes(field.id));
    if (!touched) continue;

    // Recorded before it is tested: *"two … in the same Round"* counts THIS
    // use as well as the earlier ones, and a tally taken afterwards would need
    // the second NP to be the third.
    const window = await tallyAgainstField(field.id, { npTags });

    for (const event of [
      { kind: "npUsedOn", npTags },
      // How many of this Round's Noble Phantasms met THIS vulnerability's tag
      // is a question only the vulnerability can answer, so the count is
      // recomputed per clause rather than kept by the accumulator.
      { kind: "npUsed", npTags, countThisWindow: null },
    ]) {
      const hit = event.countThisWindow === null && event.kind === "npUsed"
        ? countedHit(field, npTags, window, vulnerabilityTriggered, meetsTagThreshold)
        : vulnerabilityTriggered(field, event);
      if (!hit.triggered) continue;

      // *"In this case, Ramesseum Tentyris cannot be used again for the rest of
      // the game."* `result: "endPermanently"` appeared nowhere outside the
      // unit tests: this branch tested `=== "end"` and dropped everything else,
      // so the harsher outcome was authored, validated and indistinguishable
      // from the mild one.
      if (hit.result === "endPermanently") await lockOutField(field);
      await deactivateField(field.id, "vulnerability");
      break;
    }
  }
}

/**
 * Test a count-window vulnerability against this Round's recorded uses.
 *
 * @param {object} field
 * @param {string[]} npTags
 * @param {{tags: string[][]}} window
 * @param {Function} triggered
 * @param {Function} meets
 * @returns {{triggered: boolean, result?: string}}
 */
function countedHit(field, npTags, window, triggered, meets) {
  for (const v of field.vulnerabilities ?? []) {
    if (v.kind !== "npCount") continue;
    const qualifying = (window.tags ?? []).filter((t) => meets(t, v.tag)).length;
    const hit = triggered(field, { kind: "npUsed", npTags, countThisWindow: qualifying });
    if (hit.triggered) return hit;
  }
  return { triggered: false };
}

/**
 * PC.5: *"After performing an Attack while PC is Active, PC is deactivated at
 * the end of the Combat Process."*
 *
 * A counter is the defender attacking; it ends the counterer's concealment on
 * the same terms, so this asks about whoever swung rather than about roles.
 *
 * An area Attack is one declaration and many Processes, and its defenders
 * answer at their own pace: PC ends when the attacker's LAST open Process of
 * the declaration closes. Ended by the first, it was gone before a slower
 * defender's damage step, which lost PC's +100% (#249, a Surprise).
 *
 * @param {object} state the Process that just closed
 * @returns {Promise<void>}
 */
async function endConcealmentAfterAttack(state) {
  // A defender who stepped into this Attack while concealed: PC ends with the
  // Process, as PC.5 ends it after her own Attack (#249 reading 32).
  if (state.steppedIn && state.defenderId) {
    const { deactivateConcealment } = await import("./concealment.mjs");
    const { DEACTIVATION_REASONS } = await import("../rules/concealment.mjs");
    await deactivateConcealment(state.defenderId, DEACTIVATION_REASONS.attacked);
  }
  if (state.attack?.keepsConcealment) return;
  // Not concealed when it attacked: nothing for PC.5 to end. Unstated (a
  // Counter's spec, a Process from before the flag) keeps the old reading.
  if (state.attack?.concealedAtDeclaration === false) return;
  if (siblingStillOpen(state)) return;
  const { deactivateConcealment } = await import("./concealment.mjs");
  const { DEACTIVATION_REASONS } = await import("../rules/concealment.mjs");
  await deactivateConcealment(state.attackerId, DEACTIVATION_REASONS.attacked);
}

/**
 * Raise `evadeSucceeded` on the unit that evaded.
 *
 * §E.3 has listed this event since the reference was written and nothing ever
 * raised it, so the three abilities in the reference set that pay out for a
 * successful Evade -- EMIYA's *Eye of the Mind (True)* at both Ranks and
 * Heracles's *Eye of the Mind (False)* -- each carried a clause that could not
 * fire. All three are *"upon a successful Evade, reduce the Cooldown of this
 * Skill"*, which is the reward for the defensive read and the reason the Skill
 * is reusable at all.
 *
 * Fired for an automatic Evade as well as a rolled one: `Dodge` is a
 * *"successful Evade"*, and the sheets do not distinguish.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function fireEvadeSucceeded(state) {
  const board = currentBoard();
  const defender = state.defenderId ? unitOf(unitActor(state.defenderId), board) : null;
  if (!defender) return;
  const attacker = unitOf(unitActor(state.attackerId), board);

  const intents = fireEvent("evadeSucceeded", [defender], {
    tick: currentWar()?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board: currentBoard(),
    // From the EVADER's point of view: `self` is the unit that dodged and
    // `target` is whoever it dodged, so a clause can pay out differently
    // against a Noble Phantasm than against a Normal Attack.
    options: rollOptionsFor({
      attacker: defender, defender: attacker, attack: attackFacts(attacker, defender, state),
    }),
    rolls: {},
  });
  // On the Process's card: Eye of the Mind's cut on a successful Evade (#326).
  await applyOnCard(intents, "evadeSucceeded", state);
}

/**
 * The card one Combat Process is drawn on, found from its state.
 *
 * A Process's state does not carry its message, and the rungs that raise an
 * event mid-ladder (`attackDeclared`, `evadeSucceeded`) are handed the state
 * alone. Its group, its two Units and whether it is a Counter name it.
 *
 * @param {object} state
 * @returns {object|null}
 */
function processMessageOf(state) {
  const mine = game.messages.filter((m) => {
    const raw = m.getFlag("fgt", "process");
    if (!raw) return false;
    try {
      const s = process.deserialize(raw);
      return s.groupId === state.groupId && s.attackerId === state.attackerId
        && s.defenderId === state.defenderId && Boolean(s.isCounter) === Boolean(state.isCounter);
    } catch {
      return false;
    }
  });
  return mine.at(-1) ?? null;
}

/**
 * Apply a handler's batch, and put what it said on its Process's card.
 *
 * Every clock an Attack turns is a line on its card (#230): the settle, the
 * `afterProcess` refund, and the cuts a handler makes mid-ladder. A batch with
 * no card to land on still applies.
 *
 * @param {object[]} intents
 * @param {string} source
 * @param {object} state the Combat Process state
 * @param {object|null} [message] its card, when the caller holds it
 * @returns {Promise<void>}
 */
async function applyOnCard(intents, source, state, message = null) {
  if (intents.length === 0) return;
  const rows = await applyWithLines(intents, source);
  const card = message ?? processMessageOf(state);
  if (rows.length === 0 || !card) return;
  await card.setFlag("fgt", "effects", [...(card.getFlag("fgt", "effects") ?? []), ...cardRows(rows)]);
  // Drawn from the state the card stores: a rung mid-way through its step has
  // not stored the one it is building.
  await updateAttackCard(card, process.deserialize(card.getFlag("fgt", "process")));
}

/**
 * Give back the Cooldown of an Attack that failed outright to a plain miss.
 *
 * @param {object[]} states every Process of the Combat Phase
 * @returns {Promise<void>}
 */
async function refundPlainMiss(states) {
  const declared = states.filter((s) => !s.isCounter);
  const abilityId = declared[0]?.attack?.abilityId ?? null;
  if (!abilityId || declared.length === 0) return;
  const plainMissed = (s) => (s.rolls ?? [])
    .some((r) => r.check === "miss" && r.outcome === "miss" && PLAIN_MISS.includes(r.source));
  if (!declared.every(plainMissed)) return;
  const attackerId = declared[0].attackerId;
  const item = unitActor(attackerId)?.items?.get(abilityId) ?? null;
  if (!item || !((item.system?.cooldown?.remaining ?? 0) > 0)) return;
  await applyBatch([{ ...I.cooldown(attackerId, abilityId, 0, "set"), source: "Drowning" }], "plainMiss:refund");
  await ChatMessage.create({
    content: `<p>${game.i18n.format("FGT.Miss.Refunded", { name: shownAbility(item) })}</p>`,
    speaker: publicSpeakerFor(unitActor(attackerId)),
  });
}

/**
 * Paint what an attacking ability paints once its Combat Phase has ended.
 *
 * @param {object|null} declared the declaring Process's state
 * @returns {Promise<void>}
 */
async function paintAfterPhase(declared) {
  const abilityId = declared?.attack?.abilityId ?? null;
  if (!abilityId || declared.isCounter) return;
  const attackerDoc = unitActor(declared.attackerId);
  const ability = attackerDoc?.items?.get(abilityId) ?? null;
  const phases = ability?.system?.phases ?? [];
  if (!phases.some((p) => p.kind === "zone" && p.when === "afterPhase")) return;
  const { runAfterPhaseZones, postCard } = await import("./skill-use.mjs");
  const applied = await runAfterPhaseZones(ability, attackerDoc, declared.attack?.areaPanels ?? []);
  if ((applied ?? []).some((a) => a.summary?.outcome === "applied")) {
    await postCard(attackerDoc, ability, [], applied);
  }
}

/**
 * Every Process message of one Combat Phase.
 *
 * @param {string|null} groupId
 * @returns {object[]}
 */
function phaseMessages(groupId) {
  // The flag holds a JSON STRING -- `process.serialize` stringifies -- so it has
  // to be parsed before anything can be read off it. Reaching for `.groupId`
  // straight off the flag gave `undefined` for every message, which silently
  // made every fan-out look like a group of one.
  return groupId
    ? game.messages.filter((m) => {
      const raw = m.getFlag("fgt", "process");
      if (!raw) return false;
      try {
        return process.deserialize(raw).groupId === groupId;
      } catch {
        return false;
      }
    })
    : [];
}

/**
 * Raise `combatPhaseEnd`, once, when every Process in the fan-out has finished.
 *
 * A Combat **Phase** is the whole exchange; a Combat **Process** is one
 * attacker against one defender, and a Noble Phantasm over seven Units is one
 * phase containing seven processes. EMIYA's *Unlimited Blade Works* is *"at the
 * end of every Combat Phase involving EMIYA, he gains 1 Aria"* -- so firing per
 * process would hand him a full charge for one area attack.
 *
 * Completeness is read back off the sibling chat messages rather than counted
 * in memory, because the ladder can span a reconnect and a counter can add a
 * process to the group after the first one finished.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function fireCombatPhaseEnd(state) {
  // A declaration with strikes still to make has not finished its Phase.
  if (drawnHitsPending(state.groupId)) return;
  const siblings = phaseMessages(state.groupId);
  const others = siblings.filter((m) => !process.isComplete(process.deserialize(m.getFlag("fgt", "process"))));
  if (others.length > 0) return;

  // Once per phase. The flag lives on the message rather than in memory so a
  // second `advanceAttack` on an already-finished process -- which the card's
  // buttons make easy -- cannot pay out twice.
  const marker = siblings[0] ?? null;
  if (marker?.getFlag("fgt", "phaseEnded")) return;
  if (marker) await marker.setFlag("fgt", "phaseEnded", true);

  // *"Then, the area affected by this NP becomes a 'Waterside' area"* -- an
  // attacking ability's terrain painted once its Combat Phase is over, over the
  // area it resolved against (Enki, #232). The declaring Process's own attack,
  // not a Counter's that shares the group.
  await paintAfterPhase(marker ? process.deserialize(marker.getFlag("fgt", "process")) : state);
  // *"(no cooldown on failure)"*: an Attack every Process of which failed to a
  // plain miss source (Drowning, #232 reading 19) leaves its ability's clock
  // where it stood before the use.
  await refundPlainMiss(siblings.map((m) => process.deserialize(m.getFlag("fgt", "process"))));

  // A Master the Attack was aimed at is involved though it took nothing: a
  // guard stepped in, or Teleport Servant switched the target to its Servant.
  // Found live 2026-10-25: Heracles's Master spent Teleport Servant on EMIYA's
  // Hrunting, and the Home Base still healed him at the Round's end.
  const aimedAtOf = (s) => [
    s?.guardedMasterId,
    ...(s?.interrupts ?? []).filter((r) => r.kind === "retarget" && r.applied).map((r) => r.fromId),
  ];
  const phaseStates = [state, ...siblings.map((m) => process.deserialize(m.getFlag("fgt", "process")))];
  const involved = [
    state.attackerId,
    ...phaseStates.flatMap((s) => [s.defenderId, ...aimedAtOf(s)]),
  ].filter(Boolean);
  let board = currentBoard();
  const units = [...new Set(involved)]
    .map((id) => unitActor(id))
    .filter(Boolean)
    .map((a) => unitOf(a, board));
  if (units.length === 0) return;

  // Who this phase actually hurt. Charm is *"removed at the end of the Combat
  // Phase if the unit takes damage from an attack"* -- a condition about the
  // BEARER, not about the event's subject, so the boundary has to carry it.
  // Read off the same sibling messages the completeness check used: an Evade,
  // a Block that absorbed everything, and being the attacker all leave a
  // defender undamaged and its Charm standing.
  const damagedIds = [...new Set(
    siblings
      .map((m) => {
        const result = m.getFlag("fgt", "result") ?? null;
        if (!result || (result.total ?? 0) <= 0) return null;
        return process.deserialize(m.getFlag("fgt", "process")).defenderId ?? null;
      })
      .filter(Boolean),
  )];

  // Record the involvement before the boundary's own handlers run. The set is
  // already computed above -- attacker, defender, and every sibling Process's
  // defender -- which is exactly what *"involved in a Combat Phase"* names, and
  // it is the only place that knows it. `markTurn` stamps the current tick, so
  // the flag is stale-by-reading at the next one like the rest of turn state.
  board = currentBoard();
  await applyBatch(
    units.map((u) => I.markTurn(u.id, { inCombatPhase: true })),
    "combatPhase:involvement",
  );

  // Ch. 29 E1's exclusion: "unless it fought here" names combat WITHIN the
  // base, not combat anywhere. Beside the `inCombatPhase` write, for the same
  // reason -- this is the one place every involved unit is already known --
  // but round-stamped rather than tick-stamped, because the Home Base check
  // reads it at the END of the Round, potentially several ticks later.
  await applyBatch(
    units
      .filter((u) => inOwnHomeBase(u, board))
      .map((u) => I.markRoundState(u.id, { combatInBaseThisRound: true })),
    "combatPhase:involvement",
  );

  const intents = fireEvent("combatPhaseEnd", units, {
    tick: currentWar()?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    options: new Set(),
    damagedIds,
    rolls: {},
  });
  intents.push(...barriersOfThisPhase(siblings, units));
  if (intents.length > 0) await applyBatch(intents, "combatPhaseEnd");

  await fireAttackPerformed(siblings);

  await fireAttackLanded(siblings);

  await grailUnderNP(state, siblings, board);

  await payLegionPriceOf(state, siblings);

  await freeServantAftermath(siblings);

  // The Phase is over, so the once-per-Phase optional spend may be offered
  // again next time. Cleared here rather than left to expire, because the guard
  // is keyed by `groupId` and a match is thousands of them.
  const { clearOptionalCostOffers } = await import("./optional-costs.mjs");
  clearOptionalCostOffers(state.groupId);
}

/**
 * A Free Servant that paid its Noble Phantasm with itself leaves the board as
 * the Combat Phase ends (#241): the Normal ruleset's *"When a Free Servant uses
 * its Noble Phantasm, it immediately disappears after use"* (`freeServantCost:
 * disappear`), and Appendix B's Free Servant with no clock, whose Health cost
 * reached 0, *"disappearance at the end of the Combat Process"*.
 *
 * @param {object[]} siblings every chat message of the Combat Phase
 * @returns {Promise<void>}
 */
async function freeServantAftermath(siblings) {
  const seen = new Set();
  const intents = [];
  // The Phase's chat messages, each carrying its Process: read off the flag. A
  // message has no `attackerId`, and this found nobody (#241, live).
  const states = (siblings ?? []).map((m) => m?.getFlag?.("fgt", "process"))
    .filter(Boolean).map((raw) => process.deserialize(raw));
  for (const s of states) {
    const id = s.attackerId;
    const item = id ? unitActor(id)?.items?.get(s.attack?.abilityId ?? "") : null;
    if (!item || seen.has(id)) continue;
    const actor = item.parent;
    // Free as the price that was paid read it (`rules/snapshot.mjs`, `costs.mjs#isFree`):
    // no Master is Free, whatever the stored word says.
    const contract = actor.system?.masterId ? (actor.system?.contract ?? "contracted") : "free";
    if (actor.type !== "servant" || !["free", "unbound"].includes(contract) || actor.system?.defeated) continue;
    if (!(item.type === "noblePhantasm" || item.system?.isNP)) continue;
    seen.add(id);
    const disappears = item.system?.freeServantCost?.kind === "disappear";
    const spent = actor.system?.sustainability == null && (actor.system?.health?.value ?? 1) <= 0;
    if (disappears || spent) intents.push(I.defeat(id, "sustainabilityExhausted"));
  }
  if (intents.length === 0) return;
  await applyBatch(intents, "freeServant:disappear");
  // Said: a Servant gone from the board with no line reads as a bug (#241).
  const board = currentBoard();
  for (const { unitId } of intents) {
    await ChatMessage.create({
      content: `<div class="fgt-card"><p>${game.i18n.format("FGT.Contract.FreeNPDisappears", {
        servant: foundry.utils.escapeHTML(shownName(unitActor(unitId), board)),
      })}</p></div>`,
    });
  }
}

/**
 * Raise `attackPerformed` on each Unit that made an Attack in this Combat Phase,
 * once per Attack, with how many Units it hit.
 *
 * Arturia's Utopia buff is *"whenever Arturia performs a successful Attack, NP
 * Cooldown is reduced by ⅓◈ Turns for every Unit successfully hit by that
 * Attack"*, Excalibur cuts its own clock by *"the number of Units affected by
 * this NP × ⅓"*, and Dmg Boost (Utopia) counts *"3 Attacks"* (#230). Each is a
 * question about the whole Attack -- an AoE is one Attack over many Processes
 * -- and `combatProcessEnd` is per Process while `combatPhaseEnd` carries no
 * attack at all.
 *
 * An Attack is one attacker's Processes in the phase: the declaration's, or a
 * Counter's. A Unit HIT is one whose Process reached its Damage Step and was not
 * negated, a Block included (ruled 2026-10-16, #230 reading 7); an Evade leaves
 * no result, and a negation records `negatedBy`.
 *
 * @param {object[]} siblings the phase's Process messages
 * @returns {Promise<void>}
 */
async function fireAttackPerformed(siblings) {
  const byAttacker = new Map();
  for (const m of siblings) {
    const st = process.deserialize(m.getFlag("fgt", "process"));
    if (!st?.attackerId || !st.attack?.kind) continue;
    if (!byAttacker.has(st.attackerId)) byAttacker.set(st.attackerId, []);
    byAttacker.get(st.attackerId).push({ st, result: m.getFlag("fgt", "result") ?? null, message: m });
  }
  const board = currentBoard();
  for (const [attackerId, processes] of byAttacker) {
    const attacker = unitOf(unitActor(attackerId), board);
    if (!attacker) continue;
    // The declaration's clock, settled from what it did (#285, #320, Q8): read
    // off the Processes as they were saved, the declaration's own and never a
    // Counter's, once every one of them is over.
    const settled = await settleDeclarationCooldown(attackerId, attacker, processes);
    const hit = new Set(processes
      // ...and never a non-damaging Process's DU, which was not hit (#362 Q9).
      .filter((p) => p.result && !p.result.flags?.negatedBy && !p.st.attack?.nonDamaging)
      .map((p) => p.st.defenderId));
    const first = processes[0].st;
    const defender = first.defenderId ? unitOf(unitActor(first.defenderId), board) : null;
    const options = defender ? rollOptions(attacker, defender, first, { performed: true }) : new Set();
    // The dice its handlers roll, the caller's as every event's: Pinaka's d6 at
    // the end of the Damage Step (#347). Rolled here, it was `{}`, and a die
    // the handler read was never thrown.
    const { rolls } = await rollChances([attacker], "attackPerformed", options);
    const intents = fireEvent("attackPerformed", [attacker], {
      tick: currentMoment().tick ?? 0,
      turnsPerRound: warRule("turnsPerRound"),
      board,
      options,
      // ...and how many of its criteria held, for a cut paid per criterion:
      // Rhongomyniad's *"NP Cooldown is reduced by 1 Turn for each Criteria
      // that is met"* (#362 RH.cdcut).
      event: { unitsHit: hit.size, criteriaMet: first.attack?.criteriaMet?.met ?? 0 },
      subject: { contentId: first.attack?.sourceContentId ?? null, isNP: first.attack?.kind === "np" },
      rolls,
    });
    intents.push(...settled);
    // The areas its user stood in at the declaration, once its damage has
    // landed: Enuma Elish's *"the NP is forcefully ended"* (#374 reading 18).
    // Each posts its own closing card, and takes what its end takes.
    for (const fieldId of processes.find((p) => !p.st.isCounter)?.st.attack?.endsFields ?? []) {
      const { deactivateField } = await import("./fields.mjs");
      await deactivateField(fieldId, "forcedEnd");
    }
    if (intents.length === 0) continue;
    // A clock the Attack turned is a line on its card, as the Damage Step's
    // are (#209): Excalibur took 23 -> 21 off its own two Units and no card
    // said so (#230, live). On the attacker's last card of the Phase. A settle
    // is a clock the Attack turned too (#320).
    const rows = await applyWithLines(intents, "attackPerformed");
    if (rows.length === 0) continue;
    // On a card its attacker can read, where there is one (#381).
    const { message, st } = processes.filter((p) => !p.st.unseenByAttacker).at(-1) ?? processes.at(-1);
    await message.setFlag("fgt", "effects", [...(message.getFlag("fgt", "effects") ?? []), ...cardRows(rows)]);
    await updateAttackCard(message, st);
  }
}

/**
 * The intents that settle a declaration's clock from its Use record (#320).
 *
 * @param {string} attackerId
 * @param {object} attacker the attacker as the board sees it
 * @param {Array<{st: object, result: object|null}>} processes the attacker's Processes this Phase
 * @returns {Promise<object[]>}
 */
async function settleDeclarationCooldown(attackerId, attacker, processes) {
  const declared = processes.filter((p) => !p.st.isCounter);
  const abilityId = declared[0]?.st.attack?.abilityId ?? null;
  const ability = abilityId ? declaredAbility(declared[0].st, unitActor(attackerId)) : null;
  if (!ability) return [];
  const facts = useFacts(declarationRecord(declared.map((p) => ({ state: p.st, result: p.result }))));
  const delta = settleDelta(ability, attackerId, { unit: attacker, facts });
  if (delta === 0) return [];
  // `settle`: not a cut an effect makes, so no `CooldownCutBonus` meets it.
  return [{ ...I.cooldown(attackerId, ability.id, Math.abs(delta), delta < 0 ? "reduce" : "increase"), settle: true }];
}

/**
 * The price in bodies the declaration's ability charges, once its Combat Phase
 * is over.
 *
 * > *"... and inflicts Def Dwn (A) for 1◈ Turns ... Then, reduce the number of
 * > Hassans by 4d6."*
 *
 * "Then" is after the whole Noble Phantasm, every Process of it and any Counter
 * it drew, so it is paid here, once per Phase, by the Unit that declared it
 * (#226 reading 19). A Counter shares its parent's group, so the declaration
 * is the sibling that is not one.
 *
 * @param {object} state
 * @param {object[]} siblings every message of the group
 * @returns {Promise<void>}
 */
async function payLegionPriceOf(state, siblings) {
  const states = siblings.length > 0
    ? siblings.map((m) => process.deserialize(m.getFlag("fgt", "process")))
    : [state];
  const declared = states.find((s) => !s.isCounter) ?? null;
  const attacker = declared ? unitActor(declared.attackerId) : null;
  const ability = attacker?.items?.get(declared?.attack?.abilityId ?? "") ?? null;
  const formula = ability?.system?.legionCost ?? null;
  if (!formula) return;
  const { payLegionPrice } = await import("./legion.mjs");
  await payLegionPrice(attacker, formula, shownAbility(ability));
}

/**
 * Take what a third party raised in this Combat Phase off the Units that were never in it.
 *
 * An effect that lasts `until combatPhaseEnd` is removed when `combatPhaseEnd` fires
 * on its bearer, and that event is heard by the attacker and the defenders of the
 * fan-out. EMIYA's Rho Aias is raised by a Unit that is neither, over a 3x3 of
 * allies the Noble Phantasm may not have hit: they hold the barrier and never hear
 * the Phase end, so the barrier would have stood with no clock at all (#208
 * reading 19). So the Phase takes them itself: every unit it did not name that
 * holds an `until combatPhaseEnd` effect which one of this Phase's reactors cast.
 * (Units it did name hear the event and lose theirs there.)
 *
 * Scoped to the reactors, not to every such effect on the board: another Combat
 * Phase running beside this one has its own.
 *
 * @param {object[]} siblings every message of the group
 * @param {object[]} heard the units `combatPhaseEnd` was fired on
 * @returns {object[]} `removeEffect` intents
 */
function barriersOfThisPhase(siblings, heard) {
  const states = siblings.map((m) => process.deserialize(m.getFlag("fgt", "process")));
  const reactors = new Set(states.flatMap((s) => (s.history ?? []).flatMap((h) => {
    const id = abilityFromOption(h.event);
    if (!id) return [];
    const offer = (s.reactionAbilities?.[s.defenderId] ?? []).find((a) => a.id === id);
    return offer?.ownerId ? [offer.ownerId] : [];
  })));
  if (reactors.size === 0) return [];

  const named = new Set(heard.map((u) => u.id));
  return (currentBoard().units ?? [])
    .filter((u) => !named.has(u.id))
    .flatMap((u) => (u.effectInstances ?? [])
      .filter((e) => e.endsOn === "combatPhaseEnd" && reactors.has(e.sourceUnitId))
      .map((e) => I.removeEffect(u.id, e.id, "ends on combatPhaseEnd")));
}

/**
 * `attackLanded`: once per Attack, on its attacker, when it was not Evaded.
 *
 * Alpi pays *"at the end of the Damage Step when a successful Attack is
 * performed"*, ruled per ATTACK and not per target (#204 reading 12): an area
 * Noble Phantasm over five Units spends one charge, not five. "Successful" is
 * `riders.mjs#successfullyAttacked` (#239 reading 3a): a Block, a hit for 0 and
 * Gáe Bolg's Instakill that skips its damage count; a complete negation and a
 * concealment coin's "no damage and effects" do not. It pays 1◈ when ANY Unit it landed on is Undead or Divine,
 * so the option set is the union of those Units' `target:` facts.
 *
 * Fired from the Combat Phase's end, which is already claimed once per
 * group. The declaration's Processes only: a Counter in the group is the
 * defender's attack, not hers.
 *
 * @param {ChatMessage[]} siblings every message of the group
 * @returns {Promise<void>}
 */
async function fireAttackLanded(siblings) {
  const declared = siblings.map((m) => ({ st: process.deserialize(m.getFlag("fgt", "process")), message: m }))
    .filter(({ st }) => !st.isCounter);
  const attackerId = declared[0]?.st.attackerId ?? null;
  const attackerDoc = attackerId ? unitActor(attackerId) : null;
  if (!attackerDoc) return;
  // Reached the Damage Step AND successfully Attacked (#239 reading 3a, the
  // one reader Def Dwn (A) and (C) share): a Block, a hit for 0 and an Instakill
  // that skipped the damage count (that one leaves no result), a complete
  // negation or a concealment coin's "no damage and effects" does not.
  const landedOn = declared.filter(({ st: s, message: m }) => s.attackerId === attackerId && s.defenderId
    // A non-damaging Process is no successful Attack (#362 Q9).
    && !s.attack?.nonDamaging
    && (s.history ?? []).some((h) => h.state === "damage")
    && successfullyAttacked({ skipped: m.getFlag("fgt", "result") ? null : "skipped", result: m.getFlag("fgt", "result") }));
  if (landedOn.length === 0) return;
  const landed = landedOn.map(({ st }) => st);

  const board = currentBoard();
  const options = new Set(landed.flatMap((s) => {
    const doc = unitActor(s.defenderId);
    if (!doc) return [];
    return [...rollOptionsFor({ attacker: null, defender: unitOf(doc, board) })].filter((o) => o.startsWith("target:"));
  }));
  // ...and the Attack's own facts, its kind and what made it: King's
  // Reflection pays *"upon performing a successful Normal Attack"*, and
  // Rhongomyniad *"for every Unit hit by this NP"* (#362).
  const attackerUnit = unitOf(attackerDoc, board);
  for (const o of rollOptionsFor({ attacker: attackerUnit, defender: null, attack: landed[0].attack ?? null })) {
    if (o.startsWith("attack:")) options.add(o);
  }
  // The Units it landed on, for a handler that pays per Unit: Anti-Spirit
  // Combat's *"1 additional Mythos Counter for every Unit with those
  // Attributes hit by a successful Attack"* (#362 reading 4).
  const targets = [...new Set(landed.map((s) => s.defenderId))]
    .map((id) => unitActor(id)).filter(Boolean).map((doc) => unitOf(doc, board));
  // A Crit when any Unit it landed on was critted (#239 reading 2): the 'Gogh'
  // buff takes two stages *"if the Attack was a Crit"*, once per Attack.
  if (landedOn.some(({ message }) => message.getFlag("fgt", "result")?.flags?.isCrit)) options.add("attack:crit");
  const intents = fireEvent("attackLanded", [attackerUnit], {
    tick: currentMoment().tick ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    options,
    targets,
    rolls: {},
  });
  if (intents.length === 0) return;
  // On the Attack's last card, as `attackPerformed`'s lines are (#202).
  const rows = await applyWithLines(intents, "attackLanded");
  if (rows.length === 0) return;
  const { message, st } = landedOn.at(-1);
  await message.setFlag("fgt", "effects", [...(message.getFlag("fgt", "effects") ?? []), ...cardRows(rows)]);
  await updateAttackCard(message, st);
}

/**
 * The Holy Grail under a Noble Phantasm's area, once per Combat Phase.
 *
 * *"If the Holy Grail is hit by an AoE NP that deals damage, it has a chance of
 * being destroyed. The chance is X%, where X = the amount of damage dealt by
 * the NP divided by 20."* The damage is the most the NP dealt to any one Unit
 * in the phase: the Grail is not a Unit and takes no damage of its own, and
 * "the amount of damage dealt by the NP" is the NP's number. Nothing wrote
 * `grailDestroyed` before this (#104).
 *
 * @param {object} state
 * @param {object[]} siblings the phase's chat messages
 * @param {object} board
 * @returns {Promise<void>}
 */
async function grailUnderNP(state, siblings, board) {
  if (!isNPAttack(state.attack)) return;
  const dealt = Math.max(0, ...siblings.map((m) => m.getFlag("fgt", "result")?.total ?? 0));
  const roll = (await new Roll("1d100").evaluate()).total;
  const strike = grailStrike({ grail: board.grail, areaPanels: state.attack?.areaPanels ?? [], dealt, roll });
  if (!strike.struck) return;
  await applyBatch([I.log({ kind: "grailStruck", damage: dealt, chance: strike.chance, roll, destroyed: strike.destroyed })], "grail");
  if (strike.destroyed) await currentWar()?.update({ "system.grailDestroyed": true });
}

/**
 * Why the Luck rung this Process waits on is closed to its Unit, or null when
 * it is open (or the Process waits on no Luck rung).
 *
 * *"Luck Check cannot be used by the involved Units."* Achilles's duel removes
 * the OPTION rather than penalising the roll, and Beginner and Intermediate
 * remove the Luck Check entirely (Ch. 29). Either way the rung is declined
 * with a reason rather than offered and refused -- declining is a legal edge on
 * every Luck rung, and a player who expected the option is owed the sentence
 * saying why it is gone.
 *
 * One reader for the drive, the answer and the resume (#252): the drive asked
 * it only once a rung needed nobody, and a Luck rung always needs its Unit, so
 * an Intermediate card offered *"Contest (costs 1 Luck)"* and a press rolled it.
 *
 * @param {object} state
 * @returns {"luckChecksRemoved"|"luckChecksBlocked"|null}
 */
export function closedLuckRung(state) {
  const prompt = process.pendingPrompt(state);
  if (prompt?.kind !== "luckCheck") return null;
  return luckClosedFor(prompt.unitId);
}

/**
 * Why a Luck Check this Unit would choose is closed, or `null` when it is open.
 *
 * The War's difficulty removes it, or a field blocks it. Asked of the rungs a
 * Unit chooses only: a check an ability imposes is rolled regardless (#339
 * rulings 34, 38).
 *
 * @param {string} unitId
 * @returns {"luckChecksRemoved"|"luckChecksBlocked"|null}
 */
function luckClosedFor(unitId) {
  const board = boardSnapshot();
  if (!luckChecksApply(board?.difficulty)) return "luckChecksRemoved";
  const asked = unitActor(unitId);
  if (asked && luckChecksBlocked(unitOf(asked, board))) return "luckChecksBlocked";
  return null;
}

/**
 * Execute one state that resolves without asking anybody.
 * @param {object} state
 * @param {object} message
 * @returns {Promise<object>}
 */
async function runAutomaticStep(state, message) {
  // A defender that takes no action answers its own rungs (#188).
  const inert = process.inertAnswer(state);
  if (inert) return process.advance(state, inert);
  // ...and one that answers its reaction rung the same way every time (#353).
  const forced = process.forcedAnswer(state);
  if (forced) return process.advance(state, forced, { reason: "forced" });

  // A Luck rung its Unit cannot take is declined here, with its reason, before
  // any card shows it (`closedLuckRung`).
  const closed = closedLuckRung(state);
  if (closed) return process.advance(state, "declined", { reason: closed });

  switch (state.state) {
    case "heelResolve": {
      // The declared weak-point attack, rolled in place of the damage. Both
      // outcomes are terminal for the attack, which is what makes declaring it
      // a gamble rather than a free extra.
      const out = await resolveWeakPoint(state, { board: boardSnapshot() });
      // The permanent mark, before the damage it accompanies: `heelWounded`
      // takes Andreias Amarantos away, and the attack that struck the Heel
      // should not still be measured against it.
      const marks = [...(out.spends ?? []), ...weakPointIntents(state, out.onSuccess)];
      if (marks.length > 0) await applyBatch(marks, "weakPoint");
      const next = process.advance(state, out.event, out.detail);
      // A successful Heel Attack goes through every defence he has. The flag
      // travels on the attack, so the pipeline reads it the same way it reads
      // `pierce` (`rules/damage/pipeline.mjs#bypassesDefence`).
      return out.event === "success"
        ? { ...next, attack: { ...next.attack, ignoresDefensiveBuffs: true } }
        : next;
    }
    case "objectResolve": {
      // An Attack aimed at an object its defender holds (Prelati's Spellbook,
      // #323): he takes the hit, it survives, or it is destroyed, in place of
      // the damage. The destruction is written before the Process moves on.
      const out = await resolveObjectAim(state, { board: boardSnapshot() });
      if (out.spends.length > 0) await applyBatch(out.spends, "objectLuck");
      const next = process.advance(state, out.event, { ...out.detail, rollRecords: out.rollRecords });
      if (out.event === "destroyed") {
        const { destroyHeldObject } = await import("./held-object.mjs");
        await destroyHeldObject(state.defenderId, state.aimedAt?.specId, { attackerId: state.attackerId });
      }
      return next;
    }
    case "damage": {
      // An ally about to receive this may be taken out of it (#385 readings 34, 35):
      // no damage and no riders, on the card, and the Attack goes on for the others.
      {
        const rescued = await offerAllyCapture(state);
        if (rescued) {
          await message.setFlag("fgt", "damage", 0);
          const said = message.getFlag("fgt", "effects") ?? [];
          const rescuedRows = cardRows([rescued]);
          await message.setFlag("fgt", "effects", [...said, ...rescuedRows]);
          return process.advance(state, "cancelled");
        }
      }
      // AUTOMATIC handlers first, then the offer. The attacker's own window
      // below asks the player for something; this pays out a rule that needs no
      // asking, and it has to run before anything is computed for the same
      // reason the window does -- what it changes is an INPUT to the
      // computation, not a modifier on the result.
      //
      // Kiritsugu's Suppression is the only source: *"remove 1 buff from the DU
      // at the start of the Damage Step"*. The buff it takes may be the Def Up
      // that would otherwise reduce this very hit, so running it later leaves
      // it correct-looking and inert.
      const startRows = await fireDamageStepStart(state);

      // "Used at the start of a Damage Step when performing an Attack" -- the
      // attacker's own window, asked before anything is computed, because what
      // it grants is an input to the computation. Recorded on the state so
      // `applyDamage` can fold the chosen abilities' rules into this one
      // attack and nothing else (Ch. 17).
      state = await offerAttackerWindow(state, DAMAGE_STEP_WINDOW, message);

      // Phases that resolve BEFORE the damage, because the damage depends on
      // them. Scáthach's Gáe Bolg Alternative is the case: *"has a 75% chance
      // of inflicting Instakill. **If Instakill is not inflicted**, this NP
      // deals 3.5x damage plus 100."* The branch cannot be expressed as a
      // rider, because a rider fires after a damage step that should not have
      // happened.
      //
      // A barrier that holds riders (Rho Aias) keeps back what this NP would
      // put on the defender, here and after the damage, until it knows whether
      // it held (ruled 2026-10-16, #208). Kept back, they shape nothing: a held
      // Instakill is not inflicted, so Gáe Bolg Alternative's damage runs and
      // the barrier takes it.
      const heldBy = barrierHolding(state);
      /** @type {object[]} */
      let held = [];
      const holding = { riders: heldBy ? "hold" : "land", heldBy, held };
      const before = await applyAbilityEffects(state, { flags: {} }, { when: "beforeDamage", ...holding });
      const skipped = damageSuppressedBy(state, before);

      // A pre-damage phase can empty a Health bar without any damage being
      // dealt: `Instakill` is "Health reduced to 0", and the damage step that
      // would normally notice is the one it just suppressed. Without this the
      // Servant sits at 0 Health, undefeated, and takes its next turn.
      //
      // Through the same defeat chain damage uses, so `Guts` and God Hand get
      // their say -- which is the difference between Instakill and Death, and
      // the reason the two are separate effects.
      if (skipped) await resolveEmptiedDefender(state);

      // The attacker's own spend before the damage it raises: Ruffian's
      // *"whenever Yan Qing deals damage with an Attack, he can spend X
      // Agility"*, once per Process, after the DU's reaction (#253 reading 2).
      // Not when the damage was already refused: there is nothing to raise.
      if (!skipped) {
        const { offerOptionalCosts } = await import("./optional-costs.mjs");
        const attackerDoc = unitActor(state.attackerId);
        const defenderDoc = state.defenderId ? unitActor(state.defenderId) : null;
        const board = currentBoard();
        const attackerUnit = attackerDoc ? unitOf(attackerDoc, board) : null;
        const defenderUnit = defenderDoc ? unitOf(defenderDoc, board) : null;
        if (attackerUnit?.optionalCosts?.some((c) => c.timing === DAMAGE_STEP_WINDOW)) {
          await offerOptionalCosts({
            unitIds: [state.attackerId],
            timing: DAMAGE_STEP_WINDOW,
            groupId: state.groupId ?? null,
            scope: message.id,
            options: rollOptions(attackerUnit, defenderUnit, state),
          });
        }
      }

      const result = skipped
        ? { total: 0, flags: { suppressedBy: skipped }, breakdown: [] }
        : await applyDamage(state, message);
      // A Disguise ends under one Attack's 10% of Max Health (#253 reading 13).
      if (!skipped && (result.total ?? 0) > 0) {
        const { noteHitOnDisguised } = await import("./disguise.mjs");
        await noteHitOnDisguised(state, result, (intents, cause) => applyBatch(intents, cause));
      }
      // A Feigned Defeat: she received nothing, riders included, and the
      // Attack is over for her (#249 reading 16). The card shows the hit.
      if (result.flags?.feigned) {
        await message.setFlag("fgt", "damage", result.shown);
        return process.advance(state, "feigned");
      }
      // Cancelled by the defender's curse: no damage and no effect from it, and
      // the Attack is over for him alone (#347 ruling 11).
      if (result.flags?.cancelledBy) {
        await message.setFlag("fgt", "damage", 0);
        const said = message.getFlag("fgt", "effects") ?? [];
        await message.setFlag("fgt", "effects", [...said, ...cardRows(result.lines ?? [])]);
        return process.advance(state, "cancelled");
      }

      // Riders declared in the ability's phases land only if the damage did.
      // "Deals 4x damage plus 100. Then inflicts Def Dwn" -- the "then" is
      // conditional on the attack connecting.
      // "If Heads, no damage AND EFFECTS are received." The riders are refused
      // by the same coin that refused the damage; applying them anyway would
      // make a complete negation the strongest debuff delivery in the game.
      const veiled = result.flags?.concealmentVeil?.effects === false;
      // HIT, NOT HURT: see `ridersFire` below, where the rest of this decision is read.
      const riders = ridersFire({ skipped, result });
      // The damage was RECEIVED here, before anything this attack inflicts "then".
      // Raised after the riders, it reached them: the Dioscuri's joint NP hit for
      // 734, then inflicted Def Dwn (A) and (C), and both heard that same hit --
      // Luck and Agility drained by the debuffs it had just applied (#209, live).
      // *"Whenever damage is received"* is damage after they exist.
      // A non-damaging Process deals and receives nothing (#362 Q9): no hearer
      // of damage taken or dealt, no `attackReceived`, no `attackLanded`.
      const struck = !state.attack?.nonDamaging;
      const taken = riders && struck ? await fireDamageTaken(state, result) : { records: [], rows: [] };
      // ...and `attackReceived`, once per Attack on each Unit it successfully
      // Attacked, at that Unit's first such Process and before its riders, so a
      // Def Dwn this Attack inflicts does not hear the Attack that inflicted it
      // (#239 readings 3a, 3b). A Knockback's measured damage is not an Attack.
      const receivedRows = struck && successfullyAttacked({ skipped, result }) && !state.attack?.plainDamage
        && claimReceived(state, message) ? await fireAttackReceived(state, result) : [];
      // Broken: what was kept back lands now, after the damage, then the rest.
      // Held: it is dropped, and the card says so.
      const broke = Boolean(heldBy) && result.flags?.barrierBroken === true;
      const released = broke && !(skipped || veiled)
        ? await applyAbilityEffects(state, result, { when: "beforeDamage", riders: "heldOnly" })
        : [];
      if (broke) held = [];
      // Fire on a Frozen Unit: *"Any Fire damage removes Freeze with no damage
      // or effects"* (Appendix A). Its riders are refused like a complete
      // negation's; the hit's `damageTaken` still fires, so Soaked is consumed
      // by the same Fire (design R2, 2026-09-16). Burn landed here (#258, live).
      const freezeBroken = result.flags?.negatedBy === "Freeze broken by Fire";
      const applied = (skipped || veiled || freezeBroken) ? [] : [
        ...released,
        ...await applyAbilityEffects(state, result, heldBy && !broke ? { riders: "hold", heldBy, held } : {}),
      ];
      // ...and a rider can empty one too. Maria the Ripper's *"Then, has a 50%
      // chance of inflicting Instakill"* lands after the damage, and left
      // Medusa at 0 Health, undefeated, on the board (#185).
      if (applied.length > 0) await resolveEmptiedDefender(state);

      // §E's `damageStepEnd`, fired for the first time. It has been in the
      // event reference since the reference was written and nothing ever
      // raised it, so a handler authored against it could not fire -- which
      // stayed invisible only because no content used it. Scáthach's Alpi is
      // the first: *"NP Cooldown is reduced by ½◈ Turns at the end of the
      // Damage Step when a successful Attack is performed."*
      //
      // HIT, NOT HURT, as the riders below (ruled 2026-10-14, #204 LI): a Unit
      // Blocked or cut to 0 was still hit, so Castor, Bašmu's Poison and the
      // Circuits pay out as App. E always said. It read `result.total > 0`,
      // and the reference and the code disagreed for every listener.
      const stepEnd = riders ? await fireDamageStepEnd(state, result) : { rows: [], records: [] };
      // Insect Eater: a successful Attack's chance, at the end of this DU's last
      // Damage Step (#385 reading 22). A non-damaging Process has none.
      const theft = riders && struck ? await (await import("./stolen-skills.mjs")).rollSkillTheft(state) : [];
      // *"Then, if there are any Units inside Bug Space, they are all forcefully
      // released"*: this one has had its Process (#385 reading 40).
      {
        const struckDoc = state.defenderId ? unitActor(state.defenderId) : null;
        if (struckDoc?.system?.heldStruck) {
          const { forceOut } = await import("./bug-space.mjs");
          await forceOut(unitActor(state.attackerId), [struckDoc]);
        }
      }
      // Terrain the attack itself changes (Ch. 26): Fire in a Forest makes
      // Burning on Tails, and a Meadow is consumed by the attack that used it.
      // `rules/terrain.mjs#terrainConversions` has computed both since terrain
      // shipped and NOTHING HAS EVER ASKED IT -- the same collected-and-inert
      // shape as `fireEvent`, the ZON tables and the element modifiers.
      if (!skipped) await applyTerrainConversions(state, result);
      // Riders, which need the victim as well as the fact that it landed.
      //
      // HIT, NOT HURT. This pair read `!skipped && result.total > 0` from the
      // day it was written, while `applyAbilityEffects` eleven lines above ran
      // on `!(skipped || veiled)` -- so the two halves of "riders" disagreed
      // about a defender whose reductions reached zero, and every on-hit rider
      // in Appendix A was silent against exactly the targets worth riding.
      // `rules/damage/riders.mjs` is now the single decision, with the reasons.
      const dealt = riders && struck ? await fireDamageDealt(state, result) : { records: [], rows: [] };
      // Its mirror on the Unit that took it, `damageTaken`, is raised above,
      // before the riders.

      await message.setFlag("fgt", "damage", result.total);
      // What the card said BEFORE this step stays: Clairvoyance's clock cut at
      // the declaration was replaced by the damage rows (#326, found pressing).
      // Kept once, so a step run again writes the same card.
      const said = message.getFlag("fgt", "effectsBeforeDamage") ?? (message.getFlag("fgt", "effects") ?? []);
      if (!message.getFlag("fgt", "effectsBeforeDamage")) await message.setFlag("fgt", "effectsBeforeDamage", said);
      await message.setFlag("fgt", "effects", [...said, ...cardRows([
        ...startRows, ...before, ...applied, ...held, ...(result.lines ?? []), ...taken.rows, ...receivedRows, ...theft, ...dealt.rows, ...stepEnd.rows,
      ])]);
      return process.advance(state, "done", {
        total: result.total, rollRecords: [...(result.modifierRolls ?? []), ...taken.records, ...dealt.records, ...stepEnd.records],
      });
    }
    case "injury":
      await applyInjury(state, message);
      return process.advance(state, "done");
    case "missed":
      // A self phase that comes whether or not the Attack lands (#348 ruling 8).
      await selfPhasesOnMiss(state, message);
      return process.advance(state, "done");
    case "noDamage":
    case "facing":
      if (state.state === "noDamage") await selfPhasesOnMiss(state, message);
      // Facing: the defender turns to face the attacker, but not for AoE.
      if (state.state === "facing" && process.shouldUpdateFacing(state)) {
        await applyFacing(state);
      }
      return process.advance(state, "done");
    case "counter": {
      // The end of the Process, before its Counter: Kazıklı Bey's Active 2 is
      // offered here to the AU and the DU (#330 ruling 25), and the AU's use
      // closes the DU's Counter (KB.nocounter). Once per Process.
      if (state.processEndOffered === undefined && !state.isCounter) {
        state = await offerProcessEnd(state, message);
      }
      // Step 6 used to `advance(state, "done")` unconditionally — the rung was
      // reached and never asked anybody anything. Deciding eligibility here is
      // what turns it into a real offer: an eligible defender stops the ladder
      // and is asked, an ineligible one drives straight through as before.
      if (state.counterAvailable !== undefined) return process.advance(state, "done");

      const available = counterAvailable(state);
      // Ch. 21's redirect, decided here for the same reason `counterAvailable`
      // is: it needs positions, and this file can see them while the pure
      // module cannot. Recorded once, so the armed bar and the resolution
      // cannot disagree about who is being protected.
      const rungBoard = boardSnapshot();
      const redirectId = available
        ? counterRedirect(unitFrom(rungBoard, unitActor(state.attackerId)), rungBoard)
        : null;
      await message.setFlag("fgt", "counter", { available, redirectId });
      const marked = { ...state, counterAvailable: available, counterRedirectId: redirectId };
      return available ? marked : process.advance(marked, "done");
    }
    default:
      return process.advance(state, "done");
  }
}

/* -------------------------------------------------------------------------- */
/*  Steps                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The caster's own after-damage phases that come whether or not the Attack
 * lands (`alsoOnMiss`), on a Process that missed or was Evaded: Haradhanu
 * Janaka's *"Next, apply Heal Up for 1◈ Turns to Sita"* (#348 ruling 8). Once
 * per group, as the hit path pays them; said on the Attack's card. A phase
 * without the flag is the hit's, as before: a sheet states its own.
 *
 * @param {object} state the Combat Process
 * @param {object} message its card
 * @returns {Promise<void>}
 */
async function selfPhasesOnMiss(state, message) {
  if (state.isCounter || !isFirstOfGroup(state)) return;
  const attackerDoc = unitActor(state.attackerId);
  const ability = state.attack?.abilityId ? attackerDoc?.items?.get(state.attack.abilityId) : null;
  const phases = (ability?.system?.phases ?? []).filter((p) => p.alsoOnMiss && p.target === "self"
    && (p.kind === "applyEffects" || p.kind === "applyEffect"));
  if (phases.length === 0) return;
  const attackerUnit = unitFrom(boardSnapshot(), attackerDoc);
  const rows = [];
  for (const phase of phases) {
    rows.push(...await applyDeclaredEffects(effectSpecsOf(phase), ability,
      { ...state, defenderId: state.attackerId }, attackerUnit, { phase }));
  }
  if (rows.length > 0 && message) {
    await message.setFlag("fgt", "effects", [...(message.getFlag("fgt", "effects") ?? []), ...cardRows(rows)]);
  }
}

/**
 * Roll the `1d100` for every probabilistic check contribution this unit has.
 *
 * The caller-rolls contract, one more time: `checkPlan` is pure and reads
 * totals out of a map keyed by the contribution's source. Without this the
 * chance would have to be rolled inside the rules layer, and an 80% forced
 * table would stop being reproducible from a recorded roll.
 *
 * @param {object} unit
 * @param {string} check
 * @returns {Promise<Record<string, number>>}
 */
async function rollCheckChances(unit, check, direction = "imposed") {
  /** @type {Record<string, number>} */
  const rolls = {};
  for (const spec of pendingCheckRolls(unit, check, { direction })) {
    rolls[spec.key] = (await new Roll(spec.formula).evaluate()).total;
  }
  return rolls;
}

/**
 * Roll the Evade. The table is chosen by comparing current Agility, and Mad
 * Enhancement forces the unfavourable one regardless.
 * @param {object} state
 * @returns {Promise<object>}
 */
async function rollEvade(state) {
  // From the BOARD, not a bare `unitSnapshot`. `unitFrom`'s own docstring
  // makes the argument -- a re-projected unit carries none of the auras or
  // field interior rules it is standing in -- and this rung took the bare
  // projection anyway, so no aura and no bounded field has ever moved an Evade
  // roll. Ozymandias's Complex is *"when performing Evade and Luck Check
  // Rolls, the number rolled is increased by 2"*; Doomsday Come's Innocent
  // World says +4 on two of its six branches. All of it landed on the
  // snapshot and none of it on the die.
  const board = currentBoard();
  const attacker = unitFrom(board, unitActor(state.attackerId));
  const defender = unitFrom(board, unitActor(state.defenderId));
  const roll = await new Roll("1d20").evaluate();

  // Everything the defender's own abilities have to say about Evade -- Mad
  // Enhancement's forced table, an Agility check penalty, a granted
  // auto-evasion -- arrives through the plan rather than being named here.
  //
  // Plus what the ATTACKER imposes on it. EMIYA's Clairvoyance forces the
  // defender onto the unfavourable table 80% of the time, which is a rule on
  // his sheet and not on theirs, so it can never come from their own plan.
  const options = rollOptions(attacker, defender, state);
  const plan = mergePlans(
    // The defender's OWN plan needs its dice too. It was built without any, so
    // a rolled check modifier the defender carries -- Goddess of War's clause 3
    // is the corpus's only one -- resolved against an empty roll table and
    // contributed nothing (Ch. 46 §46.4-N).
    checkPlan(defender, "evade", { options, rolls: await rollCheckChances(defender, "evade", "outgoing") }),
    checkPlan(attacker, "evade", {
      direction: "imposed", options, rolls: await rollCheckChances(attacker, "evade"),
    }),
  );
  const attackProperties = [];
  if (state.attack?.aim) attackProperties.push("aim");
  if (isNPAttack(state.attack)) attackProperties.push("np");

  const outcome = evadeCheck({
      roll: roll.total,
      agility: defender.agility,
      // *"Dodge/Substitution has no effect"* while Aphotic (#353).
      hasDodge: (defender.effects ?? []).includes("dodge")
        && !(defender.suppressions ?? []).some((s) => s.scope === "dodge"),
      attackHasAim: Boolean(state.attack?.aim),
      forceUnfavourable:
        plan.forceTable === "unfavourable" || defender.agility < attacker.agility,
      autoSucceed: plan.autoSucceed,
      attackProperties,
      // "Cannot be Evaded except with Dodge", and "if any Evade fails, the
      // remaining hits cannot be Evaded". The second is the same rule with an
      // empty permit list -- nothing gets through -- so one field says both.
      evadableOnlyBy: evadePermit(state),
      held: defender.effects ?? [],
      modifiers: [...evadeModifiers(state, attacker, defender), ...plan.modifiers],
  });

  return {
    ...outcome,
    spends: spentBy(outcome, plan, defender),
    formula: roll.formula,
    // Ch. 13: every roll files a record, so a failed Evade can be read back as
    // "the die was low" or "the wrong table was used" instead of one number.
    rollRecord: rollLog.fromCheck({ ...outcome, chances: plan.chances }, {
      id: `${state.attackerId}:${state.defenderId}:evade:${currentWar()?.system?.globalTurn ?? 0}`,
      globalTurn: currentWar()?.system?.globalTurn ?? 0,
      entryId: "evade-",
      formula: roll.formula,
      purpose: `${shownName(defender)} evades ${shownName(attacker)}`,
      actorId: state.defenderId,
    }),
  };
}

/**
 * The effect an automatic Evade spends a use of, when it had uses to spend.
 *
 * `evadeCheck` takes Dodge first, then the plan's `AutoSucceed`; a charge-less
 * one (a timed Evade with no count) spends nothing.
 *
 * @param {object} outcome `evadeCheck`'s
 * @param {object} plan the merged check plan
 * @param {object} defender the defender's board unit
 * @returns {string|null} the effect document's id, or its definition's
 */
function spentBy(outcome, plan, defender) {
  if (!outcome?.automatic || !outcome.success) return null;
  if (outcome.modifiers?.[0]?.source === "Dodge") {
    const dodge = (defender?.effectInstances ?? []).find((e) => e.defId === "dodge" && (e.uses ?? 0) > 0);
    return dodge ? "dodge" : null;
  }
  return plan.autoSucceed?.uses ? (plan.autoSucceed.defId ?? null) : null;
}

/**
 * Say that a reaction ability was refused when pressed -- to the player who
 * pressed it.
 *
 * The reaction resolves on the active GM, so a toast lands on the GM's screen
 * and nowhere else: Rho Aias refused for want of restored Health showed
 * Player1 nothing, and the Noble Phantasm simply hit (#208, live). A whisper
 * to the owners and the GM, worded, plus the toast for whoever is running it.
 *
 * @param {object} owner the actor whose ability it is
 * @param {object} used the ability Item
 * @param {string} reason a refusal key or a sentence
 * @returns {Promise<void>}
 */
async function tellReactionRefused(owner, used, reason, detail = {}) {
  const key = `FGT.Skill.Reason.${reason}`;
  // ...else the words the bar and the sheet give the same reason (#244 review).
  const barKey = `FGT.Ability.Refused.${reason}`;
  const worded = game.i18n.has?.(key) ? game.i18n.localize(key)
    : game.i18n.has?.(barKey) ? game.i18n.format(barKey, detail ?? {}) : String(reason);
  // Escaped: a name or a thrown message is text, not markup (#209 review).
  const escape = foundry.utils.escapeHTML;
  const text = game.i18n.format("FGT.Skill.Refused", { name: escape(used.name), reason: escape(worded) });
  ui.notifications?.warn(text);
  const whisper = game.users
    .filter((u) => u.isGM || owner?.testUserPermission?.(u, "OWNER"))
    .map((u) => u.id);
  // A whisper that fails to post is logged, not left as an unhandled rejection
  // in the caller's `.catch` (#209 review).
  await ChatMessage.create({ content: `<p>${text}</p>`, whisper, speaker: publicSpeakerFor(owner) })
    .catch((err) => console.error("FGT | The refusal could not be posted:", err));
}

/**
 * What this attack says a reaction rung MEANS, if it says anything.
 *
 * One ability in the corpus declares one: Nemo's *Quickfire*, whose Evade rung
 * resolves to an emitted option rather than to a die. Read off the attacking
 * ability rather than off the attack spec, because it changes the ladder's
 * behaviour rather than the damage, and the ladder already has the ability to
 * hand.
 *
 * @param {object} state
 * @param {string} rung `"evade"`, `"block"` or `"counter"`
 * @returns {object|null}
 */
function reactionOverrideFor(state, rung) {
  const abilityId = state.attack?.abilityId;
  if (!abilityId) return null;
  const ability = unitActor(state.attackerId)?.items.get(abilityId);
  return ability?.system?.reactionOverride?.[rung] ?? null;
}

/**
 * Which effects, if any, are the ONLY things that may evade this attack.
 *
 * `null` means the ordinary ladder. A list means the attack narrows it, and an
 * **empty** list means nothing evades at all — which is how *"if any Evade
 * fails, the remaining hits cannot be Evaded"* is expressed: the permit exists
 * and admits nobody.
 *
 * The multi-hit half is read off the SIBLING Processes, because that is where
 * the earlier hits are. Each hit of a `repeat` attack is its own Combat Process
 * (`resolveAttack`), so "the remaining hits" is a question about the group.
 *
 * @param {object} state
 * @returns {string[]|null}
 */
function evadePermit(state) {
  // An attack only its own check avoids. Its Evade rung is closed at
  // declaration; this is the same refusal for an automatic evasion, Dodge
  // included, which never asks the rung (#204 reading 15).
  if (state.attack?.unavoidable) return [];
  // Aim closes every automatic evasion too: Dodge, the Evade buff, Trofa.
  if (state.attack?.aim) return [];
  // Only a Luck Check evades it (Yuugao): every Evade fails, an automatic one
  // included, and the ladder goes on to Lucky Evasion (#249 reading 23).
  if (state.attack?.evadeOnlyByLuck) return [];
  const declared = state.attack?.evadableOnlyBy ?? [];
  if (state.attack?.noEvadeAfterFail && siblingEvadeFailed(state)) return [];
  return declared.length > 0 ? declared : null;
}

/**
 * Has an earlier hit of this same declaration already failed to be evaded?
 *
 * Same `groupId`, same attacker, same defender — the three keys every other
 * cross-sibling question in this file uses (`alreadyInjuryRolled`), and for the
 * same reason: a Counter shares the parent's group, and one Unit can be caught
 * by two different attackers inside one Combat Phase.
 *
 * @param {object} state
 * @returns {boolean}
 */
/**
 * Whether another Process of this declaration, by the same attacker, is still open.
 *
 * Read from the messages, as `siblingEvadeFailed` is: `closeRung` writes a
 * Process's own flag before it asks, so of two closing together the second
 * always sees the first done.
 *
 * @param {object} state
 * @returns {boolean}
 */
function siblingStillOpen(state) {
  if (!state.groupId) return false;
  return game.messages.some((m) => {
    const raw = m.getFlag("fgt", "process");
    if (!raw) return false;
    const sibling = typeof raw === "string" ? JSON.parse(raw) : raw;
    return sibling.groupId === state.groupId
      && sibling.attackerId === state.attackerId
      && !process.isComplete(sibling);
  });
}

function siblingEvadeFailed(state) {
  return game.messages.some((m) => {
    const raw = m.getFlag("fgt", "process");
    if (!raw) return false;
    const sibling = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (sibling.groupId !== state.groupId) return false;
    if (sibling.attackerId !== state.attackerId) return false;
    if (sibling.defenderId !== state.defenderId) return false;
    return (sibling.history ?? []).some((h) => h.state === "evadeRoll" && h.event === "fail");
  });
}

/**
 * @param {object} state
 * @param {object} attacker
 * @param {object} defender
 * @returns {Array<{source: string, value: number}>}
 */
function evadeModifiers(state, attacker, defender) {
  const mods = [];
  // What the ABILITY imposes. "If the DU Evades, its Evade Roll is increased by
  // 3" -- Toole Fragarach and Hallowed Sea God's Sword both say it, and there
  // was no way to author it: every entry below is a property of the attack's
  // KIND or of the defender's own effects.
  if (state.attack?.evadeModifier) {
    // Named, not "the attack": a roll log that says why a die was three higher
    // is the difference between a rule the table can check and a number that
    // appeared. `abilityId` is on the state; the document may be gone by the
    // time a log is read, so the fallback is honest rather than absent.
    const source = state.attack.abilityId
      ? (shownAbility(unitActor(state.attackerId)?.items?.get(state.attack.abilityId)) || "the attack")
      : "the attack";
    mods.push({ source, value: state.attack.evadeModifier });
  }
  if (isNPAttack(state.attack)) mods.push({ source: "attack is an NP", value: 3 });
  if (state.isAoE) mods.push({ source: "attack is AoE", value: 2 });
  // Appendix C.1, from the side +1 and from behind +2 -- single-target attacks
  // only, from the cone stamped at the declaration (#184).
  // A Process built elsewhere (a pre-emption) carries no stamp: read it now.
  const directional = directionalEvade(state.cone ?? attackCone(defender, attacker), Boolean(state.isAoE));
  if (directional) mods.push(directional);
  // Slow's +2 and Blind's +3 are authored on their effects (`slow.yml`,
  // `blind.yml`) and reach this roll through the defender's check plan; read
  // here as well, each counted twice -- *"Blind 3"* and *"blind 3"* on one
  // Evade (#258, live) -- and Blind's Eye of the Mind and Clairvoyance
  // exemptions never applied to the second. Immobilize authors none.
  if ((defender.effects ?? []).includes("immobilize")) mods.push({ source: "Immobilize", value: 4 });
  // "If the DU Evades, the Evade Roll is increased by 4" -- at A+. From the RANK
  // TABLE, not the literal: `presenceConcealmentEvade` has been in
  // `domain/tables.mjs` since the tables were transcribed with nothing reading
  // it, and the corpus uses the skill at five different ranks. Serenity's A+ is
  // 4 and would have been right by accident; Yan Qing's C is 3.
  // A GRANTED concealment carries its own Rank and Evade (Dongyū's C+ at +2,
  // #249): `concealmentProfile` is the one reader of both.
  if (isConcealed(attacker)) {
    const { rank, evade } = concealmentProfile(attacker);
    mods.push({ source: `Presence Concealment ${rank ?? ""}`.trim(), value: evade });
  }
  return mods;
}

/**
 * @param {object} state
 * @returns {Promise<object>}
 */
async function rollLuck(state) {
  const prompt = process.pendingPrompt(state);
  // From the board, for the reason `rollEvade` records above.
  const board = currentBoard();
  const unit = unitFrom(board, unitActor(prompt.unitId));
  const opponentId = prompt.side === "attacker" ? state.defenderId : state.attackerId;
  const opponent = unitFrom(board, unitActor(opponentId));
  const roll = await new Roll("1d20").evaluate();

  const plan = checkPlan(unit, "luck");
  const outcome = luckCheck({
    roll: roll.total,
    luck: unit.luck,
    opposingLuck: opponent.luck,
    hasBoost: (unit.effects ?? []).includes("luckBoost") || plan.forceTable === "favourable",
    hasLoss: (unit.effects ?? []).includes("luckLoss") || plan.forceTable === "unfavourable",
    modifiers: plan.modifiers,
  });

  // A Luck Check costs 1 Luck whether or not it succeeds.
  await applyBatch([I.statDelta(prompt.unitId, "luck.value", -1)], "luckCheck");
  return {
    ...outcome,
    formula: roll.formula,
    rollRecord: rollLog.fromCheck(outcome, {
      id: `${prompt.unitId}:luck:${currentWar()?.system?.globalTurn ?? 0}:${state.history.length}`,
      globalTurn: currentWar()?.system?.globalTurn ?? 0,
      entryId: "luck",
      formula: roll.formula,
      purpose: `${shownName(unit)} contests ${shownName(opponent)}`,
      actorId: prompt.unitId,
    }),
  };
}

/**
 * Turn Civilian-kill descriptors into intents.
 * @param {object[]} descriptors
 * @param {string|null} [killerId] the attacker, who killed them (#185)
 * @returns {object[]}
 */
function civilianIntents(descriptors, killerId = null) {
  return descriptors.map((d) => {
    switch (d.kind) {
      case "defeat": return I.defeat(d.unitId, d.cause, killerId);
      case "heal": return I.heal(d.unitId, d.amount, d.source);
      case "statDelta": return I.statDelta(d.unitId, d.stat, d.delta);
      default: return I.log({ kind: "unappliedCivilianEffect", effect: d.kind, unitId: d.unitId });
    }
  });
}

/**
 * Every cost this use would incur, before supersession.
 *
 * The Noble Phantasm cost is the one the rules layer computes; the rest are
 * standing charges the ability or an active platform declares. They arrive here
 * as a flat list precisely so `resolveCosts` can see all of them at once --
 * supersession is a relation between costs, and a cost paid before its
 * supersessor is known has already been paid wrongly.
 *
 * @param {object} args
 * @returns {object[]}
 */
function pendingCosts({ usage, ability, self, master, board, use = {} }) {
  /** @type {object[]} */
  const out = [];

  if (usage.cost) out.push({ ...usage.cost, id: "npCost" });
  // The price of a use ON its Cooldown (Arturia's Mana Burst).
  if (usage.overCooldown) out.push(usage.overCooldown);

  // Standing per-use costs the ability declares, each with its own id so
  // something else can name it in `supersedes`. Expanded in the RULES layer so
  // the Skill path pays them too -- it did not, and four abilities across three
  // Servants declare costs and resolve that way (Ch. 46 §46.4-T).
  out.push(...additionalCostsFor({ ability, self, master, turnsPerRound: warRule("turnsPerRound"), use }));

  // A platform this Servant owns may replace the NP cost outright (Ch. 27).
  const platform = (board.units ?? []).find(
    (u) => u.kind === "platform" && u.ownerId === self.id && u.upkeep,
  );
  if (platform?.upkeep) {
    out.push({
      kind: "masterHealth",
      amount: platform.upkeep.amount ?? 0,
      unitId: master?.id ?? null,
      id: `upkeep:${platform.id}`,
      supersedes: platform.upkeep.supersedes ?? [],
    });
  }

  return out;
}


/**
 * An ability's own **Total Damage** modifiers, resolved against its user.
 *
 * Stage 15 multiplies the finished number, where stage 4 pools every
 * percentage additively eleven stages earlier -- Ch. 22's dividing line, and
 * the difference between "damage dealt is increased" and "TOTAL damage dealt
 * is increased".
 *
 * `perResource` counts a pool: *"increased by 10% for every Galleon Token on
 * herself"*. At zero it contributes nothing and is dropped, which is why the
 * penalty band is a separate clause rather than a floor on this one.
 *
 * @param {object|null} ability
 * @param {Set<string>} options the attack's roll options, for predicates
 * @param {object} self the attacker's snapshot
 * @returns {object[]} `{key, factor, source}` entries for stage 15
 */
function totalModifiersFor(ability, options, self, block = undefined, { areaCount = 1 } = {}) {
  const authored = (block === undefined ? resolvedDamage(ability, options) : block)?.totalModifiers ?? [];
  /** @type {object[]} */
  const out = [];

  for (const m of authored) {
    if (!testPredicate(m.predicate, { options })) continue;
    const per = m.perResource ?? null;
    let percent = m.value ?? 0;
    if (per) {
      const pool = self?.resources?.[per.resource];
      const held = typeof pool === "number" ? pool : (pool?.value ?? 0);
      percent *= Math.floor(held / (per.each ?? 1));
    }
    // Per Unit the Attack caught (#328 ruling 7), floored at no damage.
    if (m.perUnitInArea) percent = Math.max(-100, percent * Math.max(1, areaCount));
    if (percent === 0) continue;
    out.push({
      key: m.key ?? "totalDamage",
      factor: 1 + percent / 100,
      source: m.source ?? (ability ? shownAbility(ability) : "Total Damage"),
    });
  }
  return out;
}

/**
 * A refused Counter, in words.
 * @param {{refused: string, detail?: object|null}} counter
 * @returns {string}
 */
function counterRefusalText(counter) {
  if (counter.refused === "notACounter") return game.i18n.localize("FGT.Counter.NotACounter");
  return game.i18n.format("FGT.Counter.Refused", {
    reason: usageRefusal({ reason: counter.refused, detail: counter.detail ?? {} }),
  });
}

/**
 * Turn a refusal into something a player can act on.
 * @param {object} usage
 * @returns {string}
 */
function usageRefusal(usage) {
  const d = usage.detail ?? {};
  switch (usage.reason) {
    case "cooldown": return `it is on cooldown for another ${d.remaining} turn(s).`;
    case "round": return `it cannot be used before Round ${d.requiresRound} (this is Round ${d.round}).`;
    case "zon": return "the Servant is outside its Master's ZON.";
    case "masterHealth":
      // The strict comparison is the surprising half, so it is spelled out.
      return `its Master needs MORE than ${usage.cost.amount} Health to pay for it.`;
    case "selfHealth": return `it needs more than ${usage.cost.amount} Health to pay for it.`;
    // The amount is in TURNS, the clock's own unit (#241).
    case "sustainability": return `it needs more than ${usage.cost.amount} Turns of Sustainability.`;
    default: return usage.reason ?? "unknown reason.";
  }
}

/**
 * Pay a cost.
 *
 * `statDelta`, never `damage`: this is Health *loss* rather than damage, so it
 * must not trigger damage-keyed effects like `Dmged NP Regen` or an Injury Roll
 * (Ch. 06). Getting that wrong would make every Noble Phantasm feed its own
 * Master's triggers.
 *
 * @param {object} cost
 * @param {object} self the paying unit's snapshot, for a sustainability cost
 * @returns {object[]} intents
 */
function costIntents(cost, self) {
  const note = I.log({ kind: "cost", cost: cost.kind, amount: cost.amount, unitId: cost.unitId });
  switch (cost.kind) {
    case "masterHealth":
    case "selfHealth":
      return [I.statDelta(cost.unitId, "health.value", -cost.amount), note];
    case "sustainability":
      // An ABSOLUTE write, from `self.sustainability` -- the already-resolved
      // remaining figure -- not a relative delta against the raw stored field.
      // That field is `null` until its first write, and a Free Servant's FIRST
      // Noble Phantasm read that `null` as 0 and set the clock to 0 regardless
      // of how much it actually had (same defect `checkRemovals` had; see its
      // comment in `scheduler.mjs`).
      return [I.setResource(cost.unitId, "sustainabilityRemaining", self.sustainability - cost.amount), note];
    case "commandSpell":
      return commandSpellCostIntents(cost, self);
    default:
      return [note];
  }
}

/**
 * Hold a non-prompting rung open long enough for a Command Spell.
 *
 * Ch. 33: *"An offer that blocks resolution indefinitely is unacceptable in a
 * game with seven players."* So the wait is bounded by a setting (45s by
 * default, 0 to disable) and ends the moment somebody spends.
 *
 * It costs nothing in the common case: if no Master at the table could
 * actually use a command here, this returns immediately without waiting. That
 * matters, because most rungs of most attacks have no offer at all and a
 * blanket 45-second pause on each would be unplayable.
 *
 * Only the GM waits. The spend arrives over the socket and mutates the Process
 * from that side, which is what `interruptProcess` does.
 *
 * @param {object} message
 * @param {object} state
 * @returns {Promise<boolean>} whether an interrupt landed
 */
async function awaitInterrupt(message, state) {
  if (!game.user.isGM) return false;
  if (!process.interruptible(state)) return false;

  const seconds = warRule("commandSpellTimeout") ?? 45;
  if (seconds <= 0) return false;

  // The card's own list (`processOffers`), so the wait and the buttons answer
  // one question: it asked every Master in the world, on the board or not,
  // for any command at all.
  const { processOffers } = await import("./command-spells.mjs");
  const offers = processOffers(state);
  if (offers.length === 0) return false;
  // Every Master offered a command on this rung. When each has passed, the
  // rung goes on at once: with no way to say "none", the GM held every rung for
  // the whole window, three minutes a rung in a War set to that, and the table
  // read it as waiting on the GM (found live, 2026-10-25).
  const offered = [...new Set(offers.map((o) => o.masterId))];
  const rung = process.rungKey(state);
  const allPassed = () => {
    const passes = message.getFlag("fgt", "csPasses");
    return passes?.rung === rung && offered.every((id) => (passes.masterIds ?? []).includes(id));
  };

  // Show the rung being held BEFORE holding it. The flag and the card are
  // otherwise written only when `closeRung` ends, so for the whole wait the
  // card still showed the question just answered: a player pressed Block, saw
  // nothing happen for 45 seconds a rung, and the Command Spells this wait is
  // FOR were never on screen (found live, 2026-10-18). A later answer to the
  // old rung is refused as stale by `advanceAttack`, which reads this flag.
  const shown = process.deserialize(message.getFlag("fgt", "process"));
  if (shown.state !== state.state || (shown.history?.length ?? 0) !== (state.history?.length ?? 0)) {
    await message.setFlag("fgt", "process", process.serialize(state));
    await updateAttackCard(message, state);
  }
  const deadline = Date.now() + seconds * 1000;
  // For the pending panel: a held rung is no question of the Process's own, so
  // nothing outside the card said that the table waited for a Master (M3, live).
  await message.setFlag("fgt", "rungHeld", { rung, until: deadline });

  // The baseline is the FLAG's current value, not the in-memory state.
  //
  // Comparing against `serialize(state)` compared two different things: the
  // flag still holds the state this call started from, while `state` has
  // already advanced past it. So the very first poll saw a difference, reported
  // "somebody spent" when nobody had, and the caller then re-read the flag --
  // restoring the pre-advance state and discarding the advance.
  //
  // The effect was that any attack reaching an interruptible rung with a Master
  // able to offer a Command Spell froze there permanently. It needed a Master
  // ON THE BOARD to appear at all, which is why it survived every earlier test.
  const before = message.getFlag("fgt", "process");
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 500));
    if (message.getFlag("fgt", "process") !== before) return true;
    if (allPassed()) return false;
  }

  // Timed out. Said out loud rather than silently continuing: a player who was
  // disconnected should see that they missed the opportunity.
  await applyBatch(
    [I.log({ kind: "commandSpellWindowClosed", messageId: message.id, atState: state.state })],
    "commandSpell:timeout",
  );
  return false;
}

/**
 * Offer the end-of-Process window to both sides, and close the Counter when the
 * AU's use says so (Kazıklı Bey's Active 2, #330).
 *
 * > *"If this NP is used at the end of a Combat Process where Vlad performed
 * > the Attack; the DU cannot Counter Vlad's Attack."*
 *
 * @param {object} state
 * @param {object} message
 * @returns {Promise<object>} the state, marked as offered
 */
async function offerProcessEnd(state, message) {
  let next = { ...state, processEndOffered: true };
  for (const unitId of [state.attackerId, state.defenderId].filter(Boolean)) {
    const doc = unitActor(unitId);
    if (!doc || doc.system?.defeated) continue;
    // Asked only of a Unit holding something for this window: every Process
    // reaches here, and a snapshot per side per Process for nothing is waste.
    if (!doc.items.some((i) => windowsOf(i.system?.timing).includes(PROCESS_END_WINDOW))) continue;
    const answered = await offerAttackerWindow({ attackerId: unitId }, PROCESS_END_WINDOW, null);
    if (unitId !== state.attackerId) continue;
    const closer = (answered.castAbilities ?? []).map((id) => doc.items.get(id))
      .find((item) => item?.system?.forbidsCounterWhenAttacking);
    if (!closer) continue;
    next = { ...next, forbiddenReactions: [...new Set([...(next.forbiddenReactions ?? []), "counter"])] };
    const line = game.i18n.format("FGT.Window.CounterClosed", {
      target: shownNameById(state.defenderId), ability: closer.name,
    });
    await message?.setFlag?.("fgt", "effects", [...(message.getFlag("fgt", "effects") ?? []),
      ...cardRows([{ unitId: state.defenderId, summary: { id: "counterClosed", name: line, outcome: "applied", reason: null } }])]);
  }
  return next;
}

/**
 * Whether the defender of `state` may counter its attacker (Ch. 21).
 *
 * Every clause `canCounter` takes is derived here from the board, so the pure
 * check never has to guess and never reads a field nobody writes.
 *
 * @param {object} state
 * @returns {boolean}
 */
function counterAvailable(state) {
  // One Counter per target for a declaration of several instances, offered on
  // its LAST: Dohatsu Tenshou's four sub-attacks are "treated as Normal
  // Attacks", and each offered its own Counter, five per target (#195 reading 17).
  if ((state.attack?.instanceCount ?? 1) > 1 && (state.attack?.instanceIndex ?? 0) < state.attack.instanceCount - 1) return false;
  const board = boardSnapshot();
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = unitActor(state.defenderId);
  if (!attackerDoc || !defenderDoc) return false;

  const attacker = unitFrom(board, attackerDoc);
  const defender = unitFrom(board, defenderDoc);
  if (!attacker?.panel || !defender?.panel) return false;

  // *"The unit cannot Counter that phase"*: woken by this attack (#374 reading 11).
  const wokenNow = [...siblingMessages(state)].some((m) => {
    const raw = m.getFlag("fgt", "process");
    return raw && process.deserialize(raw).defenderId === state.defenderId && m.getFlag("fgt", "result")?.flags?.wokeFromSleep;
  });
  if (wokenNow) return false;
  const held = defender.effects ?? [];
  // What the counter swings from: the mount's footprint and Range for a rider
  // whose mount replaces her Normal Attack, and her own otherwise (#171).
  const swing = attackSourceOf(defender, board);
  return process.canCounter(state, {
    // Defeated, not only out of Health: an Overpowered Master keeps his Health
    // and is defeated all the same, and was offered a Counter (#65, W6).
    defenderAlive: !defenderDoc.system?.defeated && (defenderDoc.system?.health?.value ?? 0) > 0,
    // The DU's range, not the AU's: the counter is the DU attacking.
    // Footprint to footprint: a 3x3 Bašmu counters whatever any part of it
    // reaches (§46.4-BT).
    attackerInRange: inAttackRangeBetween(
      swing.panels,
      attacker.panels?.length ? attacker.panels : [attacker.panel],
      swing.range ?? 1,
    ),
    attackerHasAccel: (attacker.effects ?? []).includes("accel"),
    defenderCanAct: defender.canAct !== false,
    defenderHasBerserk: held.includes("berserk"),
    defenderHasFragarach: held.includes("fragarach"),
    // The general form: whatever the defender is carrying that says which rungs
    // it may not take (`ForbidReaction`).
    // Plus what the ATTACKER takes from its target (#103).
    // ...and what THIS attack refused at its declaration, the Process's own
    // list: Kiritsugu's shot *"cannot be Reacted to unless the AU's AGI Rank is
    // higher"* closed Block, Evade and Counter there, and the Counter rung,
    // asking only the Units, offered Karna a Counter all the same (#243, live).
    defenderForbids: [...(defender.forbiddenReactions ?? []), ...(attacker.refusesReactions ?? []), ...(state.forbiddenReactions ?? [])],
    // AGI **Rank**, not the Agility pool. The pool is a spendable resource that
    // two Servants of the same Rank disagree about constantly, so a Servant who
    // had paid for a few Evades became blockable mid-match for no stated reason.
    attackerConcealedAndFaster: reactionsRefused(attacker, defender).includes("counter"),
    // The GM's `fgt.counterChain`. Read here rather than in the pure module,
    // which takes every derived fact as an argument.
    chainMode: warRule("counterChain"),
  });
}

/**
 * Run the counter as its own Combat Processes, roles reversed (Ch. 21, Ch. 23).
 *
 * A full declaration, not a bare damage roll: Ch. 41 rules that the source's
 * *"Steps 1 and 4 are repeated"* is a typo for "1 **to** 4", because a counter
 * that cannot be evaded and deals no damage is nonsense and Instant Counter's
 * *"skip straight to Step 3"* is only a special property if the normal counter
 * does not skip.
 *
 * **The counterer picks what to counter with.** Until now this hardcoded a
 * Normal Attack, and `beginCounter`'s `attack` parameter — which it has had
 * since it was written — was never passed by anybody, so the default was the
 * whole feature.
 *
 * No budget is spent: `declareProcesses` sits BELOW `resolveAttack`'s spend, so
 * this path never reaches it. The chosen ability's own cost is paid in full,
 * because `declareProcesses` runs the caster phases and records the use exactly
 * as a declaration on the counterer's own turn does.
 *
 * @param {object} state the process being countered
 * @param {object} [choice]
 * @param {string|null} [choice.abilityId] null for a Normal Attack
 * @param {object|null} [choice.placement] from the targeting session
 * @returns {Promise<object|null>} null when the counter is refused
 */
async function runCounter(state, { abilityId = null, placement = null } = {}) {
  // Ch. 21: a Counter aimed at a Master whose Servant shields it hits the
  // Servant instead, and the Master takes nothing. Read off the Process rather
  // than recomputed, so this and the armed bar cannot disagree.
  const requiredId = state.counterRedirectId ?? state.attackerId;
  const excludeUnitIds = state.counterRedirectId ? [state.attackerId] : [];

  const counterer = unitActor(state.defenderId);
  const required = unitActor(requiredId);
  if (!counterer || !required) return null;

  const ability = abilityId ? counterer.items.get(abilityId) : null;
  // A named ability the Servant does not own is not "no ability": reading it as
  // one ran a Normal Attack in its place. Refused, with nothing spent (#156).
  if (abilityId && !ability) return { refused: "notACounter" };
  const board = boardSnapshot();
  const self = unitOf(counterer, board);
  const options = rollOptionsFor({ attacker: self });
  const attackSpec = buildAttackSpec({ attacker: counterer, ability, abilityId, options, board });

  // The use gate, ahead of everything that spends. This computed `canUseAbility`
  // only to PRICE the use and never refused on it, and the `declareCounter`
  // authorizer checks the rung and the owner and nothing about the ability, so
  // the action bar's dimming was the only gate: an ability on cooldown, or one
  // that cannot be a Counter at all, ran and was paid when a stale or crafted
  // payload named it (#156).
  //
  // WITH `testPredicate`: a `predicate` requirement refuses without an evaluator
  // by design (`rules/items.mjs`, §46.4-AX), so refusing on `!usage.ok` without
  // one would refuse every predicate-gated Counter.
  const master = self.masterId ? unitFrom(board, unitActor(self.masterId)) : null;
  const counterTarget = unitFrom(board, required);
  // The gate every press asks (`press-gate.mjs`, #244): a Counter is made on
  // the enemy's Turn by definition, so an ability whose only window is
  // `ownTurn` is not refused for that (#160). Its budget is the rung's own.
  const usage = pressGate(counterer, ability, {
    board, isCounter: true, target: counterTarget, billsBudget: false,
  }).usage;
  const refusal = counterRefusal(ability, usage);
  if (refusal) return { refused: refusal, detail: usage.detail ?? null };

  // Who this counter actually caught. A Normal Attack with no placement is the
  // original attacker and nobody else -- the old behaviour, kept as the default
  // so a counter declared without a choice still works. A Noble Phantasm that
  // touches only its user catches its user (§46.4-CK).
  const mustCatch = counterMustCatchAttacker(ability);
  let targets = { units: [{ unitId: mustCatch ? requiredId : counterer.id }] };
  if (ability && placement && mustCatch) {
    const spec = targetSpecForAttack(counterer, ability, options, board);
    targets = resolveTargets(
      { ...spec, limits: { ...(spec.limits ?? {}), requireUnitId: requiredId, excludeUnitIds } },
      self, board, { ...placement, reach: "attack" },
    );
  }

  // The server saying what the targeting session already said under the cursor.
  // The client is not the authority: a payload that got past the authorizer
  // with a placement that misses is refused here, and the rung stays open.
  if (mustCatch && !(targets.units ?? []).some((u) => u.unitId === requiredId)) return null;

  // The ability's OWN price -- its use record, its costs, its cooldown -- and
  // none of the budget. A Counter costs no turn, but the Noble Phantasm it is
  // declared with costs what it always costs; for most of them the cooldown is
  // the only price there is, and skipping it would let a Servant answer every
  // attack with its Noble Phantasm forever.
  const price = await payAbilityPrice({
    ability,
    attackerId: counterer.id,
    attacker: counterer,
    self,
    master,
    // The same shape `resolveAttack` builds: the verdict taken above, which is
    // also the record of what it costs.
    usage,
    board,
    resume: false,
  });
  if (price?.keepsConcealment) attackSpec.keepsConcealment = true;

  // A Counter is an Act (#107, ruled by the game's author). Every clause keyed
  // on Acting reads this flag -- Bleed and Sap tick on it, Sikera Ušum poisons
  // and re-ticks on it, Mad Enhancement drains on it -- and a counterer never
  // had it, so it stood inside all of them untouched. `acted` only, never
  // `attacked`: the record is stamped with THIS Turn's tick, so it is stale by
  // the counterer's own Turn and costs it nothing there.
  await applyBatch([I.markTurn(counterer.id, { acted: true })], "counter:declared");

  // A Noble Phantasm that deals no damage is a Counter with no ladder: *"they
  // technically aren't an attack in the sense that you wouldn't walk through
  // the ladder/rung"* (§46.4-CK). Its phases run against what it caught.
  if (ability && !classifyAbility(ability).isAttack) {
    const { resolveWithoutProcess } = await import("./skill-use.mjs");
    await resolveWithoutProcess({
      ability, actor: counterer, targets: targets.units ?? [], board, overCooldown: Boolean(usage.overCooldown),
    });
    return { groupId: state.groupId, processes: [], messageId: null, state: null };
  }

  return declareProcesses({
    attackerId: counterer.id,
    attacker: counterer,
    ability,
    attackSpec,
    targetIds: targets.units.map((u) => u.unitId),
    targets,
    placement,
    board,
    isCounter: true,
    requiredTargetId: state.counterRedirectId ?? state.attackerId,
    counterDepth: (state.counterDepth ?? 0) + 1,
    // The parent's, deliberately. See `declareProcesses`.
    groupId: state.groupId,
  });
}

/**
 * Combat Process step 4 — the Injury Roll (Ch. 21).
 *
 * Reached after the damage has already been written, so the defender's Health
 * on the document is the post-damage value the rule wants.
 *
 * @param {object} state
 * @param {object} message
 * @returns {Promise<void>}
 */
async function applyInjury(state, message) {
  const result = message.getFlag("fgt", "result");
  const defenderDoc = unitActor(state.defenderId);
  if (!result || !defenderDoc) return;

  // Dragon Wing Warriors: "1d6+4 instances... each can be separately Evaded
  // or Blocked. Damaged Units only perform an Injury Roll ONCE regardless of
  // number of hits taken" — "on the total" (docs/12 Ch. 21's own reading,
  // matching the reference set's other multi-hit attacks), not "using
  // whichever hit happens to run the check first". Each instance is its own
  // Combat Process and so reaches this step once per hit; naively checking
  // the FIRST hit alone against the 100-damage threshold would mean Dragon
  // Wing Warriors (50 Fixed damage per hit) could never trigger an Injury
  // Roll at all, hit count notwithstanding.
  //
  // `singleInjuryRoll` therefore waits until every sibling process (same
  // `state.groupId`, same defender) has resolved its own damage step, sums
  // them, and performs the one check against the total -- on whichever
  // process turns out to be the LAST to have a `result` recorded, since
  // that is the only point the full total is known. Earlier siblings defer
  // (`singleInjuryRollPending`); later ones find the real verdict already
  // recorded and skip (`singleInjuryRoll`).
  const attackerDoc = unitActor(state.attackerId);
  const ability = declaredAbility(state, attackerDoc);
  let damage = result.total;
  let exceededThreshold = Boolean(result.flags?.exceededInjuryThreshold);

  if (ability?.system?.damage?.singleInjuryRoll) {
    if (alreadyInjuryRolled(state, message)) {
      await message.setFlag("fgt", "injury", { roll: false, reason: "singleInjuryRoll" });
      return;
    }
    const siblings = siblingInjuryTotals(state);
    if (siblings.pending > 0) {
      await message.setFlag("fgt", "injury", { roll: false, reason: "singleInjuryRollPending" });
      return;
    }
    damage = siblings.total;
    // NOT `siblings.anyExceeded` (whether any ONE hit individually exceeded
    // 100) -- each of Dragon Wing Warriors' hits is 50 Fixed damage, so no
    // single one ever does, and reusing the per-hit flags here would make
    // the "once, on the total" roll never fire regardless of hit count. The
    // pipeline's own Def-Crk-exclusion reasoning for NOT re-deriving this
    // from `damage` (`rules/injury.mjs`'s own comment) is about a single
    // hit's stage-16 addition; a `singleInjuryRoll` attack's total is a sum
    // of already-settled `result.total` values with nothing further to add,
    // so comparing the sum directly is the correct fresh threshold check.
    exceededThreshold = siblings.counted > injuryThresholdOf(unitFrom(boardSnapshot(), defenderDoc));
  }

  const verdict = injuryCheck({
    exceededThreshold,
    damage,
    healthAfter: defenderDoc.system?.health?.value ?? 0,
    defender: unitFrom(boardSnapshot(), defenderDoc),
    isNP: isNPAttack(state.attack),
    // NOTE: no rung of the reaction ladder offers `Light Wound` yet (Ch. 46
    // D3), so this is always false today. It is read rather than hard-coded so
    // that adding the rung is the only change needed — but it is a gap, and it
    // is recorded as one rather than left to look implemented.
    lightWound: Boolean(state.luckChecks?.lightWound),
  });

  await message.setFlag("fgt", "injury", verdict);
  if (!verdict.roll) return;

  const roll = await new Roll("1d4").evaluate();
  // What the roll can take: Agility stops at 0.
  const lost = Math.min(roll.total, Math.max(0, defenderDoc.system?.agility?.value ?? roll.total));
  await applyBatch(
    [
      I.statDelta(state.defenderId, INJURY_STAT, -roll.total),
      I.log({ kind: "injury", unitId: state.defenderId, amount: roll.total, tick: currentWar()?.system?.globalTurn ?? 0 }),
    ],
    "injury",
  );
  await message.setFlag("fgt", "injury", { ...verdict, amount: roll.total, lost });
}

/**
 * Has a SIBLING process -- the same declaration (`groupId`), the same
 * defender, a different message -- already recorded the REAL Injury Roll
 * verdict for this defender?
 *
 * `singleInjuryRollPending` does not count: that is a sibling saying "I could
 * not tell yet", not "it has been decided" -- counting it would let the
 * decision be skipped forever if this process happened to run before the one
 * that actually resolves it.
 *
 * @param {object} state
 * @param {object} message the current process's own message, excluded from the search
 * @returns {boolean}
 */
function alreadyInjuryRolled(state, message) {
  return game.messages.some((m) => {
    if (m.id === message.id) return false;
    const raw = m.getFlag("fgt", "process");
    if (!raw) return false;
    const sibling = typeof raw === "string" ? JSON.parse(raw) : raw;
    // `attackerId` as well as the group and the defender. A Counter shares the
    // parent's groupId (Ch. 21's Combat Phase) and an AREA counter can catch a
    // unit the original attack also caught -- so without this, one unit's
    // injuries from two DIFFERENT attackers in one Phase would be treated as
    // two hits of one multi-hit ability.
    if (sibling.groupId !== state.groupId) return false;
    if (sibling.attackerId !== state.attackerId) return false;
    if (sibling.defenderId !== state.defenderId) return false;
    const injury = m.getFlag("fgt", "injury");
    return Boolean(injury) && injury.reason !== "singleInjuryRollPending";
  });
}

/**
 * The combined picture across every sibling process against one defender --
 * total damage taken (each already-settled `result.total`) and how many
 * siblings have not resolved their own damage step yet.
 *
 * @param {object} state
 * @returns {{total: number, pending: number}}
 */
function siblingInjuryTotals(state) {
  const siblings = [];
  for (const m of game.messages) {
    const raw = m.getFlag("fgt", "process");
    if (!raw) continue;
    const sibling = typeof raw === "string" ? JSON.parse(raw) : raw;
    // Same three keys as `alreadyInjuryRolled`, and for the same reason: a
    // counter shares the parent's group, so the attacker is what separates two
    // exchanges against one unit within a single Combat Phase.
    if (sibling.groupId !== state.groupId) continue;
    if (sibling.attackerId !== state.attackerId) continue;
    if (sibling.defenderId !== state.defenderId) continue;
    siblings.push({ state: sibling, result: m.getFlag("fgt", "result") ?? null });
  }
  // A hit Evaded, missed or withdrawn took 0 and is not pending (#415).
  return injuryTotalsOf(siblings);
}

/**
 * Roll for, and then resolve, a defender's defeat.
 *
 * `resolveDefeat` is pure and takes its dice through `ctx.rolls`, so the dice
 * are rolled here — and only the ones the defender's own handlers ask for, via
 * `pendingRolls`. A defender with no revive rolls nothing.
 *
 * @param {object} defender the defender's snapshot, taken *before* the damage
 * @param {number} damage
 * @returns {Promise<object[]>} intents: a revive, or a defeat, or neither
 */
/**
 * What a lethal blow leaves a Unit standing on, if anything saves it.
 *
 * CS: Survive Kill, declared earlier in this Process: *"The Servant survives
 * with 5% of its Health"* -- three Command Spells outrank a skill. Then a floor
 * held at or above a share of the maximum (`SurviveLethal`): Avalon inside a
 * Master, *"If Arturia's Master would be defeated while its Health is at 10% of
 * its maximum value or higher, it is not defeated and its Health drops to 1"*
 * (#230). The Health is the snapshot's, from before the blow; the floor's
 * predicate is asked now, of the Unit as the board sees it. Every time
 * (reading 18).
 *
 * @param {object} defender the defender's snapshot, from before the damage
 * @param {number} damage
 * @param {object} state
 * @returns {{left: number, source: string, kind: string}|null}
 */
function survivalFloor(defender, damage, state) {
  if (isUndamageable(defender) || damage <= 0) return null;
  const current = currentHealth(defender);
  if (current - damage > 0) return null;
  const max = typeof defender.health === "object" ? (defender.health?.max ?? 0) : (defender.maxHealth ?? 0);
  if (state.survive) {
    return { left: Math.max(1, Math.floor(max * state.survive)), source: "Survive Kill", kind: "surviveKill" };
  }
  const floor = (defender.lethalFloors ?? []).find((f) => {
    if (f.predicate && !testPredicate(f.predicate, { options: new Set(ownerOptionsOf(defender)) })) return false;
    return current >= Math.ceil(max * (f.atOrAbovePercent / 100));
  });
  return floor ? { left: 1, source: floor.source, kind: "surviveLethal" } : null;
}

/**
 * The defeat chain for a Unit at 0 Health that no attack put there -- a Poison
 * tick, a fall, a drain (Ch. 46 §46.4-CE). The same chain an attack runs, with
 * nobody as the killer.
 *
 * @param {object} unit a board snapshot, its Health already spent
 * @returns {Promise<object[]>}
 */
export async function defeatFromDamage(unit) {
  return resolveDefeatOf(unit, 0, {});
}

async function resolveDefeatOf(defender, damage, state = {}) {
  // `defender` is a SNAPSHOT, whose `health` is a flat number. Reading
  // `.value` off it gave `undefined`, the `?? 0` made every defender look
  // empty, and the early return never fired -- so a 500-damage hit on a
  // Servant at 3000 went through the whole defeat chain.
  //
  // And a Unit with NO Health is not at 0 (#180). Pale Rider's null read as 0
  // here, so any hit on him -- even one his nature negated to 0 -- ran the
  // defeat chain, and Asterios defeated him with a 0. Hidden until eef7d99,
  // because until then a stale 1500 sat where his null belongs.
  if (isUndamageable(defender)) return [];
  const remaining = currentHealth(defender) - damage;
  if (remaining > 0) return [];

  const combat = currentWar();
  const ctx = {
    tick: combat?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound") || 3,
    // What the Glass Game's second effect rewinds to: absent, her defeat
    // found no state to go back to (#247, live).
    history: historyOf(combat),
    // How much damage was left over once the Health ran out. God Hand's first
    // passive spends charges against it -- "if the damage of the Attack that
    // defeated Heracles exceeds his current Health, the excess damage is
    // reduced from his newly restored Health, and so on" -- so a very large
    // Noble Phantasm can burn several charges in one resolution.
    overkill: Math.max(0, -remaining),
    // The attacker IS the killer here, which is what Ch. 32's Conquest claims
    // on (#27). Every other `resolveDefeat` caller is a sweep and supplies
    // none.
    killerId: state.attackerId ?? null,
    // The board, so a defeated MASTER's Servants can be found and told
    // (`masterDefeated`, #103).
    board: boardSnapshot(),
    rolls: {},
    // The Attack that defeated it, as `attack:` facts only: the victim's own
    // facts are its handler's (`fireEvent` adds them). A Horror does not split
    // when *"defeated with Light damage or Attack that deals extra damage to
    // 'Dark' or 'Outsider' Attribute Units"* (#260).
    options: attackOptionsOfDefeat(defender, state),
  };
  for (const spec of pendingRolls(defender, "unitDefeated")) {
    ctx.rolls[spec.key] = (await new Roll(spec.formula).evaluate()).total;
  }
  // ...and theirs: the Normal Archer's coin is a chance on the action.
  if (defender.kind === "master") {
    for (const servant of ctx.board.units.filter((s) => s.masterId === defender.id)) {
      for (const spec of pendingRolls(servant, "masterDefeated")) {
        ctx.rolls[spec.key] ??= (await new Roll(spec.formula).evaluate()).total;
      }
    }
  }

  // "Whenever an Attack reduces Heracles' Health to 0 FOR THE FIRST TIME,
  // record that Attack under this Skill." Recorded at the moment the Health
  // runs out and before the revival query -- a recorded Attack is one he
  // survived, and he survives this one or he does not.
  const recording = recordIntents(defender, state);

  // A revival the player CHOOSES. Asked here, because `resolveDefeat` is pure
  // and this is a question about somebody's intentions rather than about the
  // board: *God's Holder: Possession* costs every Fragarach Token she holds and
  // transforms her permanently, so dying is a legitimate answer.
  const accepted = await acceptedOptionalRevivals({ ...defender, health: remaining });

  // Rebuilt in the SNAPSHOT's shape -- a flat number -- because that is what
  // `resolveDefeat` is given everywhere else and what `currentHealth` reads.
  const defeat = resolveDefeat({ ...defender, health: remaining, acceptedRevivals: accepted }, ctx);

  // Nemo's Zero Sail: *"If Nemo is defeated while Zero Sail is Active, he
  // performs a Luck Check BEFORE dying."*
  //
  // AFTER the revival chain: a Nemo his Guts revives is not defeated and makes
  // no check (#191 reading 9, ruled 2026-10-10). It ran first, so Indomitable's
  // Guts and the check both fired on one blow. And NOT a revival: *"(but he is
  // still defeated)"* -- registered as a `RevivalSource` it would compete with
  // his Guts and, on a success, leave him alive.
  const dies = defeat.some((i) => i.t === "defeat" && i.unitId === defender.id);
  const dimensional = dies ? await resolveDimensionalDefeat(defender, ctx) : [];
  return [...recording, ...dimensional, ...defeat, ...killedBy(defender, defeat, state, ctx)];
}

/**
 * Curse of Separation's roll, on a hit no revival saves (#347).
 *
 * > *"When Rama would be defeated and is not revived by any effect, for every
 * > Reunion Counter on himself, he has a 3% chance of having that Attack be
 * > canceled, then Sita is summoned on a panel directly next to himself (will be
 * > contracted to Rama's Master). Can only activate once per game."*
 *
 * An Attack's hit only, and only the defender's own Process (rulings 10, 11).
 * No counter rolls no die; a failure spends nothing; a success spends the once
 * (`recordUse`) and cancels (ruling 12). The die is on the card either way.
 *
 * @param {object} defender the defender's snapshot
 * @param {object} state the Combat Process
 * @returns {Promise<{cancelled: boolean, source: string, intents: object[], lines: object[]}|null>}
 */
async function lethalCancel(defender, state) {
  if (!state?.attackerId || state.attack?.plainDamage) return null;
  for (const c of defender.lethalCancels ?? []) {
    const ability = (defender.abilities ?? []).find((a) => a.id === c.abilityId) ?? null;
    if (c.oncePerGame && (ability?.timesUsed ?? 0) >= 1) continue;
    const pool = defender.resources?.[c.resource];
    const held = typeof pool === "number" ? pool : (pool?.value ?? 0);
    const chance = c.percentPer * held;
    if (!(chance > 0)) continue;
    const roll = (await new Roll("1d100").evaluate()).total;
    const cancelled = roll <= chance;
    const line = {
      unitId: state.defenderId,
      summary: {
        id: "lethalCancel",
        name: game.i18n.format(cancelled ? "FGT.LethalCancel.Cancelled" : "FGT.LethalCancel.Failed", {
          source: c.source, roll, chance, held,
        }),
        outcome: cancelled ? "applied" : "failed",
        reason: null,
        chance: null,
      },
    };
    const said = I.log({ kind: "cardLine", unitId: state.defenderId, source: c.source, line: {
      key: cancelled ? "FGT.LethalCancel.Cancelled" : "FGT.LethalCancel.Failed",
      data: { source: c.source, roll, chance, held },
    } });
    // *"...then Sita is summoned on a panel directly next to himself (will be
    // contracted to Rama's Master)"*: after the cancel, on a success only
    // (#347 ruling 12). His Master by the contract; none while he is Free.
    const contentId = typeof c.summon === "string" ? c.summon : (c.summon?.contentId ?? null);
    const masterId = defender.contract === "free" ? null : (defender.masterId ?? null);
    const summon = cancelled && contentId
      ? [I.log({ kind: "summonServantBeside", unitId: state.defenderId, contentId, masterId, source: c.source })]
      : [];
    return {
      cancelled,
      source: c.source,
      intents: cancelled && c.abilityId ? [said, I.recordUse(state.defenderId, c.abilityId), ...summon] : [said, ...summon],
      lines: [line],
    };
  }
  return null;
}

/**
 * The `attack:` options of the Attack that took this Unit's last Health, or none
 * when no Attack did (a Poison tick, a drain).
 *
 * @param {object} victim the defender's snapshot
 * @param {object} state the Combat Process, or `{}`
 * @returns {Set<string>}
 */
function attackOptionsOfDefeat(victim, state) {
  if (!state?.attackerId || !state.attack) return new Set();
  const killer = unitFrom(boardSnapshot(), unitActor(state.attackerId));
  if (!killer) return new Set();
  return new Set([...rollOptions(killer, victim, state)].filter((o) => o.startsWith("attack:")));
}

/**
 * `unitKilled`, fired on the KILLER once a defeat is certain.
 *
 * `unitDefeated` is heard by the unit that ran out of Health, so a clause about
 * killing somebody had nowhere to hang. Jack: *"Every time Jack kills a Human
 * when she is a Free Servant, increase her Sustainability by 1◈ Turns."* It
 * listened on `unitDefeated` and paid on her own death (#103).
 *
 * Only once the chain resolves TO a defeat -- a Servant Guts saves was not
 * killed -- and only on the attack path, the one that knows a killer. The
 * victim travels as `target:` options, which is what the handler's
 * `targetPredicate` asks about.
 *
 * @param {object} victim the defender's snapshot
 * @param {object[]} defeat what `resolveDefeat` returned
 * @param {object} state the Combat Process
 * @param {object} ctx the defeat context
 * @returns {object[]}
 */
function killedBy(victim, defeat, state, ctx) {
  if (!state.attackerId || defeat.length === 0) return [];
  const board = boardSnapshot();
  const killer = unitFrom(board, unitActor(state.attackerId));
  if (!killer) return [];
  // The hit took the victim to 0, whatever the revival chain did next: Legend
  // of Dracula's *"each time he defeats a Unit"* counts a Unit Guts or God Hand
  // brought back (#330 ruling 16). `unitKilled` below stays the death.
  const felled = fireEvent("unitFelled", [killer], {
    ...ctx, board, options: rollOptions(killer, victim, state),
  });
  if (!defeat.some((i) => i.t === "defeat" && i.unitId === victim.id)) return felled;
  return [...felled, ...fireEvent("unitKilled", [killer], {
    // The attack that killed, as the Attack Description describes it: a
    // `unitKilled` clause may ask what did the killing, and this set used to be
    // the bare pair, which then carried an invented `attack:kind:normal`.
    ...ctx, board, options: rollOptions(killer, victim, state),
  })];
}

/**
 * The Luck Check a dimension's owner makes before dying inside it.
 *
 * Returns the intents the failure branch owes -- `Erase` on everybody aboard --
 * and performs the resurface itself, because surfacing is a placement rather
 * than a state change and there is no intent for it.
 *
 * Everyone else's defeat returns an empty list without rolling anything: the
 * clause belongs to the Unit that opened the dimension.
 *
 * @param {object} defender the defender's snapshot
 * @param {object} ctx the defeat context
 * @returns {Promise<object[]>}
 */
async function resolveDimensionalDefeat(defender, ctx) {
  const platform = game.actors?.find(
    (a) => a.type === "platform" && a.system?.dimension && a.system?.ownerId === defender.id,
  );
  const spec = platform?.system?.dimension;
  if (!spec?.onOwnerDefeat) return [];

  const { onOwnerDefeat, resurface, postDimensionCard } = await import("./dimension.mjs");
  const board = currentBoard();
  // By LEVEL: a dimension has no footprint, so `platformContentId` was stamped
  // on nobody and a failed check Erased an empty list (#178).
  const occupants = (board.units ?? [])
    .filter((u) => u.levelId && u.levelId === platform.system?.levelId && !u.defeated)
    .map((u) => u.id);
  if (!occupants.includes(defender.id)) occupants.push(defender.id);

  const roll = await new Roll("1d20").evaluate();
  const check = luckCheck({ roll: roll.total, luck: defender.luck ?? 0 });
  // On the chat log, with its die: the check that decides whether everyone
  // aboard is Erased reached only the flag log (#191).
  await postDimensionCard(game.i18n.format(check.success ? "FGT.Dimension.LuckPassed" : "FGT.Dimension.LuckFailed", {
    name: shownName(defender) || "Nemo", roll: roll.total, luck: defender.luck ?? 0,
  }));
  const verdict = onOwnerDefeat(spec, {
    owner: defender, succeeded: check.success, occupants,
  });
  if (!verdict) return [];

  if (verdict.resurfaces) {
    // "The Storm Border IMMEDIATELY resurfaces" -- on the plan he pressed if it
    // still holds, otherwise centred on his own panel or the nearest legal spot
    // (#191 reading 9). Nobody is asked: he is not alive to choose, and the
    // attack does not wait.
    await resurface({
      platformId: platform.id, plan: platform.system?.resurfacePlan ?? null, forced: true, ownerPanel: defender.panel,
    });
    return [I.log({
      kind: "ability", unitId: defender.id, tick: ctx.tick,
      detail: `Zero Sail: Luck Check passed (${roll.total}) -- the Storm Border surfaces, Nemo is still defeated.`,
    })];
  }

  return [
    ...verdict.erased.map((id) => I.applyEffect(id, { defId: "erase", sourceUnitId: defender.id })),
    I.log({
      kind: "ability", unitId: defender.id, tick: ctx.tick,
      detail: `Zero Sail: Luck Check failed (${roll.total}) -- everyone aboard is Erased.`,
    }),
  ];
}

/**
 * Ask about every optional revival this Unit could take, and return the ids of
 * the ones it wants.
 *
 * Silence is **no**. A revival that transforms its bearer and spends a whole
 * resource pool must not fire because a prompt timed out on a disconnected
 * client — and unlike a reaction, declining costs the Unit nothing it had.
 *
 * @param {object} unit the defender's snapshot, at zero Health
 * @returns {Promise<string[]>}
 */
async function acceptedOptionalRevivals(unit) {
  const optional = (unit.revivals ?? []).filter((r) => r.optional);
  if (optional.length === 0) return [];

  const actor = unitActor(unit.id);
  if (!actor) return [];

  /** @type {string[]} */
  const accepted = [];
  for (const source of optional) {
    // Its own gates first, so a Unit with no tokens left is not offered a
    // transformation it cannot pay for (Ch. 33).
    if ((source.requires ?? []).some((req) => !meetsRequirement(req, { unit }))) continue;

    const picked = await askOwner(actor, {
      kind: "choose",
      title: source.source,
      // fgt-name-ok: the Unit's own player's prompt or notice; its owner knows the name
      hint: game.i18n.format("FGT.Revival.OptionalHint", { name: actor.name, source: source.source }),
      min: 0,
      count: 1,
      options: [{ id: source.id, name: game.i18n.localize("FGT.Revival.Take"), detail: source.source }],
    });
    if ((picked ?? []).includes(source.id)) accepted.push(source.id);
  }
  return accepted;
}

/**
 * Record the attack that just emptied this unit's Health, if anything asks.
 *
 * God Hand is the only ability in the reference set that does, and what counts
 * as "that Attack" is a judgement Ch. 45 makes explicitly: the **ability**, with
 * a per-attacker pseudo-id for Normal Attacks. Recording the attacking *unit*
 * would mean Karna could never kill him again by any means; recording the
 * instance is vacuous, because an instance never recurs.
 *
 * @param {object} defender
 * @param {object} state
 * @returns {object[]}
 */
function recordIntents(defender, state) {
  if (!state.attackerId) return [];

  const identity = identityOfProcess(state);
  const doc = unitActor(defender.id);
  /** @type {object[]} */
  const out = [];

  for (const item of doc?.items ?? []) {
    if (!item.system?.recordsAttacks) continue;
    // "For the FIRST time" -- a second kill by the same ability records nothing
    // new, which a Set makes free.
    if ([...(item.system.recordedAttacks ?? [])].includes(identity)) continue;
    out.push(I.recordAttack(defender.id, item.id, identity));
  }
  return out;
}

/**
 * Who hears what a swing did: the attacker, and the other half of a mount and
 * its driver when the swing is theirs together. A mount that attacks in place
 * of its driver attacks as her (#187 reading 2), so her handlers run beside the
 * ship's; and a rider whose Normal Attack IS her mount's swings with the mount's
 * clauses too: the CPA's *"Normal Attacks at a Range of 1 to 2 knocks back the
 * DU(s)"* fired with Karl declaring (#351, found live).
 *
 * @param {object} attacker
 * @param {object} state the Combat Process
 * @param {object} board
 * @returns {object[]}
 */
function swingHearers(attacker, state, board) {
  const drivers = attacker.kind === "platform" ? turnPartnersOf(attacker, board, "attack") : [];
  const { platform, attacksAsPlatform } = attacker.kind === "platform"
    ? { platform: null, attacksAsPlatform: false }
    : actionSourceFor(attacker, board);
  const mount = attacksAsPlatform && platform && !state?.attack?.abilityId && state?.attack?.kind === "normal"
    ? [platform] : [];
  return [attacker, ...[...drivers, ...mount].map((d) => unitOf(unitActor(d.id), board) ?? d)];
}

/**
 * The named units a base-attack source may refer to.
 *
 * One entry today: `mount`, for a rider whose platform replaces her Normal
 * Attack. Stage 1 of the pipeline has resolved `ctx.units[src.unit]` since it
 * was written, and this is the first thing to supply the map.
 *
 * Empty when the attacker is not riding such a platform, which is every
 * attacker in the game except Quetzalcoatl aboard her Quetzalcoatlus — and an
 * empty map is safe, because stage 1 falls back to the attacker.
 *
 * @param {object} attacker the attacker's snapshot
 * @param {object} board
 * @returns {Record<string, object>}
 */
function namedUnits(attacker, board) {
  const { platform, attacksAsPlatform } = actionSourceFor(attacker, board);
  /** @type {Record<string, object>} */
  const out = {};
  if (attacksAsPlatform && platform) out.mount = platform;
  // Each platform she owns that stands, by its content id: Auctoritas's Usage 1
  // while Usage 2 is Active *"uses CPA's Base Attack"* (#351). A source naming
  // `platform:<id>` falls back to the attacker herself when none stands.
  for (const p of board?.units ?? []) {
    if (p.kind === "platform" && !p.defeated && p.ownerId === attacker?.id && p.contentId) out[`platform:${p.contentId}`] = p;
  }

  // The other member of a linked group. Stage 1 has resolved
  // `ctx.units[src.unit]` since the pipeline was written and `mount` was its
  // only entry -- so the Dioscuri NP's *"half of Castor's BA(STR) and half of
  // Pollux's"* could not be authored at all.
  //
  // ONE partner only. Every linked group in the corpus is a pair, and a source
  // naming "the partner" in a group of three would be ambiguous; a larger
  // group should name its members explicitly rather than have one silently
  // chosen here.
  const partnerIds = [...(attacker?.linkedGroup?.memberIds ?? [])];
  if (partnerIds.length === 1) {
    const partner = (board?.units ?? []).find((u) => u.id === partnerIds[0]);
    if (partner) out.partner = partner;
  }
  return out;
}


/**
 * Base Attacks of the platform documents an ability may name by content id.
 *
 * A `damage.base.sources` entry may say `contentId` instead of `unit`, which
 * is how *"The Golden Hind's Base Attack (MAG) is used"* survives the ship not
 * being on the board. `ctx.units` is a board index and cannot answer that.
 *
 * Filled once from the compendia (`primeContentBaseAttacks`) because stage 1
 * is a pure function and cannot await a pack lookup.
 *
 * @returns {Record<string, {baseAttack: object}>}
 */
function contentBaseAttacks() {
  return CONTENT_BASE_ATTACKS;
}

/** @type {Record<string, {baseAttack: object}>} */
const CONTENT_BASE_ATTACKS = {};

/**
 * Read every platform's Base Attack out of the compendia, once.
 *
 * Called at `ready`. A miss here is silent at load and loud at use: stage 1
 * contributes zero and names the unresolved id in the breakdown rather than
 * falling through to the attacker's own Base Attack, which is the substitution
 * that would halve Drake's Noble Phantasm without saying anything.
 *
 * @returns {Promise<number>} how many were cached
 */
export async function primeContentBaseAttacks() {
  for (const pack of game.packs.filter((p) => p.metadata.type === "Actor")) {
    const index = await pack.getIndex({ fields: ["system.contentId", "system.baseAttack", "type"] });
    for (const entry of index) {
      const id = entry.system?.contentId;
      if (!id || !entry.system?.baseAttack) continue;
      CONTENT_BASE_ATTACKS[id] = { baseAttack: entry.system.baseAttack };
    }
  }
  return Object.keys(CONTENT_BASE_ATTACKS).length;
}

/**
 * Build the damage context, run the pure pipeline, and apply the result.
 * @param {object} state
 * @param {object} message
 * @returns {Promise<object>}
 */
async function applyDamage(state, message) {
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = unitActor(state.defenderId);
  const board = boardSnapshot();
  // Stage 9 subtracts 5d10 when the attacker is outside its Master's ZON, which
  // only the board can answer.
  const defender = unitFrom(board, defenderDoc);
  const attacker = atHomeAgainst(windowAugmented(unitFrom(board, attackerDoc), attackerDoc, state), defender, board);
  const ability = declaredAbility(state, attackerDoc);

  // Once, and shared: the option set the predicates read and the context the
  // pipeline reads describe the same attack -- the Attack Description, which
  // the preview and the counterfactual read too (`describeAttack`).
  const description = describeAttack({ state, attacker, defender, board, ability });
  const { facts, options, block, identity } = description;

  // A formula that produces its own total, rolled HERE for the same reason
  // every other roll in this function is: the pipeline is pure and dice are
  // not. Nemo's Quickfire is the only one.
  //
  // The threshold's four modifiers are evaluated against the SAME option set
  // and refs the pipeline will use, and every one of them -- fired or not --
  // goes to the roll log before the total does. A player handed "you dealt 75"
  // cannot check a threshold that moves by four points for reasons spread
  // across the board, the target's status, both Agilities and a reaction that
  // had not happened when the attack was declared.
  const diceBase = await rollDiceCount(ability, options, { attacker, defender, facts }, state);

  // The crit roll, then every roll the pipeline will consume — rolled HERE so
  // the pipeline itself stays pure and reproducible.
  //
  // A PERCENTAGE, not a `1d2`. Ch. 13: "the normal chance of getting a Crit
  // would be 50%. Some effects increase and decrease the chance." The coin
  // flip encoded the 50 and made every crit modifier in the game inert --
  // `Crit Up` applied, showed on the sheet, and changed nothing.
  // Hawkeye's crit clauses are predicated on the distance, so the plan cannot
  // be read without the attack in scope.
  // The pipeline's own definition of "is an NP", handed to the chance: the
  // option `attack:kind:np` cannot see an attack the sheet only categorizes as one
  // (#131). Crit Up and its kin do not affect a Noble Phantasm.
  //
  // ...from the Units whose bags the attack JOINS to the attacker's
  // (`damage.modifierSources`, the same reader the damage pipeline's union
  // asks): the joint Noble Phantasm's Crit Chance is both twins' (#209 reading
  // 10, ruled 2026-10-14). The damage half combined already; the chance read the
  // attacker's `checkModifiers` alone.
  // An AFTERMATH resolution is under its own damage block. Xiuhcoatl's splash
  // uses BA(MAG) alone at 1x where the primary uses the combined 250 at 4x, so
  // reading the ability's own `damage` block here would give the splash the
  // primary's numbers -- which is precisely the "looks resolved, is wrong"
  // failure the two-resolution design exists to avoid. `block` is that block
  // for both, so nothing below has to know which it is (#136).
  const baseSpec = dealsNoDamage(ability)
    ? { fixedValue: 0 }
    // A `diceCount` formula IS the base -- stage 1 takes the counted figure
    // and returns, so nothing looks for Base Attack sources at all.
    : diceBase
      ? diceBase
      : baseSpecFor(attackerDoc, ability, facts.range, options, block, state.attack?.rider ?? null);
  const critSpec = critChance(attacker, defender, {
    // ...with the Base Attacks this attack adds up, which stage 1 derives too:
    // Crit Up (Viy) asks whether it uses BA(MAG) (#258 reading 3).
    options: new Set([...options, ...usesBaseOptions(baseSpec)]),
    isNP: isNPAttack({ ...facts, ...identity }),
    alsoFrom: modifierSourceUnits(description.attack, namedUnits(attacker, board), attacker).map((s) => s.unit),
  });
  // Yata Strike's Crit Chance grows by `perMiss` for each counted use that did
  // not Crit, and the count resets on a Crit (#353 reading 19). Only a use
  // that reaches this coin counts: an Evaded or Missed one flips none.
  const growth = ability?.system?.critChanceGrowth ?? null;
  const grown = growth ? Number(growth.perMiss ?? 0) * Number(ability.system?.critMisses ?? 0) : 0;
  const critPercent = critSpec.percent + grown;
  const critRoll = await new Roll("1d100").evaluate();
  const isCrit = critSpec.blocked
    ? false
    : (critSpec.automatic || critRoll.total <= critPercent);
  if (growth) {
    const next = isCrit ? 0 : Number(ability.system?.critMisses ?? 0) + 1;
    await applyBatch([I.critMisses(attackerDoc.id, ability.id, next)], "critMisses");
  }
  const attackRoll = await new Roll("5d10").evaluate();
  // *"Total Damage dealt is multiplied by X, X = the number rolled on an
  // eight-sided die."* (Yata Strike, #353 reading 18). Rolled once per hit and
  // carried to stage 1 for a Fixed figure, which skips stages 2-15, or to stage
  // 15 for any other.
  const totalDie = block?.totalDie ? await new Roll(String(block.totalDie)).evaluate() : null;

  const ctx = {
    attacker, defender, board,
    // The Attack Description's attack: the same object the preview and the
    // counterfactual hand the pipeline.
    attack: description.attack,
    base: baseSpec,
    // Named base-attack sources. Stage 1 has resolved `ctx.units[src.unit]`
    // since the pipeline was written and nothing has ever supplied the map:
    // `"mount"` is its first entry, so a rider whose Normal Attack is replaced
    // by her platform's swings the platform's 150 rather than her own 125.
    units: namedUnits(attacker, board),
    // Base Attacks read off a COMPENDIUM document rather than off the board.
    //
    // Drake's broadside: *"The Golden Hind's Base Attack (MAG) is used"*, and
    // *"can be used even if the Golden Hind isn't present/activated"* -- so
    // there may be no such unit anywhere, and `ctx.units` cannot answer it.
    // Cached at world ready by `engine/platforms.mjs`, because stage 1 is pure
    // and cannot await a pack.
    contentBaseAttack: contentBaseAttacks(),
    // Which ring this defender stands in, and what that ring multiplies by.
    //
    // Triton's Conch: *"Deals 1.5x damage to Units directly next to Nemo,
    // while Units at a 2 panel distance receive 0.5x damage."* `damage.bands`
    // is INDEX-ALIGNED with `targeting.shape.bands`, so the author writes the
    // two lists in the same order and no third key has to agree with both.
    //
    // Absent for every other ability in the corpus, where the map is empty and
    // the multiplier is 1 -- which is what stage 6 already did with nothing.
    band: state.attack?.bandOf?.[defender.id] ?? 0,
    bandMultiplier: block
      ?.bands?.[state.attack?.bandOf?.[defender.id] ?? 0]?.multiplier ?? 1,
    // Same reason as `base` above: the block is the splash's own, or the
    // ability's when this is the ordinary resolution. Sized by the criteria the
    // declaration met, when it states them (#283).
    multiplier: multiplierOf(block, { use: { criteriaMet: state.attack?.criteriaMet?.met ?? 0 }, chaldea: onChaldeaFaction(attacker) }),
    flatBonus: block?.flatBonus ?? 0,
    conditionalMultipliers: [...(block?.conditionalMultipliers ?? facts.conditionalMultipliers ?? []), ...breakMultipliers(block)],
    // The die and what moved the chance, so the card says how the Crit was
    // decided: Glam Sight's −5% was visible to no one (#359, live).
    crit: {
      isCrit, chanceUsed: critPercent, ...(growth ? { grown } : {}),
      roll: critRoll.total, automatic: critSpec.automatic, blocked: critSpec.blocked,
      modifiers: (critSpec.modifiers ?? []).filter((m) => m.value !== 0),
    },
    // Which rolls this table plays with (Ch. 29). Threaded into ctx the way
    // `grandOrder` is, because a pure pipeline stage may not read a setting.
    difficulty: board?.difficulty,
    reaction: { kind: state.reaction ?? "none" },
    // Ch. 32 rule 4, both halves. The Master its Servants covered *"receives no
    // damage and effects"*; each covering Servant's *"Total Damage ... is
    // increased by 100%"*, divided among them.
    //
    // Stage 15 has read `totalDamageModifiers` since the pipeline was written
    // and **nothing had ever supplied one** -- so the whole "Total Damage"
    // family of clauses had a stage of its own and no way into it. This is its
    // first entry.
    totalDamageModifiers: [
      ...coverModifiersFor(state, defender),
      // A platform's AREA tier: the Unit was caught aboard one, and its sheet
      // says what fraction of the Total Damage reaches it (#138).
      ...platformTierModifiers(state.attack, defender),
      // The ATTACK's own "Total Damage" clauses. Drake's broadside: *"Total
      // damage dealt is further increased by 10% for every Galleon Token on
      // herself; however, if she has no Galleon Tokens, Total damage dealt is
      // reduced by 15%."*
      //
      // On the `damage:` block rather than as a rule element on the ability,
      // because `contributionsOf` collects an ability's `rules` UNCONDITIONALLY
      // -- like a passive -- so a modifier authored there would apply to every
      // Normal Attack she makes as well. This clause belongs to one Noble
      // Phantasm, and the damage block is what that Noble Phantasm is.
      ...totalModifiersFor(ability, options, attacker, block, { areaCount: state.areaCount ?? 1 }),
      ...(totalDie && !description.attack.isFixedDamage
        ? [{ key: "totalDie", factor: totalDie.total, source: `×${totalDie.formula} = ${totalDie.total}` }] : []),
    ],
    luckChecks: {},
    rolls: {
      [isCrit ? "attackPlus" : "attackMinus"]: attackRoll.total,
      ...(totalDie ? { totalDie: { formula: totalDie.formula, total: totalDie.total } } : {}),
      negation: await rollNegation(defender, isNPAttack(state.attack)),
      // Magic Resistance in dice mode: the Normal Saber's *"All MAG damage taken is reduced by 5d20; if NP, double
      // the number of dice rolled."* Stage 11 has read `ctx.rolls.magicResistanceDice` since the pipeline was written
      // and nothing rolled it, so every dice-mode resistance cut 0 -- the ZON penalty's story again (Godot M2, live).
      magicResistanceDice: await rollMagicResistance(defender, isNPAttack(state.attack), usesBaseOptions(baseSpec)),
      // Ch. 32's ZON penalty: *"when a Servant deals damage with an Attack while
      // outside of its Master's ZON, damage dealt is reduced by 5d10"*.
      //
      // Stage 9 has implemented it since the pipeline was written and reads it
      // from here -- `s.ctx.rolls?.zonPenalty ?? 0` -- and NOTHING in the
      // resolution ever supplied it, so the rule was collected, correctly
      // gated, correctly exempted by Ozymandias's waiver, and worth exactly
      // zero. `rules/preview.mjs` did supply it, so the confirmation dialog
      // promised a reduction the resolution then declined to apply.
      //
      // Rolled only when it can apply, so a Servant standing inside its
      // Master's ZON does not litter the log with a die nobody reads.
      zonPenalty: attacker?.outsideZon ? (await new Roll("5d10").evaluate()).total : 0,
      // Modifiers whose magnitude is rolled per damage event. Rolled here,
      // once, for both sides, so the pipeline stays pure and a replay of the
      // same rolls reproduces the same number.
      ...(await rollModifierDice([attacker, defender])),
    },
    options,
  };

  // One hit per success for a dice count (#191 reading 10); one hit otherwise.
  const result = computeDamageHits(ctx);
  // The dice a rolled modifier threw, on the card beside the rest (#190):
  // Goddess of War's d4 lifted and cut her damage by a number nobody could
  // see. Filed only where the modifier reached the breakdown, so a die whose
  // clause did not apply is not reported as if it had.
  result.modifierRolls = [
    ...(diceBase?.record ? [diceBase.record] : []),
    ...rollLog.modifierDiceRecords(ctx, result, state, currentWar()?.system?.globalTurn ?? 0),
  ];
  // Whether it crit belongs ON the result, not only on the chat flag. Every
  // rider fired after the Damage Step reads its predicate off the option set,
  // and `attack:crit` can only be in that set if the resolved attack says so --
  // Serenity's `Macabre` is *"Normal Attack **Crits** inflict an additional
  // Stage of Poison"* and had no way to ask.
  result.flags = { ...result.flags, isCrit };

  // Dmg Cut: *"3 times"*. Spent here rather than at collection, and only when
  // the negation stage had something to reduce -- a charge burned against an
  // attack that already dealt nothing would make three uses mean fewer.
  const consuming = (ctx.rolls.negation ?? []).filter((n) => n.consumes);
  if (consuming.length > 0) {
    const stage = (result.breakdown ?? []).find((b) => b.index === 12);
    const before = (stage?.before?.mag ?? 0) + (stage?.before?.phys ?? 0);
    if (before > 0) {
      await applyBatch(consuming.map((n) => I.consumeUse(defender.id, n.consumes)), "damageNegation");
    }
  }

  // Invuln *"3 times"* (Fubatsu, #249 reading 40): a counted Invuln spends a
  // charge on every hit it touched, a halved Noble Phantasm included; a pierced
  // hit never reached it. Only a COUNTED one: an Invuln applied with no `uses`
  // lasts its duration, and spending it would delete it.
  const invulnTouched = (result.breakdown ?? [])
    .some((b) => (b.contributors ?? []).some((c) => c.source === "invuln" && c.value !== 0));
  if (invulnTouched) {
    // The one spent first, Invuln (Gyakkou) before a plain one (#328 ruling 10).
    const held = [...(unitActor(defender.id)?.effects ?? [])]
      .map((e) => ({ id: e.id, defId: e.system?.defId, uses: e.system?.uses ?? null }));
    const spent = spentFirstOf(held, "invuln", EffectRegistry);
    if (spent) await applyBatch([I.consumeUse(defender.id, spent.id)], "invuln");
  }

  // Ch. 32. Overpower can end the Master outright before damage matters;
  // Underpower halves a Master's own Total Damage. Both are Master-Servant
  // asymmetries and neither fires between two units of the same kind.
  //
  // Not on a Master its Servants sheltered. Shoved clear, it is out of the
  // area; covered, it *"receives no damage and effects"*. Either way the
  // Servant never "successfully Attacks" it, and the coin defeated a Master
  // whose Servant had just shoved it out (found building #204 reading 18).
  const sheltered = coverStateFor(state)?.masterId === state.defenderId;
  // The Master's Luck Check, asked BEFORE the flip (ruled 2026-10-19, #111):
  // `state.luckChecks.overpower` had no writer, so no Master was ever offered it.
  const save = !sheltered && overpowerCheck(attacker, defender).applies && !state.luckChecks?.overpower
    ? await offerOverpowerSave(unitFrom(boardSnapshot(), unitActor(defender.id)) ?? defender, boardSnapshot())
    : null;
  if (save) await applyBatch(save.spend, "overpower:luck");
  // No coin after a passed save: there is no flip to make.
  const overpowerRoll = sheltered || save?.success ? null : (await new Roll("1d100").evaluate()).total;
  const overpower = sheltered
    ? { defeated: false, survivesLethal: false, chance: 0, applies: false }
    : resolveOverpower({
      attacker, defender, roll: overpowerRoll,
      luckCheckPassed: Boolean(state.luckChecks?.overpower) || Boolean(save?.success),
    });
  // The flip goes on the card, Heads or Tails (ruled 2026-10-02, #65 ruling
  // 21, #174). It used to defeat a Master with nothing on the card at all.
  // ...with the Luck Check that came before it, passed or failed.
  // A coin a rule on the Master refuses to flip, said on the card by its name:
  // Fox Spouse's *"the Master cannot be Overpowered … by Servants"* (#353).
  const opRefused = !sheltered && !overpower.applies ? refusedCoin(attacker, defender, "overpower") : null;
  if (opRefused) result.flags = { ...result.flags, overpower: { refusedBy: opRefused } };
  if (overpower.applies) {
    result.flags = {
      ...result.flags,
      overpower: {
        roll: overpower.survivesLethal ? null : overpowerRoll, chance: overpower.chance,
        heads: overpower.defeated, saved: overpower.survivesLethal, luck: saveOnCard(save),
      },
    };
  }
  const underpowerRoll = (await new Roll("1d100").evaluate()).total;
  const underpower = resolveUnderpower({ attacker, defender, roll: underpowerRoll });
  // The coin on the card, Heads or Tails, as Overpower's is (#174): a Master's
  // Magic Crest on a Servant flipped it and said nothing unless it halved the
  // damage (#241, live).
  if (underpower.chance > 0 || underpower.underpowered) {
    result.flags = { ...result.flags, underpower: { roll: underpowerRoll, chance: underpower.chance, halved: underpower.underpowered } };
  }
  const upRefused = refusedCoin(attacker, defender, "underpower");
  if (upRefused) result.flags = { ...result.flags, underpower: { refusedBy: upRefused } };
  if (underpower.underpowered) {
    const before = result.total;
    result.total = Math.max(0, Math.round(result.total * underpower.factor));
    result.breakdown = [
      ...(result.breakdown ?? []),
      { stage: "underpower", label: "Underpowered (x0.5)", from: before, to: result.total },
    ];
  }
  // The Luck Check that prevents the Overpower also saves the Master from
  // lethal damage -- one success buys both (Ch. 32).
  if (overpower.survivesLethal && result.total >= currentHealth(defender)) {
    result.total = Math.max(0, currentHealth(defender, 1) - 1);
    result.breakdown = [...(result.breakdown ?? []), { stage: "luckCheck", label: "Survives at 1 Health" }];
  }

  // Command Spell interrupts that changed the number rather than avoiding the
  // attack: Damage Block, Damage Up, Halve Noble Phantasm, NP Max. Applied to
  // the finished total, after every pipeline stage, because each is phrased
  // against "Total Damage" (Ch. 33).
  const csFactor = process.damageFactorOf(state);
  if (csFactor !== 1) {
    const before = result.total;
    result.total = Math.max(0, Math.round(result.total * csFactor));
    result.breakdown = [
      ...(result.breakdown ?? []),
      // "Command Spell" alone named a Master Essence's Heaven's Feel wrongly (#241).
      { stage: "commandSpell", label: `Total Damage x${csFactor}`, from: before, to: result.total },
    ];
  }

  // Presence Concealment clause 1, and the reason concealment does not simply
  // make a Unit untargetable:
  //
  //   "This Unit cannot be targeted for an Attack or an enemy Unit's Skill. If
  //    it is caught in an AoE Attack and fails to Evade, Flip a Coin. If Heads,
  //    no damage and effects are received; if Tails, Total Damage taken from
  //    that Attack is reduced by 50% & PC is deactivated."
  //
  // Targeting already drops a concealed Unit from anything *chosen* (Ch. 20); an
  // area still reaches it, and this is the compensation. On **Total Damage**,
  // so it lands after every pipeline stage and after the Command Spell factor,
  // and before the barrier -- a shield in front of a Unit that took no damage
  // has nothing to absorb.
  // Not against an attack only its own check avoids: Heads is an avoidance
  // (#204 reading 15).
  // A concealed Unit that stepped into this Attack for an ally takes it whole:
  // no coin (Kawarimi, #249 reading 32).
  // Either concealment: the Normal sheet prints the same coin (#418).
  if ((state.isAoE || state.caughtConcealed) && veiledFromAttacks(defender) && !state.attack?.unavoidable && !state.steppedIn) {
    const coin = await new Roll("1d2").evaluate();
    const veil = aoeOutcome(coin.total);
    const before = result.total;
    result.total = Math.max(0, Math.round(result.total * veil.factor));
    result.flags = { ...result.flags, concealmentVeil: veil, concealmentCoin: coin.total };
    // By the name its sheet gives it, and with the coin: Gray's Hoodie read
    // "Presence Concealment" and no card showed the die that decided (#362, live).
    const veiled = (defender.effectInstances ?? []).find((e) => CONCEALMENT_EFFECTS.includes(e.defId))?.params?.name
      ?? "Presence Concealment";
    result.breakdown = [
      ...(result.breakdown ?? []),
      {
        stage: "concealment",
        label: veil.heads
          ? `${veiled}: 1d2 = ${coin.total}, Heads — nothing is received`
          : `${veiled}: 1d2 = ${coin.total}, Tails — Total Damage halved, ${veiled} ends`,
        from: before,
        to: result.total,
      },
    ];
    if (veil.deactivates) {
      const { deactivateConcealment } = await import("./concealment.mjs");
      const { DEACTIVATION_REASONS } = await import("../rules/concealment.mjs");
      await deactivateConcealment(defender.id, DEACTIVATION_REASONS.aoe);
    }
  }

  // A barrier standing in front of the defender takes the damage first, and
  // charges its owner for what it took. LAST, after every stage and every
  // Command Spell interrupt, because the sheet says it "will take the damage of
  // the enemy's NP" -- the finished number, not an intermediate one.
  const barrier = absorb(defender, result.total, { options });
  Object.assign(result, landBarrier(result, barrier));

  // "These recorded Attacks can no longer defeat Heracles -- whenever a recorded
  // Attack would reduce his Health to 0, his Health will remain at 1 instead."
  // A floor rather than a negation: the damage still lands, it just cannot be
  // the last of it.
  const recorded = recordedAttack(defender, identityOfProcess(state, facts));
  if (recorded.floored && result.total >= currentHealth(defender)) {
    const before = result.total;
    result.total = Math.max(0, currentHealth(defender) - 1);
    result.breakdown = [
      ...(result.breakdown ?? []),
      { stage: "recorded", label: `${recorded.source}: survives at 1`, from: before, to: result.total },
    ];
  }

  // Survival floors: the blow lands, and leaves the Unit standing. Taken off the
  // DAMAGE, as the recorded-attack floor above is, because a restore written
  // beside it is applied first (`statDelta` orders before `damage`) and the
  // damage then empties the bar anyway -- which is what CS: Survive Kill did,
  // unseen, until Avalon's floor was pressed (#230).
  const floor = survivalFloor(defender, result.total, state);
  if (floor) {
    const before = result.total;
    result.total = Math.max(0, currentHealth(defender) - floor.left);
    result.breakdown = [
      ...(result.breakdown ?? []),
      { stage: "survives", label: `${floor.source}: survives at ${floor.left}`, from: before, to: result.total },
    ];
  }

  // Kirihanasu (#249 readings 15-17): a hit that would still empty the bar,
  // after every floor, is offered to its holder's owner before it lands. Taken,
  // nothing is written -- no damage, no defeat, no kill credit -- and the card
  // keeps the lethal figure every other player is meant to read.
  if (!result.flags.defeatedOutright && !overpower.defeated) {
    const { offerFeignedDefeat, stageFeignedDefeat } = await import("./feigned-defeat.mjs");
    const feigned = await offerFeignedDefeat({ state, defender, total: result.total });
    if (feigned) {
      await message.setFlag("fgt", "result", {
        total: result.total, magical: result.magical, physical: result.physical,
        breakdown: result.breakdown, flags: result.flags, isCrit,
      });
      await stageFeignedDefeat({ unitId: state.defenderId, killerId: state.attackerId ?? null, fellAt: feigned.fellAt });
      return { ...result, shown: result.total, total: 0, flags: { ...result.flags, feigned: true } };
    }
  }

  // A hit that wounds the maximum too: Armor of Fafnir from behind (#341
  // ruling 7). Its intent sorts after the damage; the defeat chain is handed
  // the lowered maximum, so a revival restores a share of it.
  const wound = woundOf(defender, result.total, options);
  const wounded = wound ? withMaxHealth(defender, wound.max) : defender;

  // The defeat chain, asked before anything is written: a hit no revival saves
  // may still be cancelled whole (Curse of Separation, #347).
  const defeatIntents = result.flags.defeatedOutright || overpower.defeated
    ? [] : await resolveDefeatOf(wounded, result.total, state);
  const dies = result.flags.defeatedOutright || overpower.defeated
    || defeatIntents.some((i) => i.t === "defeat" && i.unitId === state.defenderId);
  const cancel = dies ? await lethalCancel(defender, state) : null;
  if (cancel?.cancelled) {
    await applyBatch(cancel.intents, "lethalCancel");
    result.flags = { ...result.flags, cancelledBy: cancel.source };
    result.breakdown = [
      ...(result.breakdown ?? []),
      { stage: "cancelled", label: `${cancel.source}: the Attack is cancelled`, from: result.total, to: 0 },
    ];
    await message.setFlag("fgt", "result", {
      total: 0, magical: 0, physical: 0, breakdown: result.breakdown, flags: result.flags, isCrit,
    });
    return { ...result, shown: result.total, total: 0, lines: cancel.lines };
  }

  // What the defeat's handlers paid the killer is a line on this card: Legend
  // of Dracula's 25% for a Unit he felled was paid and never said (#330).
  const { lines: defeatLines = [] } = await applyBatch(
    [
      ...barrier.intents,
      ...(wound ? [{ ...I.statDelta(state.defenderId, "health.max", -wound.cut, false), afterDamage: true, source: wound.source }] : []),
      ...(floor ? [I.log({ kind: floor.kind, unitId: state.defenderId, restored: floor.left, source: floor.source })] : []),
      I.damage(state.defenderId, result.total, result.breakdown),
      // A Freeze this hit broke is gone: Fire at stage 0, 150 or more at stage
      // 16 (Crystalfreeze too). The pipeline raised `removeFreeze` and nothing
      // read it, so a Unit stayed Frozen after the hit that broke it (#258, live).
      ...frozenBrokenBy(defender, result),
      ...wokenBy(defender, result),
      ...(result.flags.defeatedOutright ? [I.defeat(state.defenderId, "petrify", state.attackerId ?? null)] : []),
      I.log({ kind: "damage", attackerId: state.attackerId, defenderId: state.defenderId, total: result.total }),
      // Damage that empties a Health bar is where `unitDefeated` fires, and
      // until now nothing fired it — so Battle Continuation, which is authored
      // entirely as an `OnEvent: unitDefeated`, could never trigger. The revive
      // is decided *here*, before the defeat is written, because a unit that
      // comes back was never defeated.
      // Overpower is a Servant instant-killing a Master, which is the single most
      // likely route into Ch. 32's Conquest -- so the attacker travels with it.
      ...(overpower.defeated ? [I.defeat(state.defenderId, "overpowered", state.attackerId ?? null)] : []),
      ...defeatIntents,
      ...(cancel?.intents ?? []),
    ],
    "attack",
    { lines: true },
  );
  result.lines = defeatLines;

  await message.setFlag("fgt", "result", {
    total: result.total, magical: result.magical, physical: result.physical,
    breakdown: result.breakdown, flags: result.flags, isCrit,
  });

  await tallyDamageAgainstFields(defender, attacker, result.total, board);

  return result;
}

/**
 * The Max Health a hit takes beside the Health (`WoundsMaxHealth`, #341 ruling 7).
 *
 * > *"If Siegfried takes damage from being Attacked from behind, both his Max
 * > Health and current Health are reduced, instead of just current Health."*
 *
 * By the Health the hit took, never more than he had; the maximum never below 1.
 *
 * @param {object|null} defender the defender's board unit
 * @param {number} total the hit's damage
 * @param {Set<string>} options the Attack Description's option set
 * @returns {{cut: number, max: number, source: string}|null}
 */
export function woundOf(defender, total, options) {
  if (!(total > 0)) return null;
  const rule = (defender?.woundsMaxHealth ?? [])
    .find((w) => testPredicate(w.predicate, { options, refs: { target: defender } }));
  if (!rule) return null;
  const max = maxHealth(defender);
  const cut = Math.min(total, currentHealth(defender), Math.max(0, max - 1));
  return cut > 0 ? { cut, max: max - cut, source: rule.source } : null;
}

/**
 * A board unit with its maximum Health set, wherever the snapshot keeps it.
 *
 * @param {object} unit
 * @param {number} max
 * @returns {object}
 */
function withMaxHealth(unit, max) {
  const health = unit?.health && typeof unit.health === "object" ? { ...unit.health, max } : unit?.health;
  return { ...unit, health, maxHealth: max, ...(unit?.healthMax !== undefined ? { healthMax: max } : {}) };
}

/**
 * The removals of the Freeze an attack broke (`flags.removeFreeze`).
 *
 * Fire at stage 0 breaks Freeze alone, Crystalfreeze having no Fire clause; 150
 * or more at stage 16 breaks whichever of the two the Unit holds. Sleep and what
 * derives from it are woken by any damage from an attack: *"Damage from an attack
 * is +100% Total Damage, then Sleep is removed; the unit cannot Counter that
 * phase"* (Appendix A, #374 reading 11).
 *
 * @param {object} defender the defender's board unit
 * @param {object} result the damage result
 * @returns {object[]} intents
 */
function wokenBy(defender, result) {
  if (!(result?.total > 0)) return [];
  const woken = (defender?.effectInstances ?? []).filter((e) => EffectRegistry.get(e.defId)?.wokenByAttackDamage);
  if (woken.length === 0) return [];
  // Read by `counterAvailable`: the saved result is what every rung after this one sees.
  result.flags.wokeFromSleep = true;
  return woken.flatMap((e) => [
    I.removeEffect(defender.id, e.id, "damage"),
    I.log({ kind: "cardLine", unitId: defender.id, source: e.defId, line: {
      key: "FGT.Effect.Woken", data: { effect: EffectRegistry.get(e.defId)?.name ?? e.defId },
    } }),
  ]);
}

/**
 * @param {object} defender the defender's board unit
 * @param {object} result the damage result
 * @returns {object[]} intents
 */
function frozenBrokenBy(defender, result) {
  if (!result?.flags?.removeFreeze) return [];
  const byFire = result.flags.negatedBy === "Freeze broken by Fire";
  const held = new Set(defender?.effects ?? []);
  return (byFire ? ["freeze"] : ["freeze", "crystalfreeze"])
    .filter((id) => held.has(id))
    .map((id) => I.removeEffect(defender.id, id, byFire ? "fire" : "damage"));
}

/**
 * Count this hit against the Round window of every field it damaged.
 *
 * > *"…or would receive more than 3000 damage on the same round. In this case,
 * > Ramesseum Tentyris cannot be used again for the rest of the game."*
 *
 * On the ORDINARY damage path, not on `closeFieldsPiercedBy`. That function
 * runs for Noble Phantasms only, and this clause plainly covers every attack —
 * three thousand damage is three thousand damage however it was dealt.
 *
 * **Which damage counts is a reading**, and it is this: damage taken by a Unit
 * standing inside the field that is NOT an enemy of the field's owner. The
 * clause's subject is the Complex ("it … would receive"), and a bounded field
 * has no Health of its own; the nearest thing this system can measure is what
 * the area fails to protect. Counting every hit inside would let Ozymandias's
 * own Sphinxes break his Complex by beating on an intruder, which no reading
 * of the sentence supports.
 *
 * @param {object} defender the defender's board unit
 * @param {object} attacker the attacker's board unit
 * @param {number} total
 * @param {object} board
 * @returns {Promise<void>}
 */
async function tallyDamageAgainstFields(defender, attacker, total, board) {
  if (!(total > 0) || !defender) return;
  const inside = defender.fields ?? [];
  if (inside.length === 0) return;

  const { vulnerabilityTriggered } = await import("../rules/bounded-fields.mjs");
  const { deactivateField, tallyAgainstField, lockOutField } = await import("./fields.mjs");

  for (const fieldId of inside) {
    const field = (board.fields ?? []).find((f) => f.id === fieldId);
    if (!field) continue;
    const owner = (board.units ?? []).find((u) => u.id === field.ownerId) ?? null;
    // What the area failed to protect, not what it hurt.
    if (relationOf(owner, defender, board) === "enemy") continue;
    // ...and not a Unit hitting its own side inside its own area.
    if (attacker && relationOf(owner, attacker, board) !== "enemy") continue;

    const window = await tallyAgainstField(fieldId, { damage: total });
    const hit = vulnerabilityTriggered(field, { kind: "damage", damageThisWindow: window.damage });
    if (!hit.triggered) continue;
    if (hit.result === "endPermanently") await lockOutField(field);
    await deactivateField(fieldId, "vulnerability");
  }
}

/**
 * Roll every rolled modifier the given units carry.
 *
 * Keyed by the modifier's own roll key, so two units carrying the same effect
 * roll separately only if the content gives them separate keys — which is the
 * right default: Goddess of War is hers, and a second copy on somebody else is
 * a different die.
 *
 * @param {object[]} units
 * @returns {Promise<Record<string, number>>}
 */
async function rollModifierDice(units) {
  /** @type {Record<string, number>} */
  const out = {};
  for (const unit of units) {
    // `checkModifiers` as well as `modifiers`. This walked only the damage
    // bucket, so a rolled CHECK modifier had no die rolled for it at all --
    // and the comment above already named Goddess of War, whose clause 3 is
    // one (Ch. 46 §46.4-N).
    for (const m of [...(unit?.modifiers ?? []), ...(unit?.checkModifiers ?? [])]) {
      // A flat bonus that lands only on a chance: one d100 per strike, shared
      // by every modifier naming the same key (Excalibur's two branches, #230).
      if (m.chance?.key && out[m.chance.key] === undefined) {
        out[m.chance.key] = (await new Roll("1d100").evaluate()).total;
      }
      if (!m.roll?.formula || out[m.roll.key] !== undefined) continue;
      out[m.roll.key] = (await new Roll(m.roll.formula).evaluate()).total;
    }
  }
  return out;
}

/**
 * Roll every dice-mode `DamageNegation` the defender carries.
 *
 * Battle Continuation is the archetype: `2d10+15` at rank B, and against a
 * Noble Phantasm *the number of dice is doubled* rather than the total — a
 * distinction that matters by about seven points on average, and one the
 * per-Servant sheets are explicit about (Ch. 41 Q16).
 *
 * @param {object} defender the defender's snapshot
 * @param {boolean} isNP
 * @returns {Promise<Array<{source: string, value: number, formula: string}>>}
 */
async function rollNegation(defender, isNP) {
  const out = [];
  for (const n of defender.damageNegation ?? []) {
    // A FLAT negation, which this loop skipped outright. Every negation in the
    // corpus was dice-mode until Pale Rider's Dmg Cut ("all damage taken is
    // reduced by 100"), so `mode: "flat"` -- the executor's own default --
    // authored cleanly, collected cleanly and reduced nothing. There is no
    // roll to make; the value is the value.
    if (n.mode === "flat") {
      // Nemo's Poseidon's Protection is *"reduced by 50; if NP, 100"* -- so
      // the Noble Phantasm figure REPLACES the base one rather than adding to
      // it, and it is larger rather than smaller, which is the opposite of
      // every other npValue in the corpus. Falls back to the base figure when
      // unstated, which is every other flat negation.
      const value = Number((isNP && n.npFormula != null) ? n.npFormula : n.formula) || 0;
      if (value <= 0) continue;
      if (isNP && n.includesNP === false) continue;
      // Spent only when it is about to apply. A charge burned on an attack
      // that dealt nothing would make "3 times" mean rather less than three.
      if (n.consumesUse && n.defId) out.push({ source: n.source, value, consumes: n.defId });
      else out.push({ source: n.source, value });
      continue;
    }
    if (n.mode !== "dice" || !n.formula) continue;
    const formula = isNP && n.npDiceDoubled ? doubleDice(n.formula) : n.formula;
    const roll = await new Roll(formula).evaluate();
    out.push({ source: n.source, value: roll.total + (n.bonus ?? 0), formula });
  }
  return out;
}

/**
 * The dice a dice-mode Magic Resistance takes off the MAG share, doubled against a Noble Phantasm when it says so.
 * Rolled only when it can apply: a defender without one, with a ranked one, or an attack that draws on no MAG throws
 * no die.
 * @param {object|null} defender
 * @param {boolean} isNP
 * @param {string[]} uses `usesBaseOptions` of the attack's base
 * @returns {Promise<number>}
 */
async function rollMagicResistance(defender, isNP, uses) {
  const mr = defender?.magicResistance;
  if (mr?.mode !== "dice" || !mr.formula || !uses.includes("attack:usesBase:mag")) return 0;
  const formula = isNP && mr.npDiceDoubled ? doubleDice(mr.formula) : mr.formula;
  return (await new Roll(formula).evaluate()).total;
}

/**
 * Double the dice count of every term in a formula, leaving flat bonuses alone.
 * `2d10+15` becomes `4d10+15`.
 * @param {string} formula
 * @returns {string}
 */
function doubleDice(formula) {
  return String(formula).replace(/(\d+)d(\d+)/gi, (_, n, faces) => `${Number(n) * 2}d${faces}`);
}

/**
 * The two Units an attack's riders are applied between, projected by the BOARD.
 *
 * `applyEffect` reads `target.applicationChances` (the resistance and
 * vulnerability sum) and `target.suppressions` (the immunity downgrade), and
 * an attacker's own outgoing contribution. A bounded field's interior, and an
 * aura, write those onto the Units standing in them -- but only in
 * `snapshotBoard`'s pass. A bare `unitSnapshot` is not a board, and the riders
 * were applied to bare ones, so Doomsday Come's *"chance of being inflicted by
 * debuffs +50%"* and Sikera Ušum's Immunity downgrade never reached a rider
 * (#157). The shape §46.4-AF fixed at `fireDamageStepEnd` and §46.4-AG at the
 * intent path.
 *
 * ONE board per call. `unitFrom` falls back to a standalone projection for a
 * Unit the board has no row for, so a tokenless actor still works.
 *
 * @param {object} state the Combat Process state
 * @param {object|null} [board] the board the attack is on; the live one when omitted
 * @returns {{attacker: object|null, defender: object|null}}
 */
/**
 * The barrier that holds this Process's riders back from its defender, if any
 * (Rho Aias, ruled 2026-10-16, #208).
 *
 * @param {object} state
 * @returns {string|null} the barrier's name
 */
function barrierHolding(state) {
  const { attacker, defender } = riderSubjects(state);
  if (!defender) return null;
  return ridersHeldBy(defender, rollOptions(attacker, defender, state));
}

function riderSubjects(state) {
  const board = boardSnapshot();
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = state.defenderId ? unitActor(state.defenderId) : null;
  return { attacker: unitFrom(board, attackerDoc), defender: unitFrom(board, defenderDoc) };
}

/**
 * Apply the effect riders an ability declares in its `phases`.
 *
 * Every application goes through the seven-step pipeline in
 * `effect-applier.mjs`, so immunity, exclusivity, the chance roll and stacking
 * are all honoured -- and every step's outcome is recorded, so the card can say
 * "Burn resisted (rolled 78 vs 65%)" rather than silently doing nothing.
 *
 * A barrier that holds riders (Rho Aias, ruled 2026-10-16, #208) splits the
 * loop by audience. `riders: "hold"` runs everything but what lands on the
 * defender, and writes what it kept back into `held`; `riders: "heldOnly"`
 * runs only what lands on the defender, for the barrier that broke. A check the
 * defender makes is never held: Gate of Skye's Death is avoided by passing the
 * Luck Check and by nothing else (#204 reading 15), so it runs in "hold" and
 * not again in "heldOnly".
 *
 * @param {object} state
 * @param {object} damageResult
 * @param {object} [opts]
 * @param {"beforeDamage"|"afterDamage"} [opts.when]
 * @param {"land"|"hold"|"heldOnly"} [opts.riders]
 * @param {string|null} [opts.heldBy] the barrier's name, for the card
 * @param {object[]} [opts.held] collects the summaries of what was kept back
 * @returns {Promise<Array<{summary: object, result: object}>>}
 */
/**
 * What a rider's face inflicts, on a hit: Four Elements' Burn, Soaked or Shock
 * for 2◈ (#328 ruling 16). A Normal Attack has no phases of its own to land
 * them; the declaration carries them (`attack.riders`), and they roll their
 * chance through the one door every entry does.
 *
 * @param {object} state
 * @param {object} damageResult
 * @param {object} [opts]
 * @returns {Promise<object[]>}
 */
async function landDeclaredRiders(state, damageResult, { when = "afterDamage", riders = "land" } = {}) {
  const declared = state.attack?.riders ?? [];
  if (declared.length === 0 || when !== "afterDamage" || riders !== "land") return [];
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = unitActor(state.defenderId);
  if (!attackerDoc || !defenderDoc) return [];
  if (coverStateFor(state)?.masterId === state.defenderId) return [];
  if (!ridersFire({ skipped: null, result: damageResult })) return [];
  const { attacker: attackerUnit, defender } = riderSubjects(state);
  const applied = [];
  for (const rider of declared) {
    applied.push(...await landEntry(entryOf(rider), {
      target: defender,
      source: { unitId: state.attackerId, abilityId: state.attack?.rider?.abilityId ?? null },
      useRecord: state.use ?? null,
      caster: attackerDoc,
      casterUnit: attackerUnit,
      attack: attackFacts(attackerUnit, defender, state),
      process: state,
    }, {
      write: (intents) => applyBatch(intents, "attackRider"),
      reread: () => unitFrom(boardSnapshot(), defenderDoc),
    }));
  }
  return applied;
}

async function applyAbilityEffects(state, damageResult, { when = "afterDamage", riders = "land", heldBy = null, held = [] } = {}) {
  // What a rider's face inflicts, on a Normal Attack that has no phases of its
  // own (Four Elements, #328 ruling 16).
  const declared = await landDeclaredRiders(state, damageResult, { when, riders });
  const holding = riders === "hold";
  const heldOnly = riders === "heldOnly";
  // What a held rider says on the card when the barrier does not break.
  const keep = (id, name) => held.push({
    summary: { id, name, outcome: "blocked", reason: game.i18n.format("FGT.Barrier.Holds", { name: heldBy ?? "" }), chance: null },
  });
  const attackerDoc = unitActor(state.attackerId);
  const ability = declaredAbility(state, attackerDoc);
  const defenderDoc = unitActor(state.defenderId);
  if (!ability || !defenderDoc) return declared;

  // Ch. 32 rule 4: *"the Master receives no damage AND EFFECTS"*. The damage
  // half is stage 15's `factor: 0`; this is the other half, and it has to be
  // here rather than in the pipeline because a rider is not damage and would
  // otherwise land on a Master its Servants just took the blast for.
  if (coverStateFor(state)?.masterId === state.defenderId) return [];

  // HIT, NOT HURT, as the event-declared riders decide it (`rules/damage/
  // riders.mjs`): only a complete negation -- Anti-Purge, Substitution -- or a
  // veil refuses them. This read `flags.negatedBy` and returned for ANY of it,
  // so a MAG hit Magic Resistance negated, or one Invuln took to 0, landed none
  // of its debuffs: Scáthach's Þurs on Karna (MR C) dealt 0 and tried no
  // Shock, where *"Other debuffs from Attacks ... will still have their
  // inflict chance reduced from Magic Resistance"* says they are tried (#206,
  // found live). The comment above it already said Invuln does not stop them.
  if (!ridersFire({ skipped: null, result: damageResult })) return [];

  const { attacker: attackerUnit, defender } = riderSubjects(state);
  const applied = [...declared];

  // An AFTERMATH resolution carries its own riders and NOT the ability's
  // phases. Xiuhcoatl's splash inflicts Burn for 1◈ and NP Seal at 25%, where
  // the primary inflicts Burn for 2◈ and NP Seal outright -- the sheet states
  // four numbers and shares none of them, so running the phases here would
  // hand the splash the primary's riders and look entirely correct.
  if (state.attack?.isAftermath) {
    // ONE pass. The resolver calls this twice, `beforeDamage` and then the
    // default, and the riders below state no window, so both passes ran them:
    // the splash rolled its 25% NP Seal twice and Burn landed before the damage
    // it rides on (#65, found live). An aftermath's riders follow its damage.
    if (when !== "afterDamage") return [];
    if (holding) {
      for (const rider of ability.system?.aftermath?.effects ?? []) {
        const id = entryOf(rider)?.id;
        if (id) keep(id, EffectRegistry.get(id)?.name ?? id);
      }
      return [];
    }
    for (const rider of ability.system?.aftermath?.effects ?? []) {
      // "with a 25% chance of inflicting NP Seal for 1◈ Turns" -- the rider's
      // own stated chance, through the same door as every other entry.
      applied.push(...await landEntry(entryOf(rider), {
        target: defender,
        source: { unitId: state.attackerId, abilityId: ability.id },
        useRecord: state.use ?? null,
        caster: attackerDoc,
        casterUnit: attackerUnit,
        attack: attackFacts(attackerUnit, defender, state),
        process: state,
      }, {
        write: (intents) => applyBatch(intents, "aftermathEffect"),
        reread: () => unitFrom(boardSnapshot(), defenderDoc),
      }));
    }
    return applied;
  }

  // The CASTER's own options, for a phase-level `predicate:` -- the same
  // vocabulary `engine/skill-use.mjs#runPhases` already reads, extended to
  // this loop for Summoning: Bašmu's summon branch (a `summon` phase gated
  // off from the damage-spell branch's `damage`/`applyEffects` pair). The
  // board's attacker, from `riderSubjects` above.
  // ...WITH THE ATTACK IN SCOPE. This built caster-only options, so a phase
  // predicate could ask about the caster and about nothing else -- and this
  // loop runs once per Combat Process, where the attack is precisely the thing
  // that distinguishes one run from the next.
  //
  // Raikou's Dohatsu Tenshou is the clause that needed it: its `setMode` phase
  // is gated on `attack:kind:np`, the one instance of five that emits it, so
  // the clone Noble Phantasm survives until the other four have swung. Tested
  // against a set with no `attack:` options at all, it could never match, and
  // the Noble Phantasm resolved all five instances with Tenmōkaikai still
  // running. Found live.
  //
  // Adding options only ever ADDS, so every phase predicate that passed before
  // passes now.
  // Through the Attack Description, as every other reader of this attack:
  // the stored declaration alone has no range, reaction or granted element.
  const casterOptions = rollOptions(attackerUnit, defender, state);

  // Through `effectivePhases`, because a copy (Ch. 17) has none of its own --
  // reading `.phases` directly makes Scáthach's copies load and do nothing.
  // Resolve a player's `choose` into the branch they picked, before the loop.
  //
  //   *"First, either restore 2 Agility and 2 Luck to Castor; or restore 1
  //    Agility and 1 Luck to both Castor and Pollux."*
  //
  // One ability, two outcomes, chosen at use. Ch. 45 asks for a new
  // `kind: choice` phase for this; the engine already had `choose`, authored
  // by EMIYA's Trace On (*"apply ONE OF the following effects OF YOUR
  // CHOICE"*). An option gains an optional `phases:` list rather than a fifth
  // spelling of "the player picks" -- a `choice` kind beside `choose` would be
  // two grammars for one decision.
  //
  // Spliced in PLACE rather than dispatched inside the loop, so the chosen
  // branch's phases run in the position the choice occupied and are read by
  // the same `when` and `predicate` handling every other phase is. A branch
  // cannot see an earlier phase's result, which is true of every phase here.
  const phases = await resolveChoosePhases(
    effectivePhases(ability.system ?? {}, resolveAbilitySource),
    attackerDoc,
    casterOptions,
  );

  for (const phase of phases) {
    // WHEN this phase runs relative to the damage. Unstated means after, which
    // is what every phase written before this window existed meant.
    if ((phase.when ?? "afterDamage") !== when) continue;
    if (phase.predicate && !testPredicate(phase.predicate, { options: casterOptions })) continue;
    // Medea's Rule Breaker: "removes all buffs from the DU", and then cuts the
    // Contract if the DU is a Servant that FAILED to Evade.
    if (phase.kind === "removeEffect") {
      if (holding) { keep("removeEffect", game.i18n.localize("FGT.Barrier.HeldRemoval")); continue; }
      // What came off and what held, as lines on the card: Freezing Summertime's
      // BuffRemoval ResUp 100 held every buff Rule Breaker reached, and the card
      // said only "Rule Breaker" (#258, live).
      // `pick` is its user's choice of its own effects, a Skill's (#339): an
      // Attack strips the defender's, and has nobody to ask. Refused out loud.
      if (phase.pick) {
        console.error(`FGT | ${ability.name}: a removeEffect \`pick\` is read on the Skill path only; this Attack strips without it.`);
      }
      const removal = await removalIntents(phase, defenderDoc, defender, ability);
      await applyBatch(removal.intents, "np:removeEffect");
      applied.push(...removal.rows);
      continue;
    }
    if (phase.kind === "cutContract") {
      if (holding) { keep("cutContract", game.i18n.localize("FGT.Barrier.HeldContract")); continue; }
      applied.push(...await cutContract(phase, state, defenderDoc));
      continue;
    }
    // The defender's own check is never held, and runs once (see above).
    if (heldOnly && phase.kind !== "applyEffects" && phase.kind !== "applyEffect" && phase.kind !== "cooldown") continue;
    // A CHECK the defender makes, which branches the Noble Phantasm. Scáthach's
    // Gate of Skye: *"All targeted Units perform a Luck Check ... If the
    // targeted Unit's Luck Check fails, it is inflicted with Death. If the
    // Unit's Luck Check Succeeds, it receives 4x damage plus 100."*
    if (phase.kind === "check") {
      applied.push(...await runCheckPhase(phase, ability, state, defender));
      continue;
    }
    // One ability ENDING ANOTHER, on the caster, once per Combat Phase.
    //
    // Raikou's Dohatsu Tenshou: *"If used while Goō Shōrai・Tenmōkaikai is
    // Active, it is immediately ended at the end of that Combat Phase."* The
    // two halves of that sentence pull against each other and the second wins:
    // ending the clone Noble Phantasm mid-resolution would strip its +50% and
    // its Shock rider from instances that have not resolved yet, and this
    // ability is five instances long.
    //
    // So it is gated on `attack:kind:np` -- the fifth and last instance, the
    // only one of the five that emits it. A fan-out over several defenders
    // reaches this once per Unit, which needs no guard: `io.setMode` returns
    // early when the mode is already in the state asked for, so the second and
    // later calls are no-ops rather than a flicker.
    // A cooldown clause riding on a damaging ability.
    //
    // > *"…and increases the NP Cooldown of all affected Units by 1◈ Turns."*
    // > — Nursery Rhyme's *A Tale for Somebody's Sake*, over a 3x3 area.
    // > *"increase the DU's NP Cooldown by 1◈ Turns"* — Kiritsugu's *Chronos
    // > Rose*, over one Unit.
    //
    // This loop skipped every phase kind but `applyEffects`, so a `kind:
    // cooldown` phase on an attacking ability was DROPPED ENTIRELY -- Chronos
    // Rose's clause has never run. `runAfterProcessPhases` does not reach it
    // either: that pass filters on `when: afterProcess`, which neither clause
    // declares.
    //
    // Its unit test passed throughout, because it called `cooldownChanges`
    // directly with a victim the caller never supplies. The route was proved
    // and the wiring was not -- the same shape as the Aura `check` field whose
    // comment a few hundred lines from here says it "asserted the bug into
    // existence."
    //
    // Split by audience: a target-directed change runs in EVERY Process, since
    // each has its own defender, and a caster-directed one runs in exactly one,
    // or a four-Unit Noble Phantasm turns its own clock four times.
    if (phase.kind === "cooldown") {
      // A cut on the clocks of Units the phase's own `targeting:` names, once
      // per declaration: Prelati's Spellbook's *"Reduce the NP Cooldown of all
      // allied Foreigner-class Servants within a 3 panel area of himself"*
      // (#323). The Skill path resolves a phase's targeting already
      // (`skill-use.mjs#phaseTargets`); here it is the rider's, as
      // `applyTargetedRider` reads it for an effect.
      if (phase.targeting) {
        if (heldOnly || holding || !isFirstOfGroup(state)) continue;
        applied.push(...await applyTargetedCooldown(phase, ability, attackerDoc));
        continue;
      }
      const split = splitCooldownRider(phase);
      // What reaches the defender's clocks waits for the barrier; the caster's own does not.
      if (holding && split.perDefender.length > 0) keep("cooldown", game.i18n.localize("FGT.Barrier.HeldCooldown"));
      const perDefender = holding ? [] : split.perDefender;
      const oncePerPhase = heldOnly ? [] : split.oncePerPhase;
      const cdBoard = boardSnapshot();
      const intents = [
        ...(perDefender.length > 0
          ? cooldownChanges({ ...phase, changes: perDefender }, attackerDoc, cdBoard, ability, defenderDoc)
          : []),
        ...(oncePerPhase.length > 0 && isFirstOfGroup(state)
          ? cooldownChanges({ ...phase, changes: oncePerPhase }, attackerDoc, cdBoard, ability, defenderDoc)
          : []),
      ];
      if (intents.length > 0) {
        // On the card, one line per clock that moved, as a Skill's card prints
        // it (`Name: Cooldown 18 → 15`): a cut the player cannot read is not
        // built (#219, §46.4-D1 -- Mana Burst's never showed because it never
        // happened). The Dioscuri's shows on BOTH twins' Noble Phantasm.
        applied.push(...await applyWithLines(intents, `np:${ability.id}:cooldown`));
      }
      continue;
    }
    if (phase.kind === "setMode") {
      if (heldOnly) continue;
      // An end at the Turn's end is queued by the caster pass at declaration
      // (`skill-use.mjs`, `atTurnEnd`); written here too, it switched Fafnir off
      // after the damage, and the Turn's upkeep never charged (#345, live).
      if (phase.atTurnEnd) continue;
      // Through the one writer the Skill path uses, so a span (`suspendFor`)
      // holds here too (#230).
      const { modeIntent } = await import("./skill-use.mjs");
      await applyBatch([modeIntent(phase, state.attackerId, `np:${ability.id}`)], `np:setMode:${phase.ability}`);
      continue;
    }
    // NOT `summon` (nor `resource`/`statChange`/etc): those are "everything
    // the ability does to its USER, which the Combat Process has no rung
    // for" and already run exactly once, at declaration, through
    // `resolveAttack`'s own `runCasterPhases` call -- `CASTER_PHASES`
    // (engine/skill-use.mjs) lists `summon` explicitly. Adding a second
    // `case "summon"` here double-conjured Bašmu: one from that call, one
    // from this loop's own "afterDamage" pass, found live the moment two
    // appeared from a single cast. This loop's whole job is the two kinds
    // `CASTER_PHASES` deliberately excludes -- `damage` IS the Combat
    // Process, and `applyEffects` is its post-damage rider step, both of
    // which resolve per DEFENDER rather than once per caster.
    // A die table EACH Unit the attack hit rolls for itself. Bab-ilu: *"all
    // affected DUs roll 3 twenty-sided dice and are inflicted with the
    // corresponding debuffs for 1◈ Turns"* (#232). Once per Process, so once
    // per DU; each row lands through the one door, with this attack in reach,
    // so an "if NP" figure reads as one. The Skill path's table
    // (`skill-use.mjs#runRollTable`) rolled here and this loop skipped it.
    if (phase.kind === "rollTable") {
      if (heldOnly) continue;
      if (holding) { keep("rollTable", shownAbility(ability)); continue; }
      applied.push(...await rollTableAgainst(phase, ability, state, attackerDoc, attackerUnit, defender, defenderDoc));
      continue;
    }
    // Bug Space, on a Process not Evaded (#385 reading 33).
    if (phase.kind === "capture") {
      if (heldOnly || holding) continue;
      const { captureUnit } = await import("./bug-space.mjs");
      await captureUnit(attackerDoc, defenderDoc);
      continue;
    }
    // What the abilities a DU carries suffer when it is hit: Enuma Elish's lists
    // (#374 readings 17, 19, 20, 23). A hit, so an Evade never comes here and a
    // Block does; once per Process, so once per DU.
    if (phase.kind === "strikeListedAbilities") {
      if (heldOnly) continue;
      if (holding) { keep("strikeListedAbilities", shownAbility(ability)); continue; }
      applied.push(...await strikeListedAbilities(phase, ability, state, attackerDoc, attackerUnit, defender, defenderDoc));
      continue;
    }
    if (phase.kind !== "applyEffects" && phase.kind !== "applyEffect") continue;
    // A rider the sheet gates on HURT, not hit: Mystery Bisection's *"35% chance
    // of inflicting Instakill if damage was dealt"* (#243 reading 15). A Block
    // to 0 or an Invuln still lands the phases beside it.
    // Said on the card when it holds a rider back: the Fist's Stun (Balls) on a
    // hit an Invuln took to 0 left no line at all (found live, #353).
    if (phase.requiresDamage && !((damageResult?.total ?? 0) > 0)) {
      if (!heldOnly) {
        const names = (phase.effects ?? []).map((e) => EffectRegistry.get(e.id ?? e.effect?.id)?.name ?? e.id).filter(Boolean).join(", ");
        applied.push({ summary: { id: "requiresDamage", name: game.i18n.format("FGT.Effect.NeedsDamage", { names }), outcome: "blocked", reason: null, chance: null } });
      }
      continue;
    }

    // A rider aimed at the ATTACKER. Bellerophon is the first: *"Then, applies
    // Crit Up for 1◈ Turns"* -- to Medusa, after her own damage lands. This
    // loop read no `target` at all and applied everything to the defender, so
    // a self-buff would have gone to the enemy it just hit.
    //
    // ONCE per Combat Phase, not once per defender: an AoE fans out into a
    // Process each, and `critUp` stacks by magnitude -- a 13-panel line
    // through four Units would have granted +120% instead of +30%. The first
    // defender's Process is the one that pays it, chosen by group order so
    // every client agrees which that is.
    //
    // A BEFORE-damage self-buff is the first Process to STRIKE's to pay, not
    // the first declared: *"First restores X Agility and applies Atk Up ...
    // Deals 4x damage"* stands before every hit. The defenders answer in any
    // order, and on a live board Troias's Atk Up landed with the last of three
    // hits, so the first two went without it (#184).
    if (phase.target === "self") {
      if (heldOnly) continue;
      // Claimed in memory as well: the Processes of one group can reach their
      // Damage Step together -- they all wait on the one Damage Step window --
      // and none has a damage step in its history yet, so each read itself as
      // the first to strike and Airavata's NP DmUp landed three times (#198).
      // A sibling that does not pay WAITS for the payment, so its own damage
      // is computed with the buff it stands behind: without the wait, two of
      // Airavata's three hits went out without the NP DmUp.
      if (when === "beforeDamage") {
        const key = state.groupId ? `${state.groupId}|${state.attackerId}|${phases.indexOf(phase)}` : null;
        if (key && selfPayments.has(key)) {
          await selfPayments.get(key);
          continue;
        }
        if (!isFirstToStrike(state)) continue;
        const paying = applyDeclaredEffects(
          effectSpecsOf(phase),
          ability,
          { ...state, defenderId: state.attackerId },
          attackerUnit,
          { phase },
        );
        if (key) {
          selfPayments.set(key, paying.catch(() => []));
          setTimeout(() => selfPayments.delete(key), 120_000);
        }
        applied.push(...await paying);
        continue;
      }
      if (!isFirstOfGroup(state)) continue;
      // "THEN, apply Atk Up" comes after the whole attack: its siblings run
      // beside it now, and Airavata's Atk Up landed between its hits, so the
      // second target took +20% from a buff the NP grants afterwards (#198).
      await siblingsPastDamage(state);
      applied.push(...await applyDeclaredEffects(
        effectSpecsOf(phase),
        ability,
        { ...state, defenderId: state.attackerId },
        attackerUnit,
        { phase },
      ));
      continue;
    }
    // A rider that reaches a DIFFERENT set of Units from the one this attack
    // hit. The Skill path has honoured a phase's own `targeting:` since EMIYA's
    // Eye of the Mind (True) EX needed it (`skill-use.mjs#phaseTargets`); the
    // attack path never has, so the same clause on a Noble Phantasm or an
    // Attack Skill landed on the defender instead.
    //
    // Mannanán's Fragarach Counter is the case that found it: *"apply S.Crit Up
    // to all allied Units within a 2 panel area of MANNANÁN"* -- her allies, in
    // the middle of a Process aimed at somebody else. Once per Combat Phase for
    // the same reason `target: self` is: an area attack fans out into a Process
    // each, and a magnitude-stacking buff applied per Process would multiply.
    if (phase.targeting) {
      if (heldOnly || !isFirstOfGroup(state)) continue;
      applied.push(...await applyTargetedRider(phase, ability, state, attackerDoc));
      continue;
    }
    // Both authored shapes. Ch. 17's own is `effects: [{id, ...}]`; the earlier
    // content wrapped each in an `OnEvent` rule element, and both still ship.
    // Reading only `rules` silently dropped every rider on the newer shape --
    // Medea's Aero dealt its damage and inflicted no Bleed.
    for (const rule of phase.rules ?? phase.effects ?? []) {
      if (holding) {
        const id = entryOf(rule, { phase })?.id;
        if (id) keep(id, EffectRegistry.get(id)?.name ?? id);
        continue;
      }
      // Through the one door (`engine/landing.mjs`): the ring and per-panel
      // chance, the phase's `ignoresResistanceFrom`, an entry's own gate and
      // every count are read here exactly as a Skill reads them.
      applied.push(...await landEntry(entryOf(rule, { phase }), {
        target: defender,
        source: { unitId: state.attackerId, abilityId: ability.id },
        useRecord: state.use ?? null,
        caster: attackerDoc,
        casterUnit: attackerUnit,
        attack: attackFacts(attackerUnit, defender, state),
        // The distance the Combat Process already measured: recomputing it
        // here could disagree with the range the attack was declared at.
        distance: state.attack?.range ?? null,
        band: state.attack?.bandOf?.[defender?.id] ?? 0,
        ride: state.attack?.ride ?? null,
        process: state,
      }, {
        write: (intents) => applyBatch(intents, "abilityEffect"),
        reread: () => unitFrom(boardSnapshot(), defenderDoc),
      }));
    }
  }
  return applied;
}

/**
 * Roll a `rollTable` phase for one defender and land what it selects.
 *
 * @param {object} phase
 * @param {object} ability
 * @param {object} state the Process
 * @param {object} attackerDoc
 * @param {object} attackerUnit
 * @param {object} defender the defender's unit
 * @param {object} defenderDoc
 * @returns {Promise<object[]>}
 */
async function rollTableAgainst(phase, ability, state, attackerDoc, attackerUnit, defender, defenderDoc) {
  const relation = relationOf(attackerUnit, defender, boardSnapshot());
  // *"All affected enemy Units roll"* in an area that hits every Unit (#374
  // reading 5). Held back, so said.
  if (!rollsTable(phase, relation)) {
    return [{ summary: {
      id: "rollTable",
      name: game.i18n.format("FGT.RollTable.NotRolled", { name: shownAbility(ability), unit: shownName(defender) }),
      outcome: "blocked", reason: null, chance: null,
    } }];
  }
  const table = tableFor(phase, relation);
  if (!table) {
    // fgt-name-ok: console text for the GM and the developer
    console.error(`FGT | ${ability.name} has a rollTable phase with no table for ${defender?.name ?? "this target"}.`);
    return [];
  }
  // Its user's extra pick is a Skill's (#339): refused out loud on an Attack.
  if (phase.thenChoose) {
    console.error(`FGT | ${ability.name}: a rollTable \`thenChoose\` is read on the Skill path only.`);
  }
  const results = await rollFaces(phase, async (faces) => (await new Roll(`1d${faces}`).evaluate()).total,
    { faces: 20, count: 1 });

  /** @type {object[]} */
  const applied = [];
  for (const { roll, entry } of entriesFor(table, results)) {
    if (!entry) {
      console.error(`FGT | ${ability.name} rolled ${roll}, which its table has no row for.`);
      continue;
    }
    // A row aimed at the user lands on the attacker: Yan Qing's 3 is *"Crit
    // DmUp ... to himself"* in a table whose other rows land on the DU (#253).
    const onSelf = entry.target === "self";
    const landOn = onSelf ? attackerDoc : defenderDoc;
    for (const rule of entry.effects ?? []) {
      applied.push(...await landEntry(entryOf(rule, { phase }), {
        target: unitFrom(boardSnapshot(), landOn) ?? (onSelf ? attackerUnit : defender),
        source: { unitId: state.attackerId, abilityId: ability.id },
        useRecord: state.use ?? null,
        caster: attackerDoc,
        casterUnit: attackerUnit,
        attack: attackFacts(attackerUnit, defender, state),
        distance: state.attack?.range ?? null,
        process: state,
      }, {
        write: (intents) => applyBatch(intents, "abilityEffect:rollTable"),
        reread: () => unitFrom(boardSnapshot(), landOn),
      }));
    }
  }
  await ChatMessage.create({
    content: `<p>${game.i18n.format("FGT.RollTable.Rolled", {
      name: shownAbility(ability), unit: shownName(defender), results: results.join(", "),
    })}</p>`,
    speaker: publicSpeakerFor(attackerDoc),
  });
  return applied;
}

/**
 * What a hit does to the abilities its DU carries, row by row.
 *
 * In the sheet's order: a row's Tokens leave first (*"remove all Nameless Forest
 * Tokens from all Units on the board, then the DU is inflicted"*), then the seal,
 * then what the ability caused. The seal names its ability and its kind, *"Skill
 * Seal (Ea)"* or *"NP Seal (Ea)"*; it is Unremovable, and no Debuff Immune or
 * Resist stops it (#374 reading 19).
 *
 * @param {object} phase
 * @param {object} ability
 * @param {object} state the Process
 * @param {object} attackerDoc
 * @param {object} attackerUnit
 * @param {object} defender the defender's unit
 * @param {object} defenderDoc
 * @returns {Promise<object[]>} the card's lines
 */
async function strikeListedAbilities(phase, ability, state, attackerDoc, attackerUnit, defender, defenderDoc) {
  const out = [];
  const removalLines = async (found, reason) => {
    if (found.length === 0) return [];
    await applyBatch(found.map(({ unitId, instance }) => I.removeEffect(unitId, instance.id, reason)), "abilityEffect:strikeListed");
    return found.map(({ unitId, instance }) => ({ unitId, summary: {
      // Says what it took and from whom: a bare "Atk Dwn" on the seal's card read as
      // one more thing inflicted (#385, found pressing EE.muryan.remove).
      id: instance.defId,
      name: game.i18n.format("FGT.Effect.RemovedFrom", {
        effect: EffectRegistry.get(instance.defId)?.name ?? instance.defId,
        name: publicIdentityOf(unitActor(unitId), boardSnapshot()).name,
      }),
      outcome: "removed", reason: null, chance: null,
    } }));
  };
  for (const { item, row } of struckAbilities(phase, defenderDoc.items)) {
    const units = boardSnapshot().units ?? [];
    if (row.removesEffects?.length) {
      const named = new Set(row.removesEffects);
      const found = units.flatMap((u) => (u.effectInstances ?? [])
        .filter((e) => named.has(e.defId)).map((instance) => ({ unitId: u.id, instance })));
      out.push(...await removalLines(found, "strikeListed"));
      // The pool hanging from a marker goes with it, as an escape takes it, and no
      // stat is written back: Nameless Forest's *"Health and Luck that are lost
      // from the effects of this NP are not restored"* (#247 reading 5, #374).
      const pools = found.flatMap(({ unitId }) => (row.clearsResources ?? []).map((path) => I.setResource(unitId, path, 0)));
      if (pools.length > 0) await applyBatch(pools, "abilityEffect:strikeListed");
    }
    // A seal already on this ability is refreshed, never doubled: each ability is
    // one instance, and a second hit starts its 3◈ again.
    const sealedId = item.system?.contentId ?? item.id;
    const prior = (unitFrom(boardSnapshot(), defenderDoc)?.effectInstances ?? [])
      .filter((e) => e.defId === phase.seal && e.params?.sealsAbility === sealedId);
    if (prior.length > 0) await applyBatch(prior.map((e) => I.removeEffect(defenderDoc.id, e.id, "refreshed")), "abilityEffect:strikeListed");
    const isNP = Boolean(item.system?.isNP || item.system?.categorizedAsNP || item.type === "noblePhantasm");
    const seal = game.i18n.format(isNP ? "FGT.Effect.NpSealNamed" : "FGT.Effect.SkillSealNamed", { ability: shownAbility(item) });
    out.push(...await landEntry(entryOf({
      id: phase.seal,
      duration: phase.duration,
      unremovable: true,
      bypassesImmunity: true,
      bypassChanceModifiers: true,
      params: { sealsAbility: sealedId, name: seal },
    }, { phase }), {
      target: unitFrom(boardSnapshot(), defenderDoc) ?? defender,
      source: { unitId: state.attackerId, abilityId: ability.id },
      useRecord: state.use ?? null,
      caster: attackerDoc,
      casterUnit: attackerUnit,
      attack: attackFacts(attackerUnit, defender, state),
      distance: state.attack?.range ?? null,
      process: state,
    }, {
      write: (intents) => applyBatch(intents, "abilityEffect:strikeListed"),
      reread: () => unitFrom(boardSnapshot(), defenderDoc),
    }));
    if (row.removesCaused) {
      out.push(...await removalLines(causedBy(item, defenderDoc.id, boardSnapshot().units ?? []), "strikeListed"));
    }
    // Everyone inside comes out: what that ability caused is gone (#385 reading 44).
    if (row.releasesHeld) {
      const { forceOut, heldBy } = await import("./bug-space.mjs");
      await forceOut(defenderDoc, heldBy(defenderDoc.id));
    }
  }
  return out;
}

/**
 * The seal an ability used from inside a Bug Space leaves on the holder, whether or
 * not the holder Evaded: *"then the DU is inflicted with NP Seal (Ea)… Additionally,
 * remove all effects caused by this NP"* (#385 readings 43, 44). Through the same
 * door as a hit, so a seal is one instance and one line.
 *
 * @param {{attacker: object, ability: object, holder: object, spec: object}} args
 * @returns {Promise<void>}
 */
export async function sealFromInside({ attacker, ability, holder, spec }) {
  const board = boardSnapshot();
  const state = { attackerId: attacker.id, defenderId: holder.id, attack: { kind: "np", abilityId: ability.id } };
  const rows = await strikeListedAbilities(
    { seal: spec.seal, duration: spec.duration, rows: [{ abilities: spec.abilities, removesCaused: true }] },
    ability, state, attacker, unitFrom(board, attacker), unitFrom(board, holder), holder,
  );
  const lines = rows.map((r) => r.summary?.name).filter(Boolean);
  if (lines.length > 0) {
    await ChatMessage.create({
      content: `<div class="fgt-card">${lines.map((l) => `<p>${l}</p>`).join("")}</div>`,
      speaker: publicSpeakerFor(attacker),
    });
  }
}

/**
 * Apply one rider phase to whatever its own `targeting:` resolves to.
 *
 * Anchored on the ATTACKER, because that is what a phase-level targeting block
 * on an attacker's ability means everywhere it is already used — *"all allied
 * Units within a 2 panel area of himself"*.
 *
 * @param {object} phase
 * @param {object} ability
 * @param {object} state
 * @param {object} attackerDoc
 * @returns {Promise<object[]>}
 */
async function applyTargetedRider(phase, ability, state, attackerDoc) {
  const board = boardSnapshot();
  const caster = unitOf(attackerDoc, board);
  const resolved = resolveTargets(phase.targeting, caster, board, { unitId: caster.id, panel: caster.panel, reach: "attack" });

  /** @type {object[]} */
  const out = [];
  for (const target of resolved.units ?? []) {
    const doc = unitActor(target.unitId);
    if (!doc) continue;
    out.push(...await applyDeclaredEffects(
      effectSpecsOf(phase),
      ability,
      { ...state, defenderId: target.unitId },
      unitOf(doc, board),
      { phase },
    ));
  }
  return out;
}

/**
 * Apply one cooldown phase to the clocks of whatever its own `targeting:`
 * resolves to, anchored on the attacker as `applyTargetedRider` is.
 *
 * @param {object} phase
 * @param {object} ability
 * @param {object} attackerDoc
 * @returns {Promise<object[]>} the card's lines
 */
async function applyTargetedCooldown(phase, ability, attackerDoc) {
  const board = boardSnapshot();
  const caster = unitOf(attackerDoc, board);
  const resolved = resolveTargets(phase.targeting, caster, board, { unitId: caster.id, panel: caster.panel, reach: "attack" });
  const intents = [];
  for (const target of resolved.units ?? []) {
    const doc = unitActor(target.unitId);
    if (doc) intents.push(...cooldownChanges(phase, attackerDoc, board, ability, doc));
  }
  return intents.length > 0 ? applyWithLines(intents, `np:${ability.id}:cooldown`) : [];
}

/**
 * Defeat a defender left at zero Health by something other than damage.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function resolveEmptiedDefender(state) {
  const doc = unitActor(state.defenderId);
  if (!doc) return;

  const defender = unitFrom(boardSnapshot(), doc);
  // Already defeated by the damage: asking again would run the chain twice.
  if (defender?.defeated || doc.system?.defeated) return;
  if (currentHealth(defender) > 0) return;

  // Zero damage: the Health is already gone. This asks "is it defeated", not
  // "take this much more".
  const intents = await resolveDefeatOf(defender, 0, state);
  if (intents.length > 0) await applyBatch(intents, "terminal");
}

/**
 * Terrain the attack just changed.
 *
 * Two clauses, and they are opposites (Ch. 26): Fire **creates** Burning out of
 * a Forest permanently, and **consumes** a Meadow at the end of the Damage
 * Step. `rules/terrain.mjs#terrainConversions` decides both; this is the caller
 * it never had.
 *
 * The coin is flipped HERE and passed in, keeping the rules layer pure — the
 * same "caller rolls" contract the crit, negation and Injury rolls use.
 *
 * Fired whether or not the damage landed: a Forest catches fire from a Fire
 * attack that was Blocked, and the Meadow clause is *"at the end of the Damage
 * Step"* rather than "on a hit".
 *
 * @param {object} state
 * @param {object} result
 * @returns {Promise<void>}
 */
async function applyTerrainConversions(state, result) {
  if (!state.defenderId) return;
  const element = state.attack?.element ?? null;
  // The rules function refuses anything but Fire; asked here too, so a
  // non-Fire attack does not roll a coin it can never read.
  if (element !== "fire") return;

  const board = currentBoard();
  const defender = board.units.find((u) => u.id === state.defenderId);
  if (!defender?.panel) return;

  const coin = (await new Roll("1d2").evaluate()).total === 1 ? "heads" : "tails";
  const changes = terrainConversions({
    defender, board, element, coin,
    areaPanels: state.attack?.areaPanels ?? null,
  });
  if (changes.length === 0) return;

  for (const change of changes) {
    if (change.kind === "convertTerrain") {
      await paintTerrain({
        types: [change.to],
        panels: change.panels,
        // "does not revert to Forest afterwards" — a conversion that does not
        // revert is PERMANENT, so it carries no expiry even though the sheet
        // states a duration for the fire itself.
        duration: change.reverts ? change.duration : null,
        tag: `conversion:${change.to}:${state.defenderId}:${result.total}`,
        // The 3x3 around the DU is on the DU's Level: a ground fire does not
        // burn a deck above it (#151).
        level: defender.panel?.k ?? null,
      });
    } else if (change.kind === "removeTerrain") {
      // A Meadow is map terrain a GM drew, so it carries no tag and is
      // addressed by type and panel instead.
      await removeTerrainType(change.type, change.panels);
    }
  }
}

/**
 * Raise `damageStepEnd` on the **attacker**.
 *
 * On the attacker, because the clause that needs it is about attacking: *"when
 * a successful Attack is performed"*. The Defending Unit travels in the option
 * set rather than in the unit list, so a handler can pay out differently
 * against an Undead or Divine target — the second half of Alpi — without the
 * defender's own handlers firing for somebody else's attack.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function fireDamageStepEnd(state, result = null) {
  const none = { rows: [], records: [] };
  // From the BOARD, falling back to a bare snapshot only for a unit the board
  // has no row for.
  //
  // `unitSnapshot` is an actor-only pass: it has no `fields`, no platform, no
  // Home Base -- none of the annotations a board adds. So a rider predicated on
  // one of those was evaluated against an option set that could never contain
  // it, and answered "no" forever rather than refusing. Sikera Usum rule a --
  // *"Semiramis' Normal Attacks which use Base Attack (STR) inflict Poison"*,
  // gated on `self:inField:semiramis-sikera-usum` -- never once inflicted any,
  // and the ability's own comment had already identified `self:inField:` as a
  // board annotation when it added the prefix to `DEFERRED_PREFIXES`. Deferring
  // the predicate was right and not enough if the subject cannot answer it
  // (Ch. 46 §46.4-AF).
  //
  // The DEFENDER too, for `target:inField:` and its neighbours: the event fires
  // on the attacker, but half of what a rider asks is about who was hit.
  const board = currentBoard();
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = state.defenderId ? unitActor(state.defenderId) : null;
  const attacker = unitOf(attackerDoc, board);
  const defender = defenderDoc ? (unitOf(defenderDoc, board)) : null;
  if (!defender) return none;

  // WHETHER IT CRIT, from the Damage Step that just resolved, as `damageDealt`
  // has it. Castor's *"a Normal Attack that is a Crit"* could never pay, and
  // Pollux's *"not a Crit"* paid on every Crit too (Wave B).
  const options = rollOptions(attacker, defender, state, {
    crit: Boolean(result?.flags?.isCrit ?? result?.isCrit),
    // Damage dealt, not only a hit (`attack:dealtDamage`, #247 reading 2).
    dealtDamage: (result?.total ?? 0) > 0,
  });
  const tick = currentWar()?.system?.globalTurn ?? 0;
  // The caller rolls (`scheduler.pendingRolls`). This event passed none, so a
  // chance on one of its actions could never pass: Castor's 5% NP-cooldown
  // clause (#103). Each chance is FILED on the card too, as `damageDealt`'s
  // are: the Divine Core's 5% was rolled and shown nowhere (#209, live).
  const hearers = swingHearers(attacker, state, board);
  const { rolls, filed } = await rollChances(hearers, "damageStepEnd", options);
  const logFrom = (currentWar()?.getFlag?.("fgt", "log") ?? []).length;
  const intents = fireEvent("damageStepEnd", hearers, {
    tick,
    turnsPerRound: warRule("turnsPerRound"),
    board,
    options,
    rolls,
    // WHO WAS HIT. This event fires on the ATTACKER, and every rider hung from
    // it is about the Unit on the other end -- `targetsOf` and `subjectOf` both
    // read `ctx.victim.unitId`, and both correctly emit nothing when it is
    // absent, *"a rider with no victim has nobody to ride."*
    //
    // It was absent here, so every such rider emitted nothing: Bašmu's *"Normal
    // Attacks ... have a 50% chance of inflicting Poison"* had never inflicted
    // any, and neither had Nursery Rhyme's `Enigma`. Found on a live board when
    // the Vorpal Blade dealt its 846 and took nothing away.
    victim: { unitId: state.defenderId },
  });

  // A clock a handler turned is a line on the card, one per copy: the Castor
  // buff's Crit took the joint NP 7 -> 6 on both twins and the card said nothing
  // (#209, live).
  const rows = intents.length > 0
    ? await applyWithLines(intents, "damageStepEnd", { process: state })
    : [];
  return { rows, records: chanceRecords({ filed, rolls, state, attacker, defender, tick, logFrom, tag: "stepEnd", rows }) };
}

/**
 * Apply a batch, and say on the card what it did.
 *
 * One line per clock that moved, as a Skill's card prints it (`Name: Cooldown
 * 18 -> 15`), the real numbers read before and after, so a floor at 0 says so;
 * and, for a handler's batch, what it landed and what stage it took (#202):
 * the 'Gogh' buff ate a Curse stage and gained Atk Up, and the card said only
 * the damage. The lines are `engine/applier.mjs#applyIntents`'s, which hears
 * the handlers a write raises too (Channel Marker Soul's cut).
 *
 * @param {object[]} intents
 * @param {string} source
 * @param {object} [opts]
 * @returns {Promise<Array<{unitId: string, summary: object}>>}
 */
async function applyWithLines(intents, source, opts = {}) {
  const { lines } = await applyBatch(intents, source, { ...opts, lines: true });
  return lines ?? [];
}

/**
 * Card rows for the `effects` flag: each row's summary with WHOSE it is, so the
 * card shows a row by name to that Unit's controllers (`rules/card-visibility.mjs`).
 * A row with no Unit is the defender's, as every row was before (#202).
 *
 * @param {Array<{unitId?: string, summary: object}>} rows
 * @returns {object[]}
 */
function cardRows(rows) {
  return rows.map((a) => ({ ...a.summary, unitId: a.unitId ?? a.summary?.unitId ?? null }));
}

/**
 * A check the DEFENDER makes, and what failing it costs.
 *
 * Scáthach's Gate of Skye is the only one in the reference set, and every part
 * of it is unusual. The check is rolled by the target rather than by the
 * attacker; its difficulty is read from a rank table keyed on the target's own
 * MAG; and failing it is worse than succeeding, because success only means
 * taking 4x damage.
 *
 * `gateOfSkyeSaveModifier` goes by letter: *"if their MAG is Rank B, reduce
 * the value rolled by 2; if their MAG is Rank A, reduce it by 4"*, so B+ takes
 * −2 and A+ or EX takes −4 (#204 reading 16).
 *
 * @param {object} phase
 * @param {object} ability
 * @param {object} state
 * @param {object} defender the defender's snapshot
 * @returns {Promise<object[]>}
 */
export async function runCheckPhase(phase, ability, state, defender, depth = 0) {
  // *"If Failed, roll again"* is one more roll, not a loop.
  if (depth >= MAX_CHECK_DEPTH) return [];

  const attackerDoc = unitActor(state.attackerId);
  const attacker = unitOf(attackerDoc, boardSnapshot());

  // WHICH outcome this target gets, before anything is rolled. Medusa's Mystic
  // Eyes has three, chosen by what the target IS -- and a phase with no
  // `branches` is its own branch, which is the shape Gate of Skye authors and
  // the one that had to keep resolving unchanged.
  // The DEFENDER's options, on the `target:` side. A branch asks what the unit
  // being checked is -- "Humans (including Masters)", "Servants with MAG of
  // Rank B or higher" -- so passing it as the attacker would emit `self:` and
  // every branch predicate would miss.
  const branch = selectBranch(phase, rollOptionsFor({ attacker: null, defender }));
  if (!branch) return [];

  const kind = branch.check ?? phase.check ?? "luck";

  // Rolled on every difficulty and inside a field that blocks Luck Checks: a
  // check an ability imposes is the ability's, never one the Unit "uses" (#339
  // rulings 34, 38). Those remove the Contest, Lucky Evasion and Prevention.
  const roll = await new Roll("1d20").evaluate();

  // The table modifier, keyed on the SUBJECT's parameter rather than on the
  // attacker's rank -- which is what makes it a save rather than a to-hit.
  /** @type {Array<{source: string, value: number}>} */
  const tableModifiers = [];
  if (phase.modifierTable) {
    const rank = Rank.parseOrNull(defender.parameters?.[phase.modifierRank ?? "mag"] ?? null);
    const value = Number(lookup(phase.modifierTable, rank) ?? 0);
    if (value !== 0) {
      tableModifiers.push({ source: `${(phase.modifierRank ?? "mag").toUpperCase()} ${rank}`, value });
    }
  }

  const plan = checkPlan(defender, kind);
  // A LUCK Check is contested against the attacker's Luck and costs the
  // defender a point either way (Ch. 13). Any other parameter is a plain check
  // against that stat -- the same `resolveCheck`/`checkPlan` pair Cover
  // (Ch. 32 rule 4) resolves an Agility Check with, and for the same reason:
  // going through `evade()` would let an Evade-specific bonus help.
  //
  // And `plan.autoSucceed` is never read, deliberately: Dodge and `AutoSucceed`
  // are an Evade's, and a check a Skill demands is rolled. Ruled for Medusa's
  // Mystic Eyes (#188 reading 12): neither passes its Agility Check.
  const outcome = kind === "luck"
    ? luckCheck({
      roll: roll.total,
      luck: defender.luck,
      opposingLuck: attacker.luck,
      hasBoost: (defender.effects ?? []).includes("luckBoost") || plan.forceTable === "favourable",
      hasLoss: (defender.effects ?? []).includes("luckLoss") || plan.forceTable === "unfavourable",
      modifiers: [...plan.modifiers, ...tableModifiers],
    })
    : resolveCheck({
      roll: roll.total,
      target: defender[kind] ?? 0,
      table: plan.forceTable === "unfavourable" ? "unfavourable" : "favourable",
      modifiers: [...plan.modifiers, ...tableModifiers],
    });

  /** @type {object[]} */
  const intents = [I.log({
    kind: "check", check: kind, unitId: state.defenderId, attempt: depth + 1,
    roll: outcome.roll, total: outcome.total, target: outcome.target, success: outcome.success,
    modifiers: outcome.modifiers,
  })];
  if (kind === "luck") intents.unshift(I.statDelta(state.defenderId, "luck.value", -1));
  await applyBatch(intents, "np:check");

  // The roll and what it decided, on the card. Mystic Eyes' card read *"No
  // effects were applied"* over an Agility Check that took 2 Agility away:
  // only effects were reported, so the check, its number and a stat outcome
  // left no line (#188).
  const rows = [{ summary: {
    id: "check", name: checkLine(game.i18n.localize(`FGT.CheckRoll.${kind}`), kind, outcome),
    outcome: "applied", reason: null, chance: null,
  } }];

  return [...rows, ...await takeCheckOutcome(outcome.success ? branch.onSuccess : branch.onFail,
    phase, ability, state, defender, depth)];
}

/**
 * What a check's outcome brings: a nested check, a stat change, effects.
 *
 * @param {object|undefined} taken the branch's `onSuccess` or `onFail`
 * @param {object} phase
 * @param {object} ability
 * @param {object} state
 * @param {object} defender
 * @param {number} depth
 * @returns {Promise<object[]>}
 */
async function takeCheckOutcome(taken, phase, ability, state, defender, depth) {
  if (!taken) return [];
  /** @type {object[]} */
  const rows = [];

  // "If Failed, roll again. On the second time, if Successful ... If Failed ..."
  if (isNestedCheck(taken)) {
    return [...rows, ...await runCheckPhase(
      { ...taken, modifierTable: phase.modifierTable, modifierRank: phase.modifierRank,
        ignoresResistanceFrom: phase.ignoresResistanceFrom },
      ability, state, defender, depth + 1,
    )];
  }

  // An outcome that is not an effect: *"reduce the DU's Agility by 2"*.
  if (taken.statDeltas?.length) {
    await applyBatch(
      taken.statDeltas.map((d) => I.statDelta(state.defenderId, d.path, d.delta)),
      "np:check:stat",
    );
    for (const d of taken.statDeltas) {
      const line = statChangeLine({ stat: d.path, delta: d.delta });
      if (line) rows.push({ summary: { id: "statChange", name: line, outcome: "applied", reason: null, chance: null } });
    }
  }
  if (!taken.effects?.length) return rows;

  return [...rows, ...await applyDeclaredEffects(taken.effects, ability, state, defender, { phase })];
}

/**
 * Apply a list of authored effect entries to one Unit of this Combat Process.
 *
 * The check phase's outcomes, a `target: self` rider and a rider with its own
 * `targeting:` all land here, through the same door the rider loop uses: the
 * check path read no `stages` and no entry-level `ignoresResistanceFrom`, and
 * an outcome's wrapped entry was handed over unflattened.
 *
 * @param {object[]} specs
 * @param {object} ability
 * @param {object} state
 * @param {object} defender
 * @param {object} [where]
 * @param {object|null} [where.phase] the phase the entries sit in
 * @returns {Promise<object[]>}
 */
async function applyDeclaredEffects(specs, ability, state, defender, { phase = null } = {}) {
  // The board's attacker: an aura's outgoing `ApplicationChance` is annotated by
  // `snapshotBoard` and a bare snapshot carries none (#157). One board per call.
  const board = boardSnapshot();
  const attackerDoc = unitActor(state.attackerId);
  const attacker = unitFrom(board, attackerDoc);
  const recipientDoc = defender?.id ? unitActor(defender.id) : null;
  /** @type {object[]} */
  const out = [];
  for (const spec of specs) {
    // Each row says whose it is: the recipient's. A `target: self` phase lands
    // on the attacker, and a row with no Unit is read as the defender's, so
    // Balmung's own NP Regen (Balmung) reached its user's player as *"1
    // effect(s) applied"* and a refusal read as a landing (#341, found pressing).
    const recipientRows = (rows) => rows.map((r) => ({ ...r, unitId: r.unitId ?? defender?.id ?? null }));
    out.push(...recipientRows(await landEntry(entryOf(spec, { phase }), {
      target: defender,
      source: { unitId: state.attackerId, abilityId: ability.id },
      useRecord: state.use ?? null,
      caster: attackerDoc,
      casterUnit: attacker,
      attack: attackFacts(attacker, defender, state, board),
      // A chance that depends on WHICH RING the target stands in. Triton's
      // Conch: *"If the Unit was 2 panels away from Nemo, the chance of being
      // inflicted with Deafen is 50% instead"* -- read from the same map
      // stage 6 reads.
      distance: state.attack?.range ?? null,
      band: state.attack?.bandOf?.[defender?.id] ?? 0,
      ride: state.attack?.ride ?? null,
      process: state,
      board,
    }, {
      write: (intents) => applyBatch(intents, "npCheckEffect"),
      reread: () => (recipientDoc ? unitFrom(boardSnapshot(), recipientDoc) : null),
    })));
  }
  return out;
}

/**
 * Which effect, having landed before the damage, cancels it.
 *
 * `damage.skipIf.effectApplied` names it. Gáe Bolg Alternative: *"If Instakill
 * is not inflicted, this NP deals 3.5x damage plus 100"* — so a **successful**
 * Instakill is what suppresses the damage, and a failed one lets it through.
 *
 * Only `applied` counts. A `resisted` or `blocked` Instakill did not happen,
 * and the Noble Phantasm falls back to its damage exactly as the sheet says.
 *
 * @param {object} state
 * @param {object[]} before the results of the pre-damage phases
 * @returns {string|null} the effect that suppressed it
 */
function damageSuppressedBy(state, before) {
  const attackerDoc = unitActor(state.attackerId);
  const ability = declaredAbility(state, attackerDoc);
  const skipIf = ability?.system?.damage?.skipIf ?? null;
  if (!skipIf?.effectApplied) return null;

  const landed = before.some(
    (a) => a.summary.id === skipIf.effectApplied && a.summary.outcome === "applied",
  );
  return landed ? skipIf.effectApplied : null;
}

/**
 * @param {object} state
 */
async function applyFacing(state) {
  const board = currentBoard();
  const attacker = unitOf(unitActor(state.attackerId), board);
  const defender = unitOf(unitActor(state.defenderId), board);
  if (!attacker?.panel || !defender?.panel) return;
  // The nearest of EIGHT, not four (#184): a defender attacked from a diagonal
  // looks at the attacker, not along an axis beside it. Runs after the
  // reactions and the damage, so the cones they read were the old facing.
  const { facingToward } = await import("../domain/geometry.mjs");
  const facing = facingToward(defender.panel, attacker.panel);
  if (!facing) return;
  await applyBatch([I.setFacing(state.defenderId, facing)], "facing");
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * @param {object[]} intents
 * @param {string} source
 */
async function applyBatch(intents, source, { process = null, lines = false } = {}) {
  return applyIntents(intents, {
    io: worldIO(),
    canWrite: (unitId) => unitActor(unitId)?.isOwner ?? false,
    isGM: game.user.isGM,
    source,
    // The Combat Process a handler's rider lands inside, so its target may
    // answer a debuff with the Prevention Luck Check (`engine/landing.mjs`).
    process,
    lines,
  });
}

/** @returns {object} */
function boardSnapshot() {
  return currentBoard({ region: warRule("region") || null });
}

/**
 * A normal attack targets one unit inside the attack-Range shape; an ability
 * declares its own targeting.
 * @param {object} attacker
 * @param {object|null} ability
 * @param {Set<string>|null} [options] the caster's own roll options, for
 *   `targeting.branches`
 * @param {object} [board] the board the spec is read against; the live one by default
 * @returns {object}
 */
function targetSpecFor(attacker, ability, options = null, board = boardSnapshot()) {
  // The PROJECTION, not the document. A Unit's Range is not always the one its
  // sheet was written with -- `rules/snapshot.mjs` folds in `RangeDelta`
  // contributions and a variant override, and Mannanán's Holder Mode uses the
  // second: *"Range is increased to 3 panels."* Reading `attacker.system.range`
  // here refused her own Normal Attack at 2 panels while every other consumer
  // agreed she reached 3, and it would have done the same to any Servant
  // carrying a `Range Up`.
  //
  // The attacker still travels through so a bare Normal Attack can carry a
  // shape of its own -- Kagome: Famine's "3x3 panel area".
  const projected = unitOf(attacker, board);
  const ownRange = typeof projected.range === "number"
    ? projected.range
    : (attacker.system.range?.panels ?? 1);
  // A bare Normal Attack by a rider whose mount replaces it is the MOUNT's
  // swing, with the mount's Range -- the damage source already read the mount,
  // and the targeting read hers, so the preview and the resolution disagreed
  // the day the two differed (#143). An ability states its own Range.
  //
  // And it is measured from the MOUNT's footprint, not from her one panel
  // (#171): the spec names the mount as its origin, and the resolver reads the
  // panels off it. The same `attackSourceOf` the Counter rung asks.
  const source = ability ? null : attackSourceOf({ ...projected, range: ownRange }, board);
  const range = source?.range ?? ownRange;
  // ...and the war Region's say over an area that is the ability's own field.
  // `specForAbility` is pure and shared by every ability in the game; the
  // Region belongs to the board, which only this layer has.
  // ...and its SHAPE: GKM's swing is a 2x2 that hits every Unit in it, and the
  // rider's own one-panel Normal Attack was what the targeting read (#394, live).
  const swinger = source?.platform ? { ...projected, normalAttack: source.platform.normalAttack } : projected;
  const spec = regionSizedTargeting(
    specForAbility(ability, range, options, swinger), ability, board.warRegion ?? null,
  );
  return source?.platform ? { ...spec, anchor: { ...spec.anchor, originUnitId: source.platform.id } } : spec;
}

/**
 * The targeting spec for an attack, exported so the canvas preview resolves the
 * same declaration the resolution will.
 *
 * Two implementations of "what does this ability target" is the fastest route
 * to a preview that lies, so there is one.
 *
 * @param {object} attacker an `FGTActor`
 * @param {object|null} ability
 * @param {Set<string>|null} [options]
 * @param {object} [board] the board the spec is read against; the live one by default
 * @returns {object}
 */
export function targetSpecForAttack(attacker, ability, options = null, board = boardSnapshot()) {
  return targetSpecFor(attacker, ability, options, board);
}

/**
 * The base an ability STATES, which needs neither the caster's document nor the
 * board: its own `damage.base`, or a bare `damage.component` read as that
 * component of the caster's own Base Attack. `null` when it states neither, and
 * the caller falls back to the caster's Normal Attack.
 *
 * Shared by `baseSpecFor` (the resolution) and `previewContext`, so the number a
 * card deals and the number the preview shows are built from the same clause.
 *
 * @param {object|null} ability
 * @param {Set<string>|null} options
 * @returns {{sources: object[]}|object|null}
 */
function declaredBase(ability, options = null, block = undefined) {
  // `block` is the damage block the resolution is under (#136): an aftermath's
  // own, never the primary's. Omitted, the ability's resolved primary block.
  const dmg = block === undefined ? resolvedDamage(ability, options) : block;
  // One reader for the block's base attack: `base`, its own `sources`, or a
  // single source built from a DECLARED `component` (`rules/damage/instances.mjs`).
  // The resolution read `base` and then `component` only, so Xiuhcoatl's top-level
  // `sources` lost to `component: str` and she dealt 500 where her sheet says
  // 1000 (#135).
  //
  // `componentOf` has read `damage.component` since it was written -- so an
  // ability declaring `mag` was correctly exempt from the wrong half of Magic
  // Resistance and correctly matched `attack:component:mag` -- while the number
  // was still built from the Servant's *Normal Attack* component. Every Noble
  // Phantasm in the corpus that states a Base Attack without spelling out a
  // `base` block was therefore computed from the other one: Serenity's Zabaniya
  // multiplied BA(STR) 65 where her sheet says BA(MAG) 100, and EMIYA's
  // Hrunting and Caladbolg II, Medea's Aero and Rain of Light, and three of
  // Scáthach's four all did the same. Found live.
  return damageBaseOf(dmg);
}

/**
 * @param {object} attacker
 * @param {object|null} ability
 * @returns {object}
 */
/**
 * The reactions a non-damaging ability's own Combat Process leaves its DU, or
 * `null` for an ability that states none (`combatProcess.reactions`, #362).
 *
 * @param {object|null} ability
 * @returns {string[]|null}
 */
/**
 * Does this Unit fight on the Chaldea Faction of a Grand Order War?
 *
 * *"If Gray is summoned in a Grand Order Holy Grail War on the Chaldea
 * Faction"* (#362 readings 21, 29): her own faction, read when the NP is
 * declared, against the War's `chaldeaFaction`, and only while the War is a
 * Grand Order one (`grandOrder`, its deriver).
 *
 * @param {object|null} unit
 * @returns {boolean}
 */
function onChaldeaFaction(unit) {
  const chaldea = warRule("chaldeaFaction");
  return Boolean(warRule("grandOrder") && chaldea && unit?.faction === chaldea);
}

function onlyReactions(ability) {
  const list = ability?.system?.combatProcess?.reactions;
  return Array.isArray(list) ? list : null;
}

function baseSpecFor(attacker, ability, range = null, options = null, block = undefined, rider = null) {
  // Under a MAG seal, a combined Base Attack is its STR part alone: Mythos 1,
  // *"damage calculation is performed only with Base Attack (STR)"* (#362
  // reading 23). One wrap, so every base below it is read the same way.
  return strPartUnderSeal(unsealedBaseSpec(attacker, ability, range, options, block, rider),
    unitOf(attacker, boardSnapshot()));
}

function unsealedBaseSpec(attacker, ability, range = null, options = null, block = undefined, rider = null) {
  const stated = declaredBase(ability, options, block);
  if (stated) return stated;
  // A Normal Attack whose rider names its Base Attack: Four Elements' face 5,
  // *"an Attack using Base Attack (STR), then ... Base Attack (MAG)"* (#328).
  if (!ability && rider?.component) return { sources: [{ unit: "self", component: rider.component, factor: 1 }] };

  // Through the same rule the option set used, so the number the pipeline adds
  // up and the component a predicate tests cannot disagree.
  //
  // Off the PROJECTION, not the document. A Unit's normal attack is not always
  // the one its sheet was written with: `rules/snapshot.mjs` folds in a variant
  // override, and Mannanán's Holder Mode uses one -- *"Normal Attacks at a
  // Range of 1 to 2 use Base Attack (STR) and 30% of Base Attack (MAG)
  // combined"*. Reading `attacker.system.normalAttack` here took the sheet's
  // flat STR while `attackFacts` (which reads the projection) correctly
  // reported the band's `ignoresMagicResistance`, so the attack bypassed Magic
  // Resistance and then dealt the wrong number -- the two halves of one band
  // answered from two different places.
  const board = boardSnapshot();
  const projected = unitOf(attacker, board);
  return normalAttackBase(projected, board, range);
}

/**
 * The base a bare Normal Attack by this Unit is built from.
 *
 * A mount that replaces its rider's Normal Attack supplies the whole spec, and
 * its sources name `unit: "mount"` — which stage 1 resolves through
 * `ctx.units`, populated beside this by `namedUnits`. One function for the
 * resolution (`baseSpecFor`) and the targeting preview (`previewContext`),
 * because the preview built its own and showed the rider's BA(STR) 125 where the
 * card dealt the mount's 150 (#167).
 *
 * @param {object} unit a BOARD unit -- a bare `unitSnapshot` carries no `platformId`
 * @param {object} board
 * @param {number|null} range panels between attacker and defender
 * @returns {{sources: object[]}}
 */
function normalAttackBase(unit, board, range) {
  const { platform, attacksAsPlatform } = actionSourceFor(unit, board);
  return {
    sources: normalAttackAt(unit, range, {
      platform: attacksAsPlatform ? platform : null,
    }).sources,
  };
}

/**
 * Build the roll-option set the predicates evaluate against.
 * @param {object} attacker
 * @param {object} defender
 * @param {object} state
 * @returns {Set<string>}
 */
function rollOptions(attacker, defender, state, extra = {}) {
  // Built in the rules layer, where it can be tested without Foundry. It used
  // to be built here, which is why two whole clause families -- `skill:` and
  // `region:` -- went years without ever being emitted.
  return rollOptionsFor({
    attacker, defender, attack: { ...attackFacts(attacker, defender, state), ...extra },
  });
}

/**
 * The Attack Description: everything a Clause may ask about one attack against
 * one defender (CONTEXT.md).
 *
 * ONE builder for the resolution, the targeting preview and the counterfactual.
 * Each used to assemble its own: the element was decided four ways, the preview
 * missed an element the attacker's state granted, the counterfactual never
 * asked for one, and every fix landed in one assembler and drifted in the
 * others (#195; the `two-readers-one-rule` pattern).
 *
 * `state.attack` is the stored declaration (`buildAttackSpec`), fixed when the
 * attack was declared. This derives the rest for this defender, on this board.
 *
 * @param {object} args
 * @param {object} args.state the Combat Process state, or `{ attack }` for a preview
 * @param {object} args.attacker the attacker as the board sees it
 * @param {object|null} args.defender the defender as the board sees it
 * @param {object|null} args.board
 * @param {object|null} [args.ability] the ability Item, or `null` for a Normal Attack
 * @returns {{facts: object, options: Set<string>, block: object|null, identity: object, attack: object}}
 */
export function describeAttack({ state, attacker, defender, board, ability = null }) {
  const facts = attackFacts(attacker, defender, state, board);
  const options = rollOptionsFor({ attacker, defender, attack: facts });
  // The block THIS resolution is under: the aftermath's own for a splash, the
  // primary's (resolved for its behaviour) otherwise (#136).
  const block = damageBlockFor(ability, options, state.attack);
  // Rank, scale tags and whether it counts as an NP (#124).
  const identity = attackIdentityOf(ability, options);
  // The ability's own element, from the block it is under or the document. A
  // granted one (`withGrantedElement`) fills only an attack with none, and
  // brings its share only then.
  const own = block?.element ?? ability?.system?.element ?? null;
  return {
    facts, options, block, identity,
    attack: {
      // SPREAD, not rebuilt. `component`, `pierce` and `ignoresMagicResistance`
      // are all read by the pipeline.
      ...facts,
      abilityId: state.attack?.abilityId ?? facts.abilityId ?? null,
      // Named units whose modifier bags this attack combines with the
      // attacker's (`damage.modifierSources`).
      modifierSources: block?.modifierSources ?? [],
      ...identity,
      element: own ?? facts.element ?? null,
      elementFraction: block?.elementFraction
        ?? (state.attack?.isAftermath ? undefined : ability?.system?.damage?.elementFraction)
        ?? (facts.grantedElement && own ? undefined : facts.elementFraction)
        ?? undefined,
      // Dragon Wing Warriors' "50 Fixed STR damage", and Bašmu's summon branch
      // dealing nothing.
      isFixedDamage: Boolean(block?.fixed) || dealsNoDamage(ability),
      // Break ignores a Block the DU chose (stage 14); its +X% is a stage-3
      // multiplier on the same reaction (`breakMultipliers`, #353 reading 7).
      breakSucceeded: Boolean(block?.break) && state.reaction === "block",
    },
  };
}

/**
 * An element-less attack takes the element the attacker's state grants:
 * *"During the NP duration, Raikou's Attacks … Lightning damage (half)"* (#195).
 * In the facts, so `attack:element:*` options see it as the pipeline does. An
 * ability's own element, stated or in its damage block, keeps it.
 *
 * @param {object} attacker attacker snapshot
 * @param {object} facts
 * @returns {object}
 */
function withGrantedElement(attacker, facts, met = []) {
  if (facts.element) return facts;
  const doc = facts.abilityId ? globalThis.game?.actors?.get(attacker?.id)?.items?.get(facts.abilityId) : null;
  if (doc && (doc.system?.element ?? doc.system?.damage?.element)) return facts;
  const granted = grantedElementIn([...unconditional(attacker?.attackProperties ?? []), ...met]);
  if (!granted.element) return facts;
  return { ...facts, element: granted.element, elementFraction: facts.elementFraction ?? granted.fraction, grantedElement: true };
}

/**
 * Everything about THIS attack that a predicate may ask about.
 *
 * One builder, because there were four call sites and each spread a different
 * subset. Three of them rebuilt `attack` from scratch and dropped
 * `component`, `ignoresMagicResistance` and `pierce` on the way -- fields the
 * damage pipeline reads by name -- so Magic Resistance's own exemption clause
 * and every `Pierce` in the game were decided against a spec that never
 * carried them.
 *
 * @param {object} attacker attacker snapshot
 * @param {object} defender defender snapshot
 * @param {object} state the Combat Process state
 * @param {object|null} [board] the board the attack is on; the live one when omitted
 * @returns {object}
 */
export function attackFacts(attacker, defender, state, board = null) {
  // A Riding Attack strikes each Unit as it passes, so every hit of a ride is
  // at Range 1 (#197 Q3). Measured from where the ride ended, Holder Mode gave
  // a Unit struck two panels in her Range-3 band.
  const range = state.attack?.ride ? 1 : attackDistance(attacker, defender);
  // Every declaration stamps its kind (`buildAttackSpec`). One without a kind
  // is no attack, and inventing "normal" for it is how a Skill read as a
  // Normal Attack (#190, #199): refused loudly instead.
  const kind = state.attack?.kind;
  if (!kind) throw new Error("FGT | attackFacts was asked about an attack with no kind.");
  // HOW THE DEFENDER REACTED, so a predicate can ask. `state.reaction` is set
  // as the ladder resolves; before it does, it is null and nothing is emitted
  // -- which is correct, because a clause about the reaction is by definition
  // asking about a closed ladder.
  //
  // Nemo's Quickfire reads it twice: once for "+1 if the enemy Unit Evades",
  // and once for the cooldown refund "if the enemy Unit does not perform a
  // Counter".
  const base = {
    ...(state.attack ?? {}), kind, isAoE: Boolean(state.isAoE), range,
    reaction: state.reaction ?? null,
    // The defender's cone it came from: the declaration's stamp (#184), else
    // measured now, for a Process built elsewhere or a preview.
    cone: state.cone ?? (attacker && defender ? attackCone(defender, attacker) : null),
  };
  // The attacker's conditional grants, decided against THIS defender and Range
  // (`conditionalGrants`); the unconditional ones are on the spec already. A
  // Normal Attack's Base Attack is known only at this distance, so a grant
  // asked of it (Witchcraft's *"Attacks which use Base Attack (MAG)"*, #353)
  // is decided against the band struck with, never the component the
  // declaration stamped before it knew the distance (found live: her MAG swing
  // at Range 3 was asked as STR, and Magic Resistance negated it). A rider's
  // face keeps its own.
  const asked = kind === "normal" && attacker && !state.attack?.rider?.component
    ? { ...base, component: normalAttackAt(attacker, range).component }
    : base;
  const met = conditionalGrants(attacker, defender, asked);
  const has = (property) => met.some((p) => p.property === property && p.value !== false && p.value !== 0);
  const numbers = met.filter((p) => p.property === "invulnFactor" && typeof p.value === "number").map((p) => p.value);
  const facts = withGrantedElement(attacker, {
    ...base,
    pierce: Boolean(base.pierce) || has("pierce"),
    ignoresDefUp: Boolean(base.ignoresDefUp) || has("ignoresDefUp"),
    ignoresMagicResistance: Boolean(base.ignoresMagicResistance) || has("ignoresMagicResistance"),
    ...(numbers.length ? { invulnFactor: Math.max(base.invulnFactor ?? 0, ...numbers) } : {}),
  }, met);

  // HOW IT IS DELIVERED against this defender (#281): what it states, the
  // closest statement winning (ruling 11), else measured by its Range against
  // the War Rule. Decided here, the one Attack Description, so the options, the
  // card and Gravity Manipulation read one answer.
  const rulesOf = board?.rules ? board : { rules: { rangedMinimumRange: warRule("rangedMinimumRange") } };
  const reach = typeof base.reach === "number" ? base.reach : (attacker?.range ?? 1);
  const delivered = (stated) => deliveryOf({ stated, reach }, rulesOf);

  // A Normal Attack that changes shape with distance decides two of these
  // fields itself, and only here -- the declaration cannot, because the
  // distance is not known until there is a defender. EMIYA at Range 3 is a
  // combined STR/MAG shot that Magic Resistance does not see; at Range 2 the
  // same button is a plain STR attack.
  if (kind !== "normal") {
    // A Skill that counts as the Normal Attack and states nothing of its own is
    // delivered as the Normal Attack is, at this distance: her Mana Burst is
    // Melee (ruling 14).
    const stated = isDelivery(base.delivery) ? base.delivery
      : base.asNormalAttack ? normalAttackAt(attacker, range).delivery : null;
    return { ...facts, delivery: delivered(stated) };
  }
  const source = actionSourceFor(attacker, board ?? currentBoard());
  const normal = normalAttackAt(attacker, range, {
    platform: source.attacksAsPlatform ? source.platform : null,
  });
  // A Riding Attack and a Counter are Normal Attacks: the band at the distance
  // struck, every hit of a ride at 1 (ruling 14).
  const delivery = delivered(isDelivery(base.delivery) ? base.delivery : normal.delivery);
  // A rider's face decides them over the band: Four Elements' Fire, Water or
  // Lightning, and face 5's STR then MAG (#328 ruling 16).
  const rider = state.attack?.rider ?? null;
  if (rider?.component || rider?.element) {
    return {
      ...facts,
      component: rider.component ?? normal.component,
      element: rider.element ?? normal.element ?? facts.element ?? null,
      elementFraction: rider.element ? undefined : (normal.element ? normal.elementFraction : facts.elementFraction),
      ignoresMagicResistance: facts.ignoresMagicResistance || (!rider.component && normal.ignoresMagicResistance),
      attackRank: normal.attackRank ?? null,
      conditionalMultipliers: normal.conditionalMultipliers ?? [],
      delivery,
    };
  }
  return {
    ...facts,
    component: normal.component,
    // The damage TYPE, from the same spec as the component. A Normal Attack has
    // no ability document, so this is the only place its element can come from
    // -- `facts.element` is what the two spec-building sites above fall through
    // to. Mesektet is *"All Normal Attacks ... Light damage"*, and without this
    // the pipeline's element stage returned at once and the type was lost.
    element: normal.element ?? facts.element ?? null,
    elementFraction: normal.element ? normal.elementFraction : facts.elementFraction,
    ignoresMagicResistance: facts.ignoresMagicResistance || normal.ignoresMagicResistance,
    // Stage 11's Rank for a Normal Attack that is not the attacker's own (#187).
    attackRank: normal.attackRank ?? null,
    // Stage 3's multipliers of a Normal Attack, which has no damage block to
    // carry them: Mesektet's ×2 against Dark (#189 readings 3, 18).
    conditionalMultipliers: normal.conditionalMultipliers ?? [],
    // Janaka's share cuts the Magic Resistance it meets (#348 ruling 3).
    ...(typeof normal.magicResistanceFactor === "number" ? { magicResistanceFactor: normal.magicResistanceFactor } : {}),
    delivery,
  };
}

/**
 * How one Process's Attack is delivered, Ranged, Melee or Special (#281), as the
 * Attack Description decides it: the card's line (`apps/chat/cards.mjs`).
 *
 * @param {object} state the Combat Process
 * @param {object} [board]
 * @returns {string|null} `null` when either Unit is gone from the board
 */
export function processDelivery(state, board = currentBoard()) {
  if (!state?.attack?.kind || !state.attackerId || !state.defenderId) return null;
  const attackerDoc = unitActor(state.attackerId);
  const defenderDoc = unitActor(state.defenderId);
  if (!attackerDoc || !defenderDoc) return null;
  return attackFacts(unitOf(attackerDoc, board), unitOf(defenderDoc, board), state, board).delivery ?? null;
}

/**
 * The damage context the targeting preview runs, without any rolls.
 *
 * Lives beside `attackFacts` and `counterfactualDamage` because it is the third
 * thing that builds an attack for the pipeline, and the preview is a promise
 * about what the resolution will do (#124).
 *
 * A bare Normal Attack by a rider whose mount replaces it is built the way the
 * resolution builds it (#167): the base through `normalAttackBase`, and the
 * named `mount` unit through `namedUnits`. The preview showed her own BA(STR)
 * 125 where the card dealt the mount's 150.
 *
 * @param {object} args
 * @param {object} args.caster the caster's unit snapshot. Read off the BOARD by
 *   id when the board has it: only the board stamps `platformId`, and a rider's
 *   platform is the whole question here.
 * @param {object} args.defender the defender's board snapshot
 * @param {object|null} args.ability the ability Item, or `null` for a Normal Attack
 * @param {object} args.board
 * @param {boolean} args.isNP
 * @returns {object}
 */
/**
 * Each Combat Process a declaration opens, in order: its defender and spec.
 *
 * Instance-major within each target, as Dohatsu Tenshou's five cards read down
 * the log. An instance that names `pick: randomEnemy` strikes one defender
 * drawn at random from the declaration's (Dainisshō, #353 reading 31), so its
 * rows run in the sheet's order across targets: hits 1 to 8 one card each, hit
 * 9 one per enemy. Such a row names every defender it may strike
 * (`pickFrom`), the first standing in for the draw: the die is rolled as the
 * hit strikes, among those still standing (`drawHit`), never here. Drawn here,
 * a Master the fourth hit felled was drawn by two later hits (found live).
 *
 * @param {Array<{t: {unitId: string}, specs: object[]}>} perTarget
 * @returns {Promise<Array<{unitId: string, spec: object}>>}
 */
export async function processRows(perTarget) {
  const tag = (s, i, n, extra = {}) => ({ ...s, instanceBlock: s, instanceIndex: i, instanceCount: n, ...extra });
  const picking = perTarget.some(({ specs }) => specs.some((s) => s.pick));
  if (!picking) {
    return perTarget.flatMap(({ t, specs }) => specs.map((s, i) => ({ unitId: t.unitId, spec: tag(s, i, specs.length) })));
  }
  const count = Math.max(...perTarget.map(({ specs }) => specs.length));
  const rows = [];
  for (let i = 0; i < count; i++) {
    const holders = perTarget.filter(({ specs }) => specs[i]);
    const pick = holders[0]?.specs[i]?.pick ?? null;
    if (!pick) {
      for (const { t, specs } of holders) rows.push({ unitId: t.unitId, spec: tag(specs[i], i, count) });
      continue;
    }
    if (pick !== "randomEnemy") throw new Error(`FGT | Unknown instance pick "${pick}".`);
    if (holders.length === 0) continue;
    const pickFrom = holders.map(({ t, specs }) => ({ unitId: t.unitId, spec: tag(specs[i], i, count) }));
    rows.push({ unitId: pickFrom[0].unitId, spec: { ...pickFrom[0].spec, pickFrom } });
  }
  return rows;
}

/**
 * Draw a hit's defender as it strikes (#353 reading 31): one die, `1dN` over
 * the defenders it may strike that are still standing, on its card
 * (`picked`). A hit with no draw keeps its defender while that one stands.
 *
 * @param {object} state the Process as declared, its `attack.pickFrom` the candidates
 * @param {(unitId: string) => boolean} standing
 * @returns {Promise<object|null>} the Process bound to its defender, or `null`: nobody left, the hit does nothing
 */
export async function drawHit(state, standing) {
  const from = state.attack?.pickFrom ?? null;
  if (!from) return standing(state.defenderId) ? state : null;
  const left = from.filter((c) => standing(c.unitId));
  if (left.length === 0) return null;
  const roll = (await new Roll(`1d${left.length}`).evaluate()).total;
  const chosen = left[Math.min(left.length, Math.max(1, roll)) - 1];
  const { pickFrom: _candidates, ...declared } = state.attack;
  return {
    ...state,
    defenderId: chosen.unitId,
    attack: { ...declared, ...chosen.spec, picked: { roll, of: left.length } },
  };
}

/**
 * A declaration's Processes, cut where the sheet strikes in order: each drawn
 * hit alone, and the hits between them together (Dainisshō's hit 9, one per
 * enemy). One batch when nothing is drawn.
 *
 * @param {object[]} states
 * @returns {object[][]}
 */
export function strikeBatches(states) {
  if (!states.some((s) => s.attack?.pickFrom)) return [states];
  const batches = [];
  for (const s of states) {
    const last = batches[batches.length - 1];
    if (s.attack?.pickFrom || !last || last[0].attack?.pickFrom) batches.push([s]);
    else last.push(s);
  }
  return batches;
}

/**
 * The damage instances an ability deals one defender, in the sheet's order.
 *
 * The block is chosen with that defender in the options (a `damage.branches`
 * predicate may ask about it, #206) and expanded into its instances; each
 * Process's attack is the declaration with one of these spread over it
 * (`declareProcesses`). The preview asks the same, so the two cannot describe
 * different attacks (#230: Strike Air's `bypassModifiers` lives here).
 *
 * @param {object|null} ability
 * @param {object} attacker the attacker's board unit
 * @param {object|null} defender
 * @param {object} declared the declaration (`buildAttackSpec`)
 * @param {{fallback?: object|null, repeat?: number|null}} [opts] the block with no defender, and a rolled repeat
 * @returns {object[]}
 */
export function instancesAgainst(ability, attacker, defender, declared, { fallback = null, repeat = null } = {}) {
  const block = defender
    ? (resolvedDamage(ability, rollOptionsFor({ attacker, defender, attack: declared })) ?? {})
    : (fallback ?? resolvedDamage(ability, null) ?? {});
  return expandInstances(repeat === null ? block : { ...block, repeat });
}

/**
 * What an open Process may deal its defender, every die at each end: the
 * targeting preview's range, for the side that decides (asked live 2026-10-25:
 * the DU should see it before spending Eye of the Mind or a Command Spell).
 *
 * The same `previewContext` the attacker aimed with, over every defender of
 * this declaration, so a criteria count is the declaration's. `null` for an
 * ability that deals no damage, and once the damage is dealt.
 *
 * @param {object} state the Process
 * @param {object} board
 * @returns {{min: number, max: number, certain: boolean}|null}
 */
export function processDamagePreview(state, board) {
  if (!state?.defenderId || process.isComplete(state)) return null;
  const attackerDoc = unitActor(state.attackerId);
  const caster = (board?.units ?? []).find((u) => u.id === state.attackerId);
  const defender = (board?.units ?? []).find((u) => u.id === state.defenderId);
  if (!attackerDoc || !caster || !defender) return null;
  const ability = declaredAbility(state, attackerDoc);
  if (dealsNoDamage(ability)) return null;
  const ids = new Set([state.defenderId, ...siblingMessages(state)
    .map((m) => process.deserialize(m.getFlag("fgt", "process")).defenderId)]);
  const isNP = state.attack?.kind === "np";
  return damageRange(
    previewContext({
      caster, defender, ability, board, isNP,
      targets: [...ids].map((id) => board.units.find((u) => u.id === id)).filter(Boolean),
    }),
    { negation: negationBounds(defender, isNP) },
  );
}

export function previewContext({ caster: given, defender, ability, board, isNP, targets = null }) {
  const caster = atHomeAgainst((board?.units ?? []).find((u) => u.id === given?.id) ?? given, defender, board);
  // The preview declares the attack the way a press does (`buildAttackSpec`)
  // and describes it through the Attack Description the resolution reads
  // (`describeAttack`). It used to assemble both itself: no Rank (#124), no
  // block, Aim and Pierce without the attacker's buffs, a Skill counted as a
  // Normal Attack, and an element chain of its own that missed a granted one.
  const casterDoc = globalThis.game?.actors?.get?.(caster?.id) ?? caster;
  const declared = buildAttackSpec({
    attacker: casterDoc, ability, abilityId: ability?.id ?? null,
    options: rollOptionsFor({ attacker: caster, defender }), board,
  });
  // ...and carries the damage block's first instance, as each Process's attack
  // does (`declareProcesses`, `...s, instanceBlock: s`): how the modifiers
  // treat it lives there. Strike Air's `bypassModifiers` was missing, and its
  // tooltip promised 375 under Knight of Utopia for a card that dealt 300
  // (#230, found live).
  const instance = instancesAgainst(ability, caster, defender, declared)[0] ?? {};
  const state = {
    attack: {
      ...declared, ...instance, instanceBlock: instance, kind: isNP ? "np" : declared.kind,
      // The Units the resolution would divide among (Strike Air, #336): every
      // DU the preview is drawing, as the declaration counts them.
      targetCount: (targets ?? (defender ? [defender] : [])).filter((u) => u?.id !== caster?.id).length,
    },
  };
  const { facts, options, block, identity, attack } = describeAttack({ state, attacker: caster, defender, board, ability });
  const base = declaredBase(ability, options) ?? normalAttackBase(caster, board, facts.range);
  // Whether it can Crit, by the reader the coin itself is flipped against.
  const { automatic, blocked } = critChance(caster, defender, {
    options: new Set([...options, ...usesBaseOptions(base)]),
    isNP: isNPAttack({ ...facts, ...identity }),
    alsoFrom: modifierSourceUnits(attack, namedUnits(caster, board), caster).map((s) => s.unit),
  });

  return {
    attacker: caster, defender, board,
    attack,
    // `declaredBase` is the part of `baseSpecFor` that needs no document: an
    // ability that declares a `damage.component` and no `base` is built from that
    // component. Without it every such Noble Phantasm was previewed from the
    // caster's Normal Attack -- Brahmastra as BA(STR), a physical number the card
    // never deals.
    base,
    // The named units the base may refer to -- `mount`, for a rider whose
    // platform replaces her Normal Attack. Without it stage 1 read `unit:
    // "mount"` as the attacker and the range was her 125 again (#167).
    units: namedUnits(caster, board),
    // A source that names a COMPENDIUM document's Base Attack (Golden Wild
    // Hunt's `platform-golden-hind`), as the resolution supplies it. Without it
    // stage 1 added nothing and the broadside previewed at 117 and dealt 1341
    // (#187).
    contentBaseAttack: contentBaseAttacks(),
    // The criteria the declaration would meet (#283), over every DU the preview
    // is drawing -- the set the resolution counts -- and the one shown when it
    // is handed no set. Counted per row before, so two DUs previewed the x5 each
    // would earn alone and resolved at x3.5 (found live).
    multiplier: multiplierOf(block, { use: { criteriaMet: criteriaMet(ability?.system?.criteria,
      { targets: targets ?? (defender ? [defender] : []), self: caster, board }).met }, chaldea: onChaldeaFaction(caster) }),
    flatBonus: block?.flatBonus ?? 0,
    conditionalMultipliers: [...(block?.conditionalMultipliers ?? facts.conditionalMultipliers ?? []), ...breakMultipliers(block)],
    crit: { isCrit: false, chanceUsed: 0, automatic, blocked },
    reaction: { kind: "none" },
    luckChecks: {},
    options,
  };
}

/**
 * What an ability IS, as an attack: the facts about it that are the ability's
 * own and not the caster's or the target's.
 *
 * One builder for the three places that put an ability into the damage pipeline
 * -- the resolution (`damageContext`), the counterfactual and the targeting
 * preview -- because three hand-built copies of this object drifted: the
 * preview built none of it, and stage 11 compared Magic Resistance against the
 * caster's MAG instead of the Noble Phantasm's own Rank (#124).
 *
 * `rank` is a `Rank` here, for a pure pipeline stage to compare. The
 * declaration (`buildAttackSpec`) stamps the raw string instead, because that
 * object is stored with the Combat Process.
 *
 * @param {object|null} ability the ability Item, or `null` for a Normal Attack
 * @param {Set<string>|null} [options] resolves a `damage.branches` element
 * @returns {{rank: Rank|null, npTags: string[], categorizedAsNP: boolean, element: string|null, elementFraction: number|undefined}}
 */
export function attackIdentityOf(ability, options = null) {
  const damage = resolvedDamage(ability, options);
  return {
    rank: Rank.parseOrNull(ability?.system?.rank),
    npTags: [...(ability?.system?.npTags ?? [])],
    categorizedAsNP: Boolean(ability?.system?.categorizedAsNP),
    // The branch-resolved element first, then the ability's own. Rebuilding it
    // from `ability.system` alone would drop a `damage.branches` element: Karna's
    // Brahmastra Kundala is Fire and his Brahmastra is not.
    element: damage?.element ?? ability?.system?.element ?? null,
    // The fraction travels with the element or the attack silently becomes
    // whole-element.
    elementFraction: damage?.elementFraction ?? ability?.system?.damage?.elementFraction ?? undefined,
  };
}

/**
 * How many panels apart the two units are, nearest panel to nearest panel, or
 * `null` when either has no panel.
 *
 * Chebyshev, which is what "at a Range of 3 or higher" counts: the attack-range
 * shape clips the outer ring's corners at R >= 3 (Ch. 05), but that is about
 * which panels are *reachable*, not about how far away the one you hit is.
 *
 * @param {object} attacker
 * @param {object} defender
 * @returns {number|null}
 */
function attackDistance(attacker, defender) {
  // Footprint to footprint, as `engine/landing.mjs` measures it: a 2x2 Summer
  // Habetrot's anchor is one corner, and the Unit beside her other half was
  // read at Range 2, so her Normal Attack's band struck it with BA(MAG) (#359
  // ruling 30, found live).
  const from = occupiedPanels(attacker);
  const to = occupiedPanels(defender);
  if (from.length === 0 || to.length === 0) return null;
  return chebyshevBetween(from, to);
}

/**
 * @param {object} ability
 * @returns {string}
 */
/**
 * Which Base Attack an attack draws on.
 *
 * The ability may state it — Medea's Rule Breaker is a Caster's Noble Phantasm
 * that uses Base Attack (STR), and Scáthach's two Noble Phantasms use one each
 * — otherwise the Unit's own normal attack decides.
 *
 * @param {object} attacker the actor document
 * @param {object|null} ability
 * @returns {"str"|"mag"}
 */
function componentOf(attacker, ability, options = null, block = undefined, unit = null) {
  const dmg = block === undefined ? resolvedDamage(ability, options) : block;
  const declared = dmg?.component ?? damageBaseOf(dmg)?.sources?.[0]?.component;
  // The Unit as the board projects it first: an Item may change it (the Vorpal
  // Blade's BA(STR), #247 D4), and the document cannot know.
  return declared ?? unit?.normalAttack?.component ?? attacker?.system?.normalAttack?.component ?? "str";
}

/**
 * The ability's `damage:` block, resolved for whichever behaviour is
 * actually firing.
 *
 * Summoning: Bašmu's `damage:` differs by branch the same way its
 * `cooldown:` and `targeting:` do (`cooldown.branches` in
 * `engine/cooldown.mjs`, `targeting.branches` in
 * `rules/ability-use.mjs#targetSpecFor`) -- its summon branch has a real
 * Combat Process (she resolves as her own defender, same as any self-cast
 * Spell) but deals no damage at all, and the Combat Process ladder always
 * runs the damage stage regardless of which phase is conceptually active.
 * `{fixed: true, base: {fixedValue: 0}}` is the existing "deals no damage"
 * vocabulary, selected per branch rather than invented per ability.
 *
 * Recomputed at every call site rather than resolved once and threaded
 * through, because the Combat Process is stateful across chat-message
 * advances (`advanceAttack` re-fetches the ability fresh each time) --
 * exactly how `ctx.attack.isFixedDamage` already works, extended to the rest
 * of the `damage:` block.
 *
 * @param {object|null} ability
 * @param {Set<string>|null} options the caster's own roll options
 * @returns {object|null}
 */
function resolvedDamage(ability, options) {
  const dmg = ability?.system?.damage ?? null;
  if (!dmg?.branches?.length || !options) return dmg;
  const match = dmg.branches.find((b) => testPredicate(b.predicate, { options }));
  return match ?? dmg;
}

/**
 * Which damage block a resolution is under.
 *
 * An AFTERMATH is a whole second resolution with its own block -- Xiuhcoatl's
 * splash is BA(MAG) alone, 1x, whole Fire, affected by Magic Resistance, where
 * the hit on the DU is the combined 250, 4x, Fire (half), exempt. It used to be
 * the primary's attack spec with a few keys painted over it, and
 * `applyDamage` re-read everything else from the primary's block, so the splash
 * inherited the element fraction, the Magic Resistance flag, the area and the
 * Total Damage modifiers it never declared (#136). One answer to "which block",
 * asked by every reader, so there is no overlay left to forget a key.
 *
 * @param {object|null} ability an ability Item
 * @param {Set<string>|null} options the caster's own roll options
 * @param {{isAftermath?: boolean}|null} [attack] the attack spec, or anything carrying `isAftermath`
 * @returns {object|null}
 */
export function damageBlockFor(ability, options, attack = null) {
  if (attack?.isAftermath) return ability?.system?.aftermath?.damage ?? null;
  // One instance of a multi-instance declaration resolves under its own block.
  return attack?.instanceBlock ?? resolvedDamage(ability, options);
}


// `budgetActionFor` -- which maps an ability kind onto the action the budget
// and the prevention table know, and whose distinction that matters is
// `damageSpell` → `spell` (Seal spares Spells, Silence hits only them) -- now
// lives in `rules/budget.mjs`, beside the vocabulary it translates into. It was
// here, and `engine/skill-use.mjs` needed the same translation, did not know
// about it, and passed a raw kind instead (Ch. 46 §46.4-AY).

/** Re-exported so a macro can roll a raw chance without importing the rules layer. */
export { chance };

/**
 * A copied ability's source, by content id.
 *
 * Searched across every actor on the board rather than in the packs: a copy
 * points at the *instance* on the field, and the field is where a rank shift or
 * a suppression applied to that instance is visible.
 *
 * @param {string} contentId
 * @returns {object|null}
 */
function resolveAbilitySource(contentId) {
  for (const actor of game.actors ?? []) {
    const found = actor.items?.find(
      (i) => i.system?.contentId === contentId || i.id === contentId,
    );
    if (found) return found;
  }
  return null;
}

/**
 * Strip effects a Noble Phantasm removes.
 *
 * By **polarity** when a selector says so, because "removes all buffs" has to
 * cover buffs authored after the ability was written. Unremovable effects stay:
 * Appendix A marks a few that no cleanse reaches, and a blanket removal must
 * not be the exception that does.
 *
 * @param {object} phase
 * @param {object} doc the defender
 * @returns {Promise<{intents: object[], rows: object[]}>} the removals, and a
 *   card line for each effect removed or held
 */
async function removalIntents(phase, doc, bearer, by = null) {
  const named = (phase.effects ?? [phase.effect]).filter(Boolean).map((e) => e.id ?? e);
  const selector = phase.selector ?? null;

  const ids = named.length > 0
    ? named
    : doc.effects
      .filter((e) => selectorMatches(selector, e, EffectRegistry.get(e.system?.defId), { by }))
      .map((e) => e.system.defId);

  // Buff removal has a resistance on the receiving end (`rules/removal.mjs`),
  // and this path is where an ATTACK dispels -- Medea's Rule Breaker *"removes
  // all buffs from the DU"*, straight into whatever `Buff Removal ResUp` the
  // defender is carrying. Rolled here, per definition id, because the rules
  // layer is pure.
  const candidates = removalCandidatesOf(doc.effects, ids, { defOf: (id) => EffectRegistry.get(id), by });
  const ignoresProtection = Boolean(phase.ignoresRemovalProtection);

  /** @type {Record<string, number>} */
  const rolls = {};
  for (const defId of pendingRemovalRolls({ candidates, bearer, ignoresProtection })) {
    rolls[defId] = (await new Roll("1d100").evaluate()).total;
  }

  const plan = removalPlan({ candidates, bearer, rolls, ignoresProtection });
  const nameOf = (id) => EffectRegistry.get(id)?.name ?? id;
  return {
    // Each removable instance by its document: by definition the write took an
    // Unremovable twin too (R-0032).
    intents: removalTargets(candidates, plan.removed).map((id) => I.removeEffect(doc.id, id, "ruleBreaker")),
    rows: [
      ...[...new Set(plan.removed)].map((id) => ({ unitId: doc.id, summary: {
        id, name: nameOf(id), outcome: "removed", reason: null, chance: null,
      } })),
      // One line per effect, as the removal rolls one die per effect: two Atk
      // Ups held by one die are one line.
      ...plan.resisted.filter((r, i, all) => all.findIndex((x) => x.defId === r.defId) === i).map((r) => ({ unitId: doc.id, summary: {
        id: r.defId, name: nameOf(r.defId), outcome: "resisted",
        reason: `rolled ${r.roll} vs ${r.chance}%`, chance: `rolled ${r.roll} vs ${r.chance}%`,
      } })),
    ],
  };
}

/**
 * Cut a Servant's Contract and take its Master's Command Spells.
 *
 * Medea's Rule Breaker, and the only ability in the reference set that rewrites
 * the relationship graph as an attack rider. Two conditions from the sheet, and
 * both matter:
 *
 *   - **the DU must be a Servant.** A Master or a summon has no Contract to cut.
 *   - **it must have FAILED to Evade.** A successful Evade keeps the Contract,
 *     which is why this cannot be an unconditional phase after damage -- it has
 *     to read the ladder's outcome, and `state.evaded` is where that lives.
 *
 * The Contract and the spells move in ONE batch, for Ch. 32's reason: no
 * intermediate state where the Servant is Free and unclaimed may be observable.
 *
 * @param {object} phase
 * @param {object} state the Combat Process
 * @param {object} defenderDoc
 * @returns {Promise<object[]>}
 */
async function cutContract(phase, state, defenderDoc) {
  const requires = phase.requires ?? {};

  if (requires.targetKind && defenderDoc.type !== requires.targetKind) {
    return [{ summary: { id: "cutContract", name: "Rule Breaker", outcome: "blocked", reason: "notAServant" } }];
  }
  if (requires.evadeFailed && state.evaded) {
    // The Evade succeeded, so the Contract survives. Recorded rather than
    // silent: "why did Rule Breaker not steal it" is the first question asked.
    return [{ summary: { id: "cutContract", name: "Rule Breaker", outcome: "blocked", reason: "evaded" } }];
  }

  const oldMaster = defenderDoc.system?.masterId ? unitActor(defenderDoc.system.masterId) : null;
  const caster = unitActor(state.attackerId);
  // MEDEA receives the Contract, not her Master: *"the Servant's Contract,
  // along with three Command Spells, will be given to Medea"* (#193 reading
  // 18). This gave both to her Master, so the stolen Servant's ZON, its Noble
  // Phantasm's Health and its Command Spells all hung on somebody else.
  const newMaster = caster ?? null;

  if (!newMaster) {
    // No caster on record to receive the Contract. The Servant is still cut
    // loose -- the NP destroyed the talisman either way.
    await applyBatch([I.markContract(defenderDoc.id, "free", null)], "np:cutContract");
    return [{ summary: { id: "cutContract", name: "Rule Breaker", outcome: "applied", reason: "freedOnly" } }];
  }

  const stripped = phase.stripMasterCommandSpells && oldMaster
    ? oldMaster.system?.commandSpells ?? 0
    : 0;

  await applyBatch([
    I.markContract(defenderDoc.id, "contracted", newMaster.id),
    // "removes the Master's Command Spells" -- all of them, not the three that
    // move. The three Medea receives are granted separately and are namespaced
    // to the Servant she just took (Ch. 32).
    ...(stripped > 0 ? [I.spendCS(oldMaster.id, stripped, "ruleBreaker", defenderDoc.id)] : []),
    I.grantCommandSpells(newMaster.id, defenderDoc.id, phase.grantToCaster?.commandSpells ?? 0),
    I.log({
      kind: "contract", event: "ruleBreaker",
      servantId: defenderDoc.id, fromMasterId: oldMaster?.id ?? null,
      toMasterId: newMaster.id, spellsStripped: stripped,
    }),
  ], "np:cutContract");

  return [{ summary: { id: "cutContract", name: "Rule Breaker", outcome: "applied", reason: null } }];
}

/**
 * The attacker's snapshot with any window ability's rules folded in.
 *
 * *"STR Damage dealt by **that Attack** is increased by 100%"* — by that
 * attack, so the contribution belongs to this one damage computation and to
 * nothing else. An effect applied to Asterios would be the wrong shape twice
 * over: it would survive into his next attack, and it would be strippable by
 * buff removal, which the sheet does not say.
 *
 * The ability is collected with `active: true` because that is what using it
 * means. Monstrous Strength shipped as `activeRules` on an ability with no
 * `isMode`, and `collectContributions` reads `activeRules` only while
 * `ability.active` is true — a flag nothing could ever set on it. The rules were
 * authored, compiled, loaded, and unreachable.
 *
 * Folded in **before** the option set and the crit plan are built, so a window
 * ability that changes the crit chance is counted by the coin it is supposed to
 * change rather than after it.
 *
 * @param {object} attacker the board snapshot
 * @param {object} attackerDoc
 * @param {object} state
 * @returns {object}
 */
function windowAugmented(attacker, attackerDoc, state) {
  const ids = state.windowAbilities ?? [];
  if (ids.length === 0) return attacker;

  const abilities = ids
    .map((id) => attackerDoc.items.get(id))
    .filter(Boolean)
    // The record the Unit's own collection uses (`rules/snapshot.mjs#abilityRecordOf`),
    // so the two cannot drift: this copy dropped `contentId` once (#126).
    .map((item) => abilityRecordOf(item, { active: true, passiveRules: [] }));
  if (abilities.length === 0) return attacker;

  const extra = collectContributions(abilities, {
    options: rollOptionsFor({ attacker, defender: null }),
    refs: { self: attackerDoc },
  });

  return {
    ...attacker,
    modifiers: [...(attacker.modifiers ?? []), ...extra.modifiers],
    checkModifiers: [...(attacker.checkModifiers ?? []), ...extra.checkModifiers],
  };
}

/**
 * Offer the **attacker** its own abilities at a timing window inside its attack.
 *
 * The mirror of the reaction rung, and it did not exist. Every window in
 * `rules/reactions.mjs` describes a moment inside somebody else's Combat
 * Process; an ability whose text places it inside *your own* — Asterios's
 * *Monstrous Strength*, Karna's *Uncrowned Arms Mastership* — had no moment at
 * which it could be reached, so both shipped inert.
 *
 * Asked **inline** rather than through the Combat Process's own prompt table,
 * and the distinction is deliberate. `PROMPTS` exists because the reaction
 * ladder is answered by the *other* client and has to survive being serialized
 * into a chat flag between rungs (Ch. 23). This question is answered by the
 * player who is already driving this resolution, so a round trip through a card
 * would add a rung and a re-entry to ask somebody something they are looking at.
 * `FGTSocket.ask` still routes it to the ability's actual owner, because the
 * arbiter running this is the GM and the choice is not theirs.
 *
 * Declining is a real answer: these cost a cooldown, and a player may rationally
 * keep it. Nothing is spent unless something is picked.
 *
 * @param {object} state the Combat Process state
 * @param {object|null} [board] the board the attack is on; the live one when omitted
 * @param {string} window
 * @param {object} message the process's chat message
 * @returns {Promise<object>} the state, with `windowAbilities` recorded
 */
async function offerAttackerWindow(state, window, message) {
  // Asked once per Process. Re-entry after a Command Spell interrupt would
  // otherwise offer the same cooldown twice for one attack.
  if (state.windowAbilities !== undefined) return state;

  // ...and the group's Processes reach here TOGETHER. Airavata's three
  // Processes each opened their own "Start of the Damage Step" before any had
  // recorded an answer, so Monstrous Strength, taken in one, was refused by the
  // other two and reached one target of the three (#198 reading 11). The first
  // asks; its siblings wait for that answer.
  const key = state.groupId ? `${state.groupId}|${state.attackerId}|${window}` : null;
  if (key && openWindowPicks.has(key)) {
    const carried = await openWindowPicks.get(key);
    return { ...state, windowAbilities: carried };
  }
  if (!key) return askAttackerWindow(state, window, message);
  const asking = askAttackerWindow(state, window, message).then((s) => s.windowAbilities ?? []);
  openWindowPicks.set(key, asking);
  try {
    return { ...state, windowAbilities: await asking };
  } finally {
    // Kept until every sibling has read it, then cleared: the recorded pick on
    // the message answers any Process that arrives later.
    setTimeout(() => openWindowPicks.delete(key), 60_000);
  }
}

/**
 * The start of an allied Unit's Damage Step: whoever may take it out of this Attack
 * (#385 readings 34, 35). Offered per Process, so an Evade opens nothing. Asked
 * again when it is billed: two Processes of one area reach here together, and its
 * clock answers the second.
 *
 * @param {object} state
 * @returns {Promise<object|null>} the card's row, when one was taken
 */
async function offerAllyCapture(state) {
  if (!state.defenderId || state.attack?.nonDamaging || state.attack?.plainDamage) return null;
  const board = boardSnapshot();
  const defenderDoc = unitActor(state.defenderId);
  const defender = unitFrom(board, defenderDoc);
  if (!defender || defenderDoc?.system?.heldIn) return null;
  for (const owner of board.units ?? []) {
    if (owner.id === defender.id || owner.id === state.attackerId || owner.defeated) continue;
    if (relationOf(owner, defender, board) !== "ally") continue;
    const doc = unitActor(owner.id);
    if (!doc) continue;
    const offers = offerable(doc, abilitiesAtWindow(windowSubject(owner, doc.items), ALLY_DAMAGE_STEP_WINDOW),
      (item) => windowGateContext(item, board))
      .filter((item) => unitDistance(owner, defender) <= Number(item.system?.timing?.radius ?? 0));
    if (offers.length === 0) continue;
    const picked = await askOwner(doc, {
      kind: "choose",
      title: game.i18n.localize(`FGT.Window.${ALLY_DAMAGE_STEP_WINDOW}`),
      hint: game.i18n.format("FGT.BugSpace.RescueHint", { name: shownName(defenderDoc, board), attacker: shownName(unitActor(state.attackerId), board) }),
      min: 0,
      count: 1,
      options: offers.map((a) => ({
        id: a.id,
        // fgt-name-ok: the holder's own prompt
        name: a.name,
        detail: a.system?.description ?? "",
      })),
    });
    const item = doc.items.get((picked ?? [])[0]);
    if (!item) continue;
    const after = boardSnapshot();
    const gate = pressGate(doc, item, windowGateContext(item, after));
    if (!gate.ok) {
      await tellReactionRefused(doc, item, gate.reason, gate.usage?.detail);
      continue;
    }
    const self = unitOf(doc, after);
    const plan = cooldownFor(item, doc.id, { unit: self });
    await applyBatch([
      ...plan.cooldowns.map((c) => I.cooldown(c.actorId, c.abilityId, c.ticks, "set")),
      I.recordUse(doc.id, item.id, item.system?.contentId ?? null),
      I.log({ kind: "ability", event: "windowUsed", window: ALLY_DAMAGE_STEP_WINDOW, unitId: doc.id, abilityId: item.id, name: item.name }), // fgt-name-ok: the GM's log
    ], `window:${ALLY_DAMAGE_STEP_WINDOW}`);
    const { captureUnit } = await import("./bug-space.mjs");
    await captureUnit(doc, defenderDoc);
    return { unitId: doc.id, summary: {
      id: "bugSpaceRescue",
      name: game.i18n.format("FGT.BugSpace.Rescued", { name: shownName(defenderDoc, after), holder: shownName(doc, after) }),
      outcome: "applied",
      reason: null,
    } };
  }
  return null;
}

/** Window answers still being asked, by group, attacker and window. */
const openWindowPicks = new Map();

/**
 * @param {object} state
 * @param {string} window
 * @param {object} message
 * @returns {Promise<object>}
 */
async function askAttackerWindow(state, window, message) {

  // ...and once per ATTACK. A fan-out is one Combat Phase and many Processes,
  // so a Riding Attack through three Units reached this three times, and
  // Monstrous Strength, billed on the first, was gone for the other two: one
  // hit of the ride got +80%. *"STR Damage dealt by THAT ATTACK is increased"*,
  // and a ride is one Attack (#188 reading 13). The first Process to get here
  // asks and records the answer, a refusal included, on its message; its
  // siblings take the same answer without asking or paying again.
  const decided = groupWindowPick(state, window);
  if (decided) return { ...state, windowAbilities: decided };

  const actor = unitActor(state.attackerId);
  if (!actor) return { ...state, windowAbilities: [] };

  // The SNAPSHOT, not a handful of loose fields. `abilitiesAtWindow` checks the
  // ability's own `requirements`, and `stance` is one of them -- which
  // `stance.mjs#stanceOf` can only answer from `stanceSpec`. Assembled by hand,
  // the subject answered `null` and every *"can only be used when Unmounted"*
  // ability was refused before it could be offered (Ch. 46 §46.4-V).
  // ...and of those, what its use lets through (#244): a cast is pressed through
  // `useSkill`, with no target; a billed use (Monstrous Strength) has no press of
  // its own, is billed below without the Turn's budget, and is judged on what
  // the Unit can answer alone.
  const board = boardSnapshot();
  const offers = offerable(actor, abilitiesAtWindow(windowSubject(unitOf(actor, board), actor.items), window),
    (item) => windowGateContext(item, board));
  if (offers.length === 0) return { ...state, windowAbilities: [] };

  const picked = await askOwner(actor, {
    kind: "choose",
    title: game.i18n.localize(`FGT.Window.${window}`),
    // fgt-name-ok: the Unit's own player's prompt or notice; its owner knows the name
    hint: game.i18n.format("FGT.Window.Hint", { name: actor.name }),
    // `min: 0` -- keeping the cooldown is a legitimate play, and a dialog that
    // forces a pick would make "at the start of a Damage Step" mandatory.
    min: 0,
    count: offers.length,
    options: offers.map((a) => ({
      id: a.id,
      // fgt-name-ok: an ability's name, not a Unit's
      name: a.name,
      detail: a.system?.description ?? "",
    })),
  });

  const chosen = (picked ?? []).filter((id) => offers.some((a) => a.id === id));
  if (chosen.length === 0) {
    await recordWindowPick(message, window, []);
    return { ...state, windowAbilities: [] };
  }

  // Paid for at the moment it is taken. `cooldownFor` is the same planner both
  // use paths run through, so a window use and a sheet click cannot disagree
  // about what the ability costs -- the disagreement `engine/cooldown.mjs` was
  // written to end.
  //
  // What "using it" MEANS depends on what the ability is, and the two in the
  // reference set are the two answers. Monstrous Strength contributes rules to
  // the attack in progress (`windowAugmented`); Uncrowned Arms Mastership is a
  // MODE, and using it is the switch itself -- *"switch the effect of this Skill
  // from 1 to 2, or 2 to 1"*. Folding a mode's rules into one attack would apply
  // the state it is leaving rather than the one it is entering.
  // An ability whose whole effect is its PHASES has to be CAST, not merely
  // billed. `windowUseKind` is the three answers this window needs; it had two,
  // so Reinforcement (both copies) and Runner Comet paid a Cooldown, recorded a
  // use, announced themselves in chat and did nothing at all, and Watermelon
  // lost its phase while its rules landed (Ch. 46 §46.4-P).
  //
  // `useSkill` charges the Cooldown and records the use itself, so a cast is
  // routed there WHOLE rather than double-billed here.
  const cast = chosen.filter((id) => windowUseKind(actor.items.get(id)) === "cast");
  // A billed use asks its gate again when it is billed: a sibling's answer or a
  // Command Spell may have changed the board since the offer, and nothing else
  // stands between the pick and the bill (#244). A refusal is said, as a cast's is.
  const refused = [];
  const afterPick = boardSnapshot();
  const billed = [];
  for (const id of chosen) {
    if (cast.includes(id)) continue;
    const item = actor.items.get(id);
    const gate = pressGate(actor, item, windowGateContext(item, afterPick));
    if (gate.ok) billed.push(id);
    else {
      refused.push(id);
      await tellReactionRefused(actor, item, gate.reason, gate.usage?.detail);
    }
  }

  const intents = billed.flatMap((id) => {
    const item = actor.items.get(id);
    const self = unitOf(actor, afterPick);
    const plan = cooldownFor(item, actor.id, { unit: self });
    const toggles = classifyAbility(item).toggles;
    return [
      ...[...plan.cooldowns, ...sharedAcrossGroup(plan.cooldowns, self, null)]
        .map((c) => I.cooldown(c.actorId, c.abilityId, c.ticks, "set")),
      ...(toggles
        ? [I.setMode(actor.id, item.system?.slug ?? id, !item.system?.active, `window:${window}`)]
        : []),
      I.recordUse(actor.id, id, item?.system?.contentId ?? null),
      I.log({
        kind: "ability", event: "windowUsed", window,
        unitId: actor.id, abilityId: id, name: item?.name ?? id, // fgt-name-ok: the GM's log
      }),
    ];
  });
  if (intents.length > 0) await applyBatch(intents, `window:${window}`);

  // A billed window use is a use. `useSkill` raises `abilityUsed` for a cast;
  // nothing raised it here, so Giant Monster of the Great River never heard
  // Monstrous Strength and no NP DmUp (GAO) was ever gained (#198).
  if (billed.length > 0) {
    const { fireAbilityUsed } = await import("./skill-use.mjs");
    for (const id of billed) await fireAbilityUsed(actor, actor.items.get(id));
  }

  for (const id of cast) {
    const { useSkill } = await import("./skill-use.mjs");
    const out = await useSkill({ actorId: actor.id, abilityId: id, atWindow: true, placement: windowPlacement(actor.items.get(id), state) });
    if (!out.ok) {
      refused.push(id);
      // To its owner, in words, as a reaction's refusal is (#244 review).
      await tellReactionRefused(actor, actor.items.get(id), out.reason);
    }
  }

  // A mode's switch is its whole effect, so it is not carried forward as a
  // contribution: `contributionsOf` will read the new state off the document on
  // the next snapshot, which is every snapshot after this batch. Nor is a cast:
  // its phases landed as effects, and carrying it set off the "non-mode
  // ability ... reaches no Combat Process" warning for every Reinforcement.
  const carried = billed.filter((id) => !classifyAbility(actor.items.get(id)).toggles);

  // Only what was used is said to be. A cast the gate refused read *"Assassin
  // uses Thaumaturgy: Reinforcement."* over a buff that never landed (#243).
  const used = chosen.filter((id) => !refused.includes(id));
  if (used.length > 0) {
    await ChatMessage.create({
      content: `<p><strong>${publicIdentityOf(actor, currentBoard()).name}</strong> uses `
        + `${used.map((id) => shownAbility(actor.items.get(id)) || id).join(", ")}.</p>`,
      speaker: publicSpeakerFor(actor),
    });
  }

  await recordWindowPick(message, window, carried);
  // What was CAST, for a window whose cast changes the attack itself: Kazıklı
  // Bey's Active 2 cancels it, or closes its Counter (#330).
  return { ...state, windowAbilities: carried, castAbilities: cast.filter((id) => !refused.includes(id)) };
}

/**
 * Where a window cast is aimed. Sieg's Knacken is *"at the start of a Combat
 * Phase on the DU (needs to be within Range)"* (#345): its `targetUnit` anchor
 * takes the Process's DU and asks the Range itself. Unaimed otherwise, as every
 * window cast was.
 *
 * @param {object|null} item
 * @param {object} state
 * @returns {object}
 */
function windowPlacement(item, state) {
  return item?.system?.windowTarget === "defender" && state.defenderId ? { unitId: state.defenderId } : {};
}

/**
 * The context a window use's gate is asked with, by how it is used.
 *
 * @param {object} item
 * @param {object} board
 * @returns {object}
 */
function windowGateContext(item, board) {
  return windowUseKind(item) === "cast"
    ? { board, atWindow: true, target: null, asAttack: false }
    : { board, atWindow: true, selfOnly: true, billsBudget: false };
}

/**
 * The answer a sibling Process already gave this window, if any.
 *
 * @param {object} state
 * @param {string} window
 * @returns {string[]|null} the carried ability ids, `[]` for a refusal
 */
function groupWindowPick(state, window) {
  for (const m of siblingMessages(state)) {
    const pick = m.getFlag("fgt", "windowPicks")?.[window];
    if (Array.isArray(pick)) return pick;
  }
  return null;
}

/**
 * Record this window's answer on the Process's message, for its siblings.
 *
 * @param {object|null} message
 * @param {string} window
 * @param {string[]} ids
 * @returns {Promise<void>}
 */
async function recordWindowPick(message, window, ids) {
  if (!message?.setFlag) return;
  const picks = { ...(message.getFlag("fgt", "windowPicks") ?? {}), [window]: ids };
  await message.setFlag("fgt", "windowPicks", picks);
}

/**
 * Combat Process step 1.5 — does this swing happen at all?
 *
 * Blind is the only source (`rules/miss.mjs`), and the roll is the ATTACKER's:
 * a Miss is the swing not happening, where an Evade is the defender answering
 * one that did.
 *
 * Short-circuits to `hit` when nothing can cause a miss, which is every attack
 * in the game but a Blinded one — so the common path rolls no dice and files no
 * roll record.
 *
 * The record is filed through `advance`'s own `detail.rollRecord`, which is the
 * one place a Process's rolls are appended, so a miss cannot produce a number
 * the log never hears about (Ch. 13).
 *
 * @param {object} state a Process sitting at `missCheck`
 * @param {object} attacker the attacker's snapshot
 * @param {object} board
 * @returns {Promise<object>} the Process, at `react` or at `missed`
 */
async function runMissCheck(state, attacker, board) {
  // Asked of THIS attack against THIS defender, through the Attack
  // Description: Anastasia's *"does not have a chance of Missing"* at Range 1
  // to 2 is a `Suppress` on `attack:range:lte:2`, and the check asked with no
  // defender and no attack, so the range was never there (Wave B).
  const defenderDoc = state.defenderId ? unitActor(state.defenderId) : null;
  const defender = defenderDoc ? unitFrom(board, defenderDoc) : null;
  // An Attack that has no effect on this defender (Gravity Manipulation, #328
  // ruling 9): nothing of it lands, and the card names why.
  // Asked of the Attack Description, which decides its delivery against this
  // defender (#281): Gravity Manipulation turns away a Ranged one only.
  const nullifier = state.isCounter || !defender ? null
    : nullifiedBy(defender, attacker, attackFacts(attacker, defender, state, board));
  if (nullifier) {
    const why = game.i18n.format("FGT.Card.NoEffect", {
      name: shownName(defender), source: nullifierName(nullifier.source, defenderDoc),
    });
    return process.advance(state, "miss", {
      rollRecord: {
        check: "noEffect", label: why, purpose: why, formula: "", raw: null, total: null,
        target: null, outcome: "noEffect", source: nullifier.source, unitId: defender.id,
      },
    });
  }
  const chance = missChance(attacker, rollOptions(attacker, defender, state));
  if (chance <= 0) return instinctOf(process.advance(state, "hit"), defender);

  const roll = await new Roll("1d100").evaluate();
  const missed = roll.total <= chance;
  const source = missSourceOf(attacker);

  const advanced = process.advance(state, missed ? "miss" : "hit", {
    rollRecord: {
      check: "miss",
      label: game.i18n.localize("FGT.Card.MissCheck"),
      // The fields every other roll line prints (formula, face, purpose): the
      // miss line read "undefined undefined → undefined" (#232, found live).
      purpose: game.i18n.localize("FGT.Card.MissCheck"),
      formula: "1d100",
      raw: roll.total,
      total: roll.total,
      target: chance,
      outcome: missed ? "miss" : "hit",
      source,
      unitId: attacker.id,
    },
  });
  return missed ? advanced : instinctOf(advanced, defender);
}

/**
 * The name of what nullified an Attack: the defender's ability whose rule it is.
 *
 * @param {string|null} source
 * @param {object|null} doc the defender's document
 * @returns {string}
 */
function nullifierName(source, doc) {
  const item = doc?.items?.find((i) => i.id === source || i.system?.contentId === source || i.system?.slug === source);
  return (item ? shownAbility(item) : null) ?? EffectRegistry.get(source)?.name ?? String(source ?? "");
}

/**
 * An automatic Evade that rolls itself the moment its holder is Attacked.
 *
 * > *"When this Unit is Attacked, it has a 70% chance of automatically Evading
 * > the Attack. If Instinct Fails, the Combat Process proceeds as normal."*
 * > (Arturia's Instinct, #230)
 *
 * Rolled at the reaction rung's door, before the defender chooses: a success is
 * an Evade that succeeded, a failure is written on the card and the defender
 * reacts as ever. It was asked only on the Evade rung, so it never rolled unless
 * she chose to Evade, and then it never failed (#230, found live). A holder of
 * two rolls once, the likeliest (reading 8). An attack that closes the Evade
 * rung, or beats the evasion, is not asked.
 *
 * @param {object} state a Process just past the miss check
 * @param {object|null} defender the defender's board unit
 * @returns {Promise<object>}
 */
async function instinctOf(state, defender) {
  if (state.state !== "react" || !defender) return state;
  const attackerUnit = (currentBoard()?.units ?? []).find((u) => u.id === state.attackerId) ?? null;
  const options = attackerUnit ? rollOptions(attackerUnit, defender, state) : null;
  const auto = (defender.autoSucceeds ?? [])
    .filter((a) => a.check === "evade" && a.whenAttacked)
    .filter((a) => !a.predicate || (options ? testPredicate(a.predicate, { options }) : false))
    .reduce((best, a) => (!best || (a.chance ?? 100) > (best.chance ?? 100) ? a : best), null);
  if (!auto) return state;
  if ((state.forbiddenReactions ?? []).includes("evade") || evadePermit(state)) return state;
  const attackProperties = [];
  if (state.attack?.aim) attackProperties.push("aim");
  if (isNPAttack(state.attack)) attackProperties.push("np");
  if ((auto.beatenBy ?? []).some((p) => attackProperties.includes(p))) return state;

  const chance = chanceFor(auto, attackProperties);
  const roll = (await new Roll("1d100").evaluate()).total;
  const success = roll <= chance;
  // A full roll record, with its own id: the log drops a second record under
  // one id, and the miss check's carries none.
  const turn = currentMoment().tick ?? 0;
  const name = auto.source ?? "Instinct";
  const rollRecord = {
    ...rollLog.record({
      id: `${state.attackerId}:${defender.id}:instinct:${turn}`,
      globalTurn: turn,
      entryId: "instinct",
      formula: "1d100",
      raw: roll,
      total: roll,
      modifiers: [{ source: `${name}: ${chance}%`, delta: 0, stage: "chance" }],
      // In the words the other roll lines use (`evades`, `contests`).
      purpose: `${shownName(defender)}'s ${name}: ${roll} against ${chance}%, `
        + (success ? "Evaded automatically" : "failed; the Attack goes on"),
      actorId: defender.id,
    }),
    check: "instinct", target: chance, outcome: success ? "success" : "fail",
    // Its ability, for the cloak (CL.name, #404).
    abilityRef: auto.defId ?? null,
  };
  if (!success) return { ...state, rolls: rollLog.append(state.rolls ?? [], rollRecord) };

  let out = process.advance(state, "evade");
  out = process.advance(out, "success", {
    success: true, automatic: true, roll, total: roll, table: null, chance,
    modifiers: [{ source: auto.source ?? "Instinct", value: 0 }], rollRecord,
  });
  await noteAutomaticEvade(out);
  await fireEvadeSucceeded(out);
  return out;
}

/**
 * Intel (#400) for an Evade no player chose: Instinct, Trofa, a Dodge. Paid when
 * it succeeds, the attacker involved; a chosen Evade is paid at its rung.
 *
 * @param {object} state
 * @returns {Promise<void>}
 */
async function noteAutomaticEvade(state) {
  const { noteActSafely } = await import("./intel.mjs");
  await noteActSafely({ unitId: state.defenderId, kind: "evade", involvedIds: [state.attackerId].filter(Boolean) });
}

/**
 * Replace a branching `kind: "choose"` phase with the branch its user picked.
 *
 * `choose` has picked from a list of EFFECTS since EMIYA's *Trace On* was
 * authored. An option may now carry `phases:` instead, which is what a choice
 * BETWEEN OUTCOMES needs -- Mana Burst's *"either restore 2 Agility and 2 Luck
 * to Castor; or restore 1 Agility and 1 Luck to both"* is two stat changes on
 * different targets, not two effects.
 *
 * Only phases whose options actually branch come through here; an ordinary
 * effect-picking `choose` is left for the runner that already handles it.
 *
 * The USER chooses, not the target: it is the attacker's ability and the
 * attacker's resources. {@link askOwner} routes the question to whoever owns
 * the Servant rather than to whoever is arbitrating.
 *
 * A timeout or a closed dialog answers `null`, which runs **no branch at all**.
 * That is deliberate and is not an error: a player who declined chose neither
 * option, and applying one for them would be inventing the decision.
 *
 * @param {object[]} phases
 * @param {object} attackerDoc
 * @param {Set<string>|null} [options] the caster's, for a choice's own predicate
 * @returns {Promise<object[]>}
 */
async function resolveChoosePhases(phases, attackerDoc, options = null) {
  if (!phases.some((p) => p.kind === "choose" && (p.options ?? []).some((o) => o.phases))) {
    return phases;
  }

  /** @type {object[]} */
  const out = [];
  for (const phase of phases) {
    if (phase.kind !== "choose" || !(phase.options ?? []).some((o) => o.phases)) {
      out.push(phase);
      continue;
    }
    // A choice whose branches only touch the CASTER was already asked and
    // paid at declaration: `choose` is in `CASTER_PHASES`, and `runChoice`
    // runs a branch's phases itself. Asking here too put Mana Burst's
    // restoration in front of the player twice in one attack, live (#180).
    // Only a branch carrying a per-defender rider is this loop's to decide.
    // An effect a branch puts on the CASTER is not a rider (`target: self`):
    // Chibirā Sanu's Pretender pick was asked at declaration and again here,
    // once per Process (#359, found by its test).
    const perDefender = (o) => (o.phases ?? []).some((p) => (p.kind === "applyEffects" || p.kind === "applyEffect")
      && (p.target ?? "reuse") !== "self");
    if (!(phase.options ?? []).some(perDefender)) continue;
    // ...and a choice its own predicate holds back is not asked at all: the
    // Pretender comes with a transform, never with the NP that lengthens the
    // Form (#359 ruling 24). The loop asked before the predicate was read.
    if (phase.predicate && options && !testPredicate(phase.predicate, { options })) continue;
    const choices = phase.options ?? [];
    const picked = await askOwner(attackerDoc, {
      kind: "choose",
      title: game.i18n.localize(phase.prompt ?? "FGT.Authoring.Phase.choose"),
      hint: game.i18n.localize(phase.hint ?? phase.prompt ?? "FGT.Authoring.Phase.chooseHint"),
      min: 0,
      count: 1,
      options: choices.map((o, i) => ({
        id: String(i),
        name: game.i18n.localize(o.label ?? o.id ?? String(i)),
      })),
    });
    const index = Number((picked ?? [])[0]);
    const branch = Number.isInteger(index) ? choices[index] : null;
    if (branch) out.push(...(branch.phases ?? []));
  }
  return out;
}

/**
 * The reaction abilities a defender may answer with (Ch. 17).
 *
 * Reduced to what a card needs -- an id and a name -- rather than carrying the
 * documents: the state is serialized into a chat flag and crosses the socket,
 * and an Item document does not survive that trip.
 *
 * @param {string} defenderId
 * @returns {Array<{id: string, name: string}>}
 */
function offeredReactions(defenderId, attack = null, isAoE = false, attackerId = null, board = boardSnapshot()) {
  const actor = unitActor(defenderId);
  if (!actor) return [];

  // Pale Rider and the Kagome Spirits: *"cannot Evade, Block, or Counter."*
  // The rung still happens -- Ch. 23's ladder prompts the defender either way
  // -- and the only option on it is nothing. Refused here rather than by
  // giving them no reaction abilities, because an ALLY's Rho Aias is offered
  // at this same rung and is equally unavailable to them.
  const snapshot = unitOf(actor, board);
  if (hasGranted(snapshot, GRANTS.noReactions)) return [];

  // `windowSubject`, not a hand-built `{items, effects, turnState}`. That shape
  // carried a RAW turn record -- staleness never applied, so a list of spent
  // abilities went on suppressing a reaction Turns after the Turn that spent
  // them -- and it carried no `roundState` at all, so the round-scale half of
  // the gate read `[]` and could not refuse anything. It is also the shape
  // Ch. 23 and Ch. 24 condemn by name: a subject assembled from loose fields
  // answers `null` to every question the snapshot would have answered, which is
  // how five of Achilles's abilities were never offered at their one window.
  const attackerUnit = attackerId ? (board.units.find((u) => u.id === attackerId) ?? null) : null;
  // Each offer asks the gate its press will run (#244): a reaction that attacks
  // is pressed through the attack flow, aimed at whoever its sheet names; any
  // other through `useSkill`, which judges it with no target. A Silenced Medea
  // was offered Trofa, and a Skill-Sealed Kiritsugu his shot, and each press
  // refused what the rung had drawn.
  const pressedAs = (item) => ({
    board, atWindow: true,
    target: pressesAsAttack(item)
      ? (item.system?.timing?.radiusTo === "attacker" ? attackerUnit : snapshot)
      : null,
  });
  const own = offerable(actor, reactionAbilities(windowSubject(snapshot, actor.items)), pressedAs)
    // A reaction for an Attack aimed at its user's object, and no other
    // (Substitution, #323 reading 2).
    .filter((a) => !a.system?.reactsToAimedObject || a.system.reactsToAimedObject === attack?.aimedAtObject)
    // fgt-name-ok: an ability's name, not a Unit's
    .map((a) => ({ id: a.id, name: a.name, ownerId: defenderId }));

  // Plus anything a nearby ALLY could interpose. EMIYA's Rho Aias is the only
  // one, and it is the only ability in the game whose user is neither the
  // attacker nor the defender.
  //
  // Offered at the defender's rung because Ch. 23's ladder prompts one side per
  // rung; the option is labelled with the projector's name so whoever answers
  // knows whose Health it is about to cost.
  const ally = allyReactions({
    defender: unitOf(actor, board),
    board,
    // `isAoE` lives on the Process rather than on the attack spec, and
    // Akhilleus Kosmos gates on it, so it is folded in here where both are in
    // scope.
    attack: { ...(attack ?? {}), isAoE: Boolean(isAoE) },
    // For the offers whose reach is measured to the ATTACKER -- Kiritsugu
    // shoots the Unit that swung, so what must be in his Range is the shooter's
    // target and not the ally he is protecting.
    attacker: attackerUnit,
    actorFor: (id) => unitActor(id),
  }).filter((a) => pressGate(unitActor(a.ownerId), a.ability, pressedAs(a.ability)).ok).map((a) => ({
    id: a.ability.id,
    // Its owner as the table knows them: the card is public, and it read
    // "Avalon: The Everdistant Utopia (Arturia)" under a concealed Saber (#230).
    name: `${shownAbility(unitActor(a.ownerId)?.items?.get?.(a.ability.id)) || a.ability.name} (${shownName(board.units.find((u) => u.id === a.ownerId) ?? { id: a.ownerId, name: a.ownerName })})`, // fgt-name-ok: the name when its owner is gone
    ownerId: a.ownerId,
  }));

  return [...own, ...ally];
}

/**
 * An automatic Evade granted by an effect the defender is now carrying.
 *
 * Medea's Trofa: *"Automatically Evades the Attack. If the Attack was a Noble
 * Phantasm, Medea has a 50% chance of automatically Evading it. If Failed, the
 * Combat Process proceeds as normal."*
 *
 * The NP case is a **roll**, not a refusal, which is why `chance` exists at all
 * — and a failed roll must leave the ladder able to continue, so it reports a
 * failed Evade rather than declining to have happened.
 *
 * @param {object} state
 * @param {object|null} defender
 * @returns {Promise<{applies: boolean, success?: boolean, outcome?: object}>}
 */
async function autoEvadeFrom(state, defender) {
  if (!defender) return { applies: false };

  // Same reason as `rollEvade`: an auto-evasion granted by an aura or by a
  // field's interior rules is invisible to a bare projection.
  //
  // With the attack's options, so one whose clause asks about the attack
  // (Protection from Arrows: Ranged, single-target, Front or Sides) is decided.
  const board = currentBoard();
  const attackerUnit = (board?.units ?? []).find((u) => u.id === state.attackerId) ?? null;
  const defenderUnit = unitFrom(board, defender);
  const plan = checkPlan(defenderUnit, "evade", {
    options: attackerUnit ? rollOptions(attackerUnit, defenderUnit, state) : null,
  });
  const auto = plan.autoSucceed;
  if (!auto) return { applies: false };

  // An attack that narrows the ladder narrows this rung too. A Fragarach
  // Counter *"cannot be Evaded except with Dodge"*, and an automatic evasion
  // granted by anything else -- the `Evade` buff, Medea's Trofa -- is exactly
  // what the clause is refusing. Without this the shortcut would let through
  // what the roll itself would have failed, which is the worst kind of bug: it
  // fires only when the defender happens to be buffed.
  const permit = evadePermit(state);
  if (permit && !permit.some((id) => (unitOf(defender, boardSnapshot()).effects ?? []).includes(id))) {
    return { applies: false };
  }

  const attackProperties = [];
  if (state.attack?.aim) attackProperties.push("aim");
  if (isNPAttack(state.attack)) attackProperties.push("np");
  if ((auto.beatenBy ?? []).some((p) => attackProperties.includes(p))) return { applies: false };

  // A per-property chance: certain against anything ordinary, a coin against a
  // Noble Phantasm.
  const chance = chanceFor(auto, attackProperties);
  // A real die, which the table and the test world can see. It was
  // `Math.random`: Trofa's coin against a Noble Phantasm left no roll anywhere.
  const roll = chance >= 100 ? null : (await new Roll("1d100").evaluate()).total;
  const success = roll === null || roll <= chance;

  return {
    applies: true,
    success,
    // Which effect this came from, so the caller can spend a charge of it.
    // `AutoSucceed` records the count on the effect INSTANCE, and the plan
    // carries the defId through -- without it the caller would have to guess
    // which of the defender's effects had just fired.
    consumes: auto.uses ? (auto.defId ?? null) : null,
    outcome: {
      success, automatic: true, roll, total: roll ?? 0,
      table: null, modifiers: [{ source: auto.source ?? "automatic evasion", value: 0 }],
      chance,
    },
  };
}

/**
 * The chance an automatic success actually fires, given the attack.
 * @param {object} auto
 * @param {string[]} attackProperties
 * @returns {number}
 */
function chanceFor(auto, attackProperties) {
  for (const entry of auto.chanceWhen ?? []) {
    const wanted = [entry.predicate ?? []].flat();
    if (wanted.some((p) => attackProperties.includes(String(p).replace("attack:kind:", "")))) {
      return entry.chance ?? 100;
    }
  }
  return auto.chance ?? 100;
}

/* -------------------------------------------------------------------------- */
/*  Pre-emption — attacking first, instead of the Unit attacking you           */
/* -------------------------------------------------------------------------- */

/**
 * Offer any defender who may swing first the chance to do so.
 *
 * Jack the Ripper's *Murderer of the Misty Night* is the only clause in the
 * corpus that does this, and it is **not** a Counter. A Counter happens at the
 * end of the Process it answers (Ch. 21's `counter` rung), after the damage has
 * already landed; this happens *instead*, before the attacker's Process exists
 * at all. So it cannot reuse `beginCounter`: a counter cannot be countered and
 * ends the counterer's concealment on different terms, and neither is true of
 * an attack that is simply early.
 *
 * The original declaration is not discarded — it is **deferred onto the
 * pre-emptive Process**. When that Process completes, `resumeDeferredAttack`
 * re-enters `resolveAttack` with `resume: true`, which re-resolves targeting
 * (so a defender who died drops out) while skipping the budget, the costs and
 * the cooldown, all of which were already paid at the first declaration. If the
 * pre-empter killed the attacker, the deferred attack never happens: that is
 * what "instead of" buys, and it falls out of re-resolving rather than needing
 * a special case of its own.
 *
 * Only ONE pre-emption per declaration. A Noble Phantasm over seven Units that
 * caught two pre-empters would otherwise open two exchanges the sheet never
 * describes, and there is no stated order between them.
 *
 * @param {object} args
 * @returns {Promise<{messageId: string}|null>}
 */
async function offerPreemption({ attackerId, abilityId, placement, targetIds, board, self }) {
  const attackerDoc = unitActor(attackerId);
  if (!attackerDoc) return null;

  for (const defenderId of new Set(targetIds)) {
    if (defenderId === attackerId) continue;
    const defenderDoc = unitActor(defenderId);
    const defender = defenderDoc ? unitFrom(board, defenderDoc) : null;
    const rule = (defender?.preemptions ?? [])[0];
    if (!rule) continue;
    // *"Whenever Jack is Attacked by an ENEMY Unit"*: an ally's area that
    // caught him -- Danzō's Dongyū conceals him -- is no exchange to win
    // first (#249, found live).
    if (relationOf(defender, self, board) !== "enemy") continue;

    // "…and the AU is within JACK'S Range." The pre-empter's range, not the
    // attacker's: she is the one about to swing, so a sniper hitting her from
    // outside her own reach is exactly the case the clause does not cover.
    if (rule.withinOwnRange) {
      // `range` on a BOARD unit is the resolved number of panels, not the
      // `{panels, targets}` shape the document carries -- `rules/snapshot.mjs`
      // flattens it. Reading `.panels` here gave `undefined`, which fell to a
      // reach of 0, which refused every pre-emption at every distance. Both
      // shapes are accepted rather than assuming the caller's.
      const reach = typeof defender.range === "number"
        ? defender.range
        : (defender.range?.panels ?? 0);
      if (chebyshev(defender.panel, self.panel) > reach) continue;
    }

    const picked = await askOwner(defenderDoc, {
      kind: "choose",
      title: game.i18n.localize("FGT.Preempt.Title"),
      // Public names: the attacker is the other side's, and Medea's true name
      // reached Jack's player here (#134, live).
      hint: game.i18n.format("FGT.Preempt.Hint", {
        name: shownName(defenderDoc, board), attacker: shownName(attackerDoc, board), source: rule.source,
      }),
      min: 0,
      count: 1,
      options: [{ id: "preempt", name: game.i18n.localize("FGT.Preempt.Take"), detail: rule.source }],
    });
    if (!(picked ?? []).includes("preempt")) continue;

    // "If it is a Day Round, the activation of this effect requires a
    // Successful Luck Check. Luck Check is not required during Night Rounds."
    // The Round phase is a COST modifier here rather than a damage one: the
    // same clause costs a point of Luck and a die by day, and nothing at night.
    //
    // JACK'S phase, at her panel -- ruled 2026-10-05 (#185 reading 12): a rule
    // reads the phase where the Unit that originates it stands, sunlight and
    // darkness zones included, for every rule. It had read the board's clock
    // on purpose ("a Day ROUND"), the one reader left on it. With no Day-Night
    // cycle her phase is `none` and no Luck Check is charged (reading 13).
    const phase = defender?.phase ?? board.phase;
    const check = (rule.requiresLuckCheckIn ?? []).includes(phase)
      ? await preemptionLuckCheck(defenderDoc, attackerId)
      : null;
    // Said on the chat log, whichever way it went: a Luck point spent, or the
    // swap itself, reached the game log alone, and both players saw an Attack
    // they did not declare (#134, live).
    await postPreemptionCard({ defenderDoc, attackerDoc, board, source: rule.source, phase, check });
    if (check && !check.success) continue;

    return runPreemption({ preempterId: defenderId, attackerId, abilityId, placement, targetIds });
  }
  return null;
}

/**
 * The Luck Check a Day Round charges for a pre-emption.
 *
 * Uncontested: the clause asks whether Jack got the drop on somebody, not
 * whether she is luckier than they are. Costs 1 Luck whether or not it
 * succeeds, like every other Luck Check.
 *
 * @param {object} defenderDoc
 * @param {string} attackerId
 * @returns {Promise<boolean>}
 */
async function preemptionLuckCheck(defenderDoc, attackerId) {
  const unit = unitFrom(currentBoard(), defenderDoc);
  const roll = await new Roll("1d20").evaluate();
  const plan = checkPlan(unit, "luck");
  const outcome = luckCheck({
    roll: roll.total,
    luck: unit.luck,
    hasBoost: (unit.effects ?? []).includes("luckBoost") || plan.forceTable === "favourable",
    hasLoss: (unit.effects ?? []).includes("luckLoss") || plan.forceTable === "unfavourable",
    modifiers: plan.modifiers,
  });
  await applyBatch([
    I.statDelta(defenderDoc.id, "luck.value", -1),
    I.log({
      kind: "check", event: "preemptLuck", unitId: defenderDoc.id,
      against: attackerId, success: outcome.success, roll: roll.total,
    }),
  ], "preempt:luck");
  const before = unit.luck ?? 0;
  return { success: outcome.success, roll: roll.total, before, after: Math.max(0, before - 1) };
}

/**
 * The card a pre-emption posts: who Attacks first, by which clause, and what
 * the Luck Check it cost said, or that it cost none (Ch. 21).
 *
 * @param {object} args
 * @param {object} args.defenderDoc the pre-empter
 * @param {object} args.attackerDoc the Unit whose Attack it pre-empts
 * @param {object} args.board
 * @param {string} args.source the clause
 * @param {string} args.phase the pre-empter's phase, at its panel
 * @param {{success: boolean, roll: number, before: number, after: number}|null} args.check
 * @returns {Promise<void>}
 */
async function postPreemptionCard({ defenderDoc, attackerDoc, board, source, phase, check }) {
  const escape = foundry.utils.escapeHTML;
  const names = {
    name: escape(shownName(defenderDoc, board)), attacker: escape(shownName(attackerDoc, board)), source: escape(source),
  };
  const lines = [game.i18n.format("FGT.Preempt.Taken", names)];
  if (check) {
    lines.push(game.i18n.format(check.success ? "FGT.Preempt.LuckPassed" : "FGT.Preempt.LuckFailed", {
      ...names, phase: game.i18n.localize(`FGT.Phase.${phase}`), roll: check.roll, before: check.before, after: check.after,
    }));
  } else {
    lines.push(game.i18n.format("FGT.Preempt.NoLuck", { ...names, phase: game.i18n.localize(`FGT.Phase.${phase}`) }));
  }
  await ChatMessage.create({
    content: `<div class="fgt-card fgt-card--preempt">${lines.map((l) => `<p>${l}</p>`).join("")}</div>`,
    flags: { fgt: { preempt: { unitId: defenderDoc.id, against: attackerDoc.id, phase, check } } },
  });
}

/**
 * Open the pre-empter's own Combat Process, carrying the deferred attack.
 *
 * @param {object} args
 * @returns {Promise<{messageId: string}|null>}
 */
async function runPreemption({ preempterId, attackerId, abilityId, placement, targetIds }) {
  const preempter = unitActor(preempterId);
  const target = unitActor(attackerId);
  if (!preempter || !target) return null;

  // A NORMAL Attack. The clause says "Attack", and a Servant's Attack with no
  // ability named is its Normal Attack everywhere else in this engine.
  const preemptBoard = currentBoard();
  // Through the miss check, as every declaration is (`declareProcesses`). It
  // stopped at `declare -> done`, sitting on `missCheck`, an automatic rung
  // nothing then drove: Jack's strike first had a card with no buttons, and
  // the attack it pre-empted never came back (#185, found live).
  const state = await runMissCheck(process.advance(
    process.begin({
      attackerId: preempterId,
      defenderId: attackerId,
      attack: {
        abilityId: null,
        kind: "normal",
        component: componentOf(preempter, null, rollOptionsFor({ attacker: unitOf(preempter, preemptBoard) })),
      },
      isAoE: false,
      isPreemption: true,
    }),
    "done",
  ), unitOf(preempter, preemptBoard), preemptBoard);

  const message = await renderAttackCard({
    state, attacker: preempter, ability: null, targets: [{ unitId: attackerId }],
  });
  await message.setFlag("fgt", "process", process.serialize(state));
  await message.setFlag("fgt", "collapse", process.laddersCollapse(unitOf(target, preemptBoard)));
  // The other half of the exchange, parked until this one finishes.
  await message.setFlag("fgt", "deferredAttack", {
    attackerId, abilityId, placement: placement ?? null, targetIds,
  });
  return { messageId: message.id };
}

/**
 * Re-enter the attack a pre-emption interrupted, if its attacker still lives.
 *
 * Called from the Process completion point, so *"Jack killed him and his attack
 * never happened"* needs no special case: a defeated attacker cannot
 * re-declare, and a target the pre-emption killed drops out of the re-resolved
 * targeting on its own.
 *
 * @param {object} state
 * @param {object} message
 * @returns {Promise<void>}
 */
async function resumeDeferredAttack(state, message) {
  const deferred = message.getFlag("fgt", "deferredAttack");
  if (!deferred) return;
  // Cleared FIRST. A Process re-read after a Command Spell interrupt can reach
  // this point twice, and the second pass would launch the deferred attack a
  // second time.
  await message.unsetFlag("fgt", "deferredAttack");

  const attacker = unitActor(deferred.attackerId);
  if (!attacker) return;
  // `system.defeated` is a flag, not a record: `defeated?.at` was never true,
  // so a pre-empted attacker who fell to the pre-emption still swung.
  if (attacker.system?.defeated === true || currentHealth(unitOf(attacker, null)) <= 0) {
    await applyBatch([I.log({
      kind: "attack", event: "preemptCancelled", unitId: deferred.attackerId,
      by: state.attackerId,
    })], "preempt:cancelled");
    return;
  }

  try {
    await resolveAttack({ ...deferred, resume: true });
  } catch (err) {
    // Loud, not silent: the deferred half failing leaves a half-resolved
    // exchange, and the players need to know which half is missing.
    console.error("FGT | The attack a pre-emption deferred could not resume:", err);
    ui.notifications?.warn(game.i18n.localize("FGT.Preempt.ResumeFailed"));
  }
}

/* -------------------------------------------------------------------------- */
/*  Cancelling a Noble Phantasm (Ch. 45)                                */
/* -------------------------------------------------------------------------- */

/**
 * Offer every defender who can cancel this Noble Phantasm the chance to do so.
 *
 * > *"Can only be used by removing 5 Fragarach Tokens from herself. Can be used
 * > when a Noble Phantasm is used against Mannanán. Cannot be used against
 * > (Passive) or (Non-damaging) Noble Phantasms. ... Both versions of this NP
 * > are effective at any Range. Fragarach cannot be responded to (Block, Evade,
 * > Luck Check, Counter, etc)."*
 *
 * This is the hardest single ability in the reference set (Ch. 45) and four
 * things make it so. Three are handled here:
 *
 *   1. **It interrupts another resolution.** Only Command Spells otherwise do
 *      (Ch. 33), so the offer sits exactly where `offerPreemption` sits: after
 *      the attacker has paid, before any Combat Process exists. The attacker
 *      still spent the Noble Phantasm; nothing is refunded, which is what
 *      "cancelled" means and what makes walking into her expensive.
 *   2. **It compares abilities.** `rules/np-strength.mjs` ranks the attacker's
 *      damaging Noble Phantasms against a synthetic neutral defender.
 *   3. **It cannot be responded to.** There is no ladder at all — no Combat
 *      Process is opened for the reflection, so there is nothing to Block,
 *      Evade or contest.
 *
 * The fourth, the counterfactual damage, is free: the pipeline is pure, so
 * "what would it have dealt" is the same call with the dice pinned.
 *
 * **One canceller.** A Noble Phantasm over seven Units that caught two of them
 * would otherwise open two cancellations the sheet never describes, with no
 * stated order between them — the same argument `offerPreemption` makes.
 *
 * @param {object} args
 * @returns {Promise<{cancelledBy: string, messageId: string|null}|null>}
 */
async function offerNPCancellation({ attackerId, attacker, ability, targetIds, board, self, options }) {
  for (const defenderId of new Set(targetIds)) {
    if (defenderId === attackerId) continue;
    const defenderDoc = unitActor(defenderId);
    if (!defenderDoc) continue;

    const defender = unitOf(defenderDoc, board);
    // Everything that would refuse it is checked BEFORE it is offered (Ch. 33):
    // the window, the cooldown, the tokens, the Turn record -- and the Round
    // record, which this could not check at all until it stopped hand-building
    // its subject. The snapshot is already in hand on the line above and was
    // thrown away for a `{items, turnState, effects}` literal carrying a raw
    // turn record and NO `roundState`, so `usedThisRound` read `[]` and the
    // `oncePerRound`/`sameRoundExclusive` half of this gate had never once
    // refused anything.
    const usable = abilitiesAtWindow(
      windowSubject(defender, defenderDoc.items),
      NP_DECLARATION_WINDOW,
    ).filter((item) => {
      if (!item.system?.cancelsNP) return false;
      // The gate its use runs (`resolveNPCancellation`), which bills no Turn
      // budget. It IS the window (`whenTargetedByNP`): the use gate refuses a
      // window-only ability anywhere else (#208 reading 8).
      return pressGate(defenderDoc, item, { board, atWindow: true, target: self, billsBudget: false }).ok;
    });
    if (usable.length === 0) continue;

    const item = usable[0];
    const picked = await askOwner(defenderDoc, {
      kind: "choose",
      title: item.name, // fgt-name-ok: the canceller's own prompt
      hint: game.i18n.format("FGT.CancelNP.Hint", {
        name: defenderDoc.name, attacker: shownName(attacker), np: shownAbility(ability),
      }),
      min: 0,
      count: 1,
      options: [{ id: "cancel", name: game.i18n.localize("FGT.CancelNP.Take"), detail: item.name }], // fgt-name-ok: the canceller's own prompt
    });
    if (!(picked ?? []).includes("cancel")) continue;

    return resolveNPCancellation({
      cancellerDoc: defenderDoc, canceller: defender, cancelling: item,
      attackerId, attacker, ability, board, options,
    });
  }
  return null;
}

/**
 * Cancel the Noble Phantasm, and pay both prices.
 *
 * @param {object} args
 * @returns {Promise<{cancelledBy: string, messageId: string|null}>}
 */
async function resolveNPCancellation({
  cancellerDoc, canceller, cancelling, attackerId, attacker, ability, board, options,
}) {
  // The canceller's own price — its five tokens, its 8◈, its use record. Paid
  // through the same path a declaration pays, because it is one.
  // The Master, resolved ONCE and passed to both. `canUseAbility` prices a
  // Noble Phantasm against whoever is paying for it, and handing it `null`
  // while `payAbilityPrice` was given the real Master produced a cost with no
  // `unitId` -- an intent the applier refuses, which took the whole
  // cancellation down with it.
  const cancellerMaster = canceller.masterId
    ? unitFrom(board, unitActor(canceller.masterId))
    : null;

  await payAbilityPrice({
    ability: cancelling,
    attackerId: cancellerDoc.id,
    attacker: cancellerDoc,
    self: canceller,
    master: cancellerMaster,
    // The gate its offer asked (`offerNPCancellation`), priced here (#244).
    usage: pressGate(cancellerDoc, cancelling, {
      board, atWindow: true, target: unitOf(attacker, board), billsBudget: false,
    }).usage,
    board,
    resume: false,
  });
  // Using a Noble Phantasm is Acting, on any Turn (#197).
  await applyBatch([I.markTurn(cancellerDoc.id, { acted: true })], "npCancelled:acted");
  // ...and everything the ability does to its USER. `payAbilityPrice` charges
  // the cooldown and the use record; the five Fragarach Tokens are a `resource`
  // phase, and the only other path that runs those is `declareProcesses` --
  // which this resolution deliberately never reaches, because the whole point
  // is that no Combat Process happens.
  {
    const { runCasterPhases } = await import("./skill-use.mjs");
    await runCasterPhases(cancelling, cancellerDoc, board);
  }

  const spec = cancelling.system.cancelsNP ?? {};
  const attackerUnit = unitOf(attacker, board);
  const { strongest, ranked } = isStrongestNP([...attacker.items], attackerUnit, ability.id);

  /** @type {object[]} */
  const intents = [I.log({
    kind: "npCancelled", unitId: attackerId, by: cancellerDoc.id,
    ability: ability.name, source: cancelling.name, strongest, // fgt-name-ok: the GM's log
  })];
  let outcome = "";

  if (strongest && spec.againstStrongest?.effect) {
    // "The NP is canceled and the Servant/Unit who used the NP is inflicted
    // with Instakill." Through the effect applier, so the target's own Magic
    // Resistance Instakill ladder still gets its say — and note that this
    // source deals no STR damage at all, which is exactly the case that ladder
    // is written to cover.
    const landed = await landEffect(entryOf({
      id: spec.againstStrongest.effect,
      ...(spec.againstStrongest.chance !== undefined ? { chance: spec.againstStrongest.chance } : {}),
    }), {
      target: attackerUnit,
      source: { unitId: cancellerDoc.id, abilityId: cancelling.id },
      caster: cancellerDoc,
      casterUnit: canceller,
      board,
    });
    if (landed.outcome !== "noop" || landed.reason !== "unknown effect") {
      intents.push(...landed.intents);
      // The roll and its outcome, all three: a resisted Instakill read
      // "inflicted" whatever the die said (#197), and one an immunity blocked
      // read "resisted".
      const key = { applied: "FGT.CancelNP.Instakill", blocked: "FGT.CancelNP.InstakillBlocked" }[landed.outcome]
        ?? "FGT.CancelNP.InstakillResisted";
      const chance = landed.trace.find((t) => t.step === "chance");
      outcome = game.i18n.format(key, {
        name: shownName(attacker), effect: landed.summary.name,
        detail: landed.outcome === "blocked" ? landed.reason : (chance?.detail ?? landed.reason ?? ""),
      });
    }
  } else if (spec.otherwise?.reflect) {
    // "The equivalent amount of damage that NP would have dealt is dealt to the
    // NP's user instead (only affects the user if it was an AoE NP)."
    //
    // Against the USER's own defences, single-target or area: the call with
    // the defender swapped (#197 reading 13). The parenthesis limits who takes
    // it -- the user alone, never the allies an area would have caught -- and
    // a single-target Noble Phantasm is reflected too.
    const amount = counterfactualDamage({
      attackerDoc: attacker, ability, board, options,
      defenderUnit: attackerUnit,
    });
    if (amount > 0) intents.push(I.damage(attackerId, amount, cancellerDoc.id, { reflected: true }));
    outcome = game.i18n.format("FGT.CancelNP.Reflected", { name: shownName(attacker), amount });
  }

  await applyBatch(intents, "npCancelled");

  // The user's Health may now be empty, and nothing else is going to notice: no
  // Combat Process was opened, so no damage step runs the defeat chain.
  await resolveEmptiedUnit(attackerId);

  const message = await ChatMessage.create({
    content: `<p><strong>${shownAbility(cancelling)}</strong> — ${cancellerDoc.name} cancels `
      + `<em>${shownAbility(ability)}</em>.</p><p>${outcome}</p>`
      + `<p>${ranked.length} damaging Noble Phantasm(s) ranked; `
      + `${strongest ? "this was the strongest" : "this was not the strongest"}.</p>`,
    speaker: publicSpeakerFor(cancellerDoc),
  });
  return { cancelledBy: cancellerDoc.id, messageId: message?.id ?? null };
}

/**
 * The attack `counterfactualDamage` computes, on its own so a test can hold it
 * against the one the targeting preview builds (#124).
 *
 * @param {object} args
 * @param {object} args.attackerDoc
 * @param {object} args.ability
 * @param {Set<string>} args.options
 * @param {number|null} args.range
 * @returns {object}
 */
export function counterfactualAttack({ attackerDoc, ability, attacker, defender, board, options }) {
  return counterfactualDescription({ attackerDoc, ability, attacker, defender, board, options }).attack;
}

/**
 * The Attack Description of a Noble Phantasm that never resolved: declared as
 * a press would declare it, described as the resolution would.
 *
 * @param {object} args
 * @returns {ReturnType<typeof describeAttack>}
 */
function counterfactualDescription({ attackerDoc, ability, attacker, defender, board, options }) {
  const declared = buildAttackSpec({ attacker: attackerDoc, ability, abilityId: ability.id, options, board });
  return describeAttack({ state: { attack: { ...declared, kind: "np" } }, attacker, defender, board, ability });
}

/**
 * What an ability WOULD have dealt, with every die at its expected value.
 *
 * The pipeline is pure and takes its randomness through `ctx.rolls`, so this is
 * the same computation the resolution would have made rather than an
 * approximation of it. Pinning `5d10` to its expected 27.5 instead of rolling
 * is what makes two clients agree about a number nobody rolled.
 *
 * @param {object} args
 * @returns {number}
 */
function counterfactualDamage({ attackerDoc, ability, board, options, defenderUnit }) {
  const attackerUnit = atHomeAgainst(unitOf(attackerDoc, board), defenderUnit, board);
  const description = counterfactualDescription({
    attackerDoc, ability, attacker: attackerUnit, defender: defenderUnit, board, options,
  });
  const { block, attack } = description;

  return computeDamage({
    attacker: attackerUnit,
    defender: defenderUnit,
    board,
    attack,
    base: baseSpecFor(attackerDoc, ability, attack.range, description.options, block, attack.rider ?? null),
    // A counterfactual meets no criteria: none was counted, since none was declared.
    multiplier: multiplierOf(block, { chaldea: onChaldeaFaction(attackerUnit) }),
    flatBonus: block?.flatBonus ?? 0,
    conditionalMultipliers: [...(block?.conditionalMultipliers ?? []), ...breakMultipliers(block)],
    // No crit. The coin was never flipped — the resolution did not happen — and
    // assuming one would hand the reflection a bonus the sheet does not mention.
    crit: { isCrit: false, chanceUsed: 0 },
    // Which rolls this table plays with (Ch. 29). Threaded into ctx the way
    // `grandOrder` is, because a pure pipeline stage may not read a setting.
    difficulty: board?.difficulty,
    reaction: { kind: "none" },
    totalDamageModifiers: [],
    luckChecks: {},
    rolls: { attackMinus: EXPECTED_ATTACK_ROLL, negation: [] },
    options: description.options,
  }).total;
}

/**
 * Damage that is no Attack, run through the DEFENDER's half of the pipeline.
 *
 * Kazıklı Bey (#330 ruling 27): *"Damage from both (Active 1) and (Active 2) of
 * this NP are not affected by any damage-modifying effects on Vlad"*, with Ignore
 * Def, and Pierce on Active 2. Vlad's side is skipped; the DU's Dmg Cut, Battle
 * Continuation, Ward and Magic Resistance still count, its Def Up does not, an
 * Anti-Purge halts it and an Invuln negates it unless the hit pierces. A bare
 * damage intent skips both sides, which is Unlimited Blade Works' toll.
 *
 * No Combat Process opens, so nobody reacts: no Evade, Block or Counter here. The
 * caller writes the damage; this computes it and spends what it touched.
 *
 * @param {object} args
 * @param {object} args.attackerDoc whose damage it is
 * @param {string} args.defenderId
 * @param {number} args.amount the figure before the defender's side
 * @param {"str"|"mag"|null} [args.component]
 * @param {boolean} [args.isNP]
 * @param {boolean} [args.pierce]
 * @param {boolean} [args.ignoresDefUp]
 * @param {boolean} [args.invulnNegates] an Invuln stops it whole, an NP's too: Kazıklı Bey's
 *   *"Units with the Invuln and Anti-Purge buffs will not take damage"*, where Appendix A
 *   would only halve an NP against it
 * @param {object} [args.board]
 * @returns {Promise<{total: number, negatedBy: string|null, breakdown: object[]}>}
 */
export async function standaloneDamage({
  attackerDoc, defenderId, amount, component = "str", isNP = false, pierce = false, ignoresDefUp = false,
  invulnNegates = false, board = boardSnapshot(),
}) {
  const attacker = unitOf(attackerDoc, board);
  const defender = (board.units ?? []).find((u) => u.id === defenderId) ?? null;
  if (!attacker || !defender || !(amount > 0)) return { total: 0, negatedBy: null, breakdown: [] };
  if (invulnNegates && !pierce && holdsFamily(defender, "invuln")) {
    const held = [...(unitActor(defender.id)?.effects ?? [])]
      .map((e) => ({ id: e.id, defId: e.system?.defId, uses: e.system?.uses ?? null }));
    const spent = spentFirstOf(held, "invuln", EffectRegistry);
    if (spent) await applyBatch([I.consumeUse(defender.id, spent.id)], "invuln");
    return { total: 0, negatedBy: "Invuln", breakdown: [] };
  }
  const attack = {
    kind: isNP ? "np" : "skill", component, element: null, pierce, ignoresDefUp, unblockable: true,
    bypassModifiers: { attacker: true, defender: false },
  };
  const options = rollOptionsFor({ attacker, defender, attack });
  const ctx = {
    attacker, defender, board, attack,
    base: { fixedValue: amount },
    multiplier: 1, flatBonus: 0, conditionalMultipliers: [],
    crit: { isCrit: false, chanceUsed: 0 },
    difficulty: board?.difficulty,
    reaction: { kind: "none" },
    totalDamageModifiers: [],
    luckChecks: {},
    rolls: {
      attackMinus: 0,
      negation: await rollNegation(defender, isNP),
      zonPenalty: 0,
      ...(await rollModifierDice([attacker, defender])),
    },
    options,
  };
  const result = computeDamage(ctx);

  // What it touched is spent, as on an Attack's Damage Step: a Dmg Cut charge,
  // and a counted Invuln (the Gyakkou one first).
  const consuming = (ctx.rolls.negation ?? []).filter((n) => n.consumes);
  const stage = (result.breakdown ?? []).find((b) => b.index === 12);
  if (consuming.length > 0 && ((stage?.before?.mag ?? 0) + (stage?.before?.phys ?? 0)) > 0) {
    await applyBatch(consuming.map((n) => I.consumeUse(defender.id, n.consumes)), "damageNegation");
  }
  const invulnTouched = (result.breakdown ?? [])
    .some((b) => (b.contributors ?? []).some((c) => c.source === "invuln" && c.value !== 0));
  if (invulnTouched) {
    const held = [...(unitActor(defender.id)?.effects ?? [])]
      .map((e) => ({ id: e.id, defId: e.system?.defId, uses: e.system?.uses ?? null }));
    const spent = spentFirstOf(held, "invuln", EffectRegistry);
    if (spent) await applyBatch([I.consumeUse(defender.id, spent.id)], "invuln");
  }
  return {
    total: result.flags?.reflected || result.flags?.converted ? 0 : Math.max(0, Math.round(result.total ?? 0)),
    negatedBy: result.flags?.negatedBy ?? null,
    breakdown: result.breakdown ?? [],
  };
}

/**
 * Cancel an Attack from its defender's side, and offer that defender a Counter.
 *
 * Kazıklı Bey's Active 2 (#330 ruling 9): *"the AU's Attack is cancelled, then
 * Vlad can Counter if the enemy Unit is within Range."* No Process opened, so
 * nothing of the Attack lands; the Counter is a Normal Attack, offered only when
 * `counterAvailable` would offer one on a Process between the two.
 *
 * @param {object} args
 * @param {string} args.attackerId the AU
 * @param {object} args.defenderDoc the Unit that cancelled it
 * @param {object} args.canceller the ability that cancelled it
 * @returns {Promise<object>}
 */
async function cancelAttackFrom({ attackerId, defenderDoc, canceller, offerCounter = true }) {
  const attackerDoc = unitActor(attackerId);
  const board = currentBoard();
  await ChatMessage.create({
    content: `<div class="fgt-card"><p>${foundry.utils.escapeHTML(game.i18n.format("FGT.Window.AttackCancelled", {
      name: shownName(attackerDoc, board), ability: canceller.name,
    }))}</p></div>`,
    speaker: publicSpeakerFor(defenderDoc, board),
  });
  await applyBatch([I.log({
    kind: "attack", event: "cancelled", unitId: attackerId, by: defenderDoc.id, abilityId: canceller.id,
  })], "attack:cancelled");

  // Kazikli Bey's *"then Vlad can Counter"*; Disengage offers none (#339).
  if (!offerCounter) return { cancelled: true, processes: [], groupId: null, messageId: null };
  const groupId = foundry.utils.randomID();
  const pseudo = { attackerId, defenderId: defenderDoc.id, attack: {}, counterDepth: 0, groupId };
  if (!counterAvailable(pseudo)) return { cancelled: true, processes: [], groupId: null, messageId: null };
  const answer = await chooseFor(defenderDoc, {
    title: "FGT.Window.CounterTitle",
    hint: game.i18n.format("FGT.Window.CounterHint", {
      name: shownName(defenderDoc, board), target: shownName(attackerDoc, board),
    }),
    count: 1,
    min: 0,
    options: [
      { id: "counter", name: game.i18n.localize("FGT.Window.CounterYes") },
      { id: "skip", name: game.i18n.localize("FGT.Window.CounterNo") },
    ],
  });
  if ((answer ?? [])[0] !== "counter") return { cancelled: true, processes: [], groupId: null, messageId: null };
  const counter = await runCounter({ ...pseudo, counterRedirectId: null });
  return { cancelled: true, counter, processes: [], groupId: null, messageId: null };
}

/**
 * Run the defeat chain for a Unit whose Health was emptied outside a Process.
 *
 * A cancelled Noble Phantasm opens none, so nothing else would notice that its
 * user is now at zero — the reflection and the Instakill would each leave a
 * corpse standing.
 *
 * @param {string} unitId
 * @returns {Promise<void>}
 */
async function resolveEmptiedUnit(unitId) {
  const doc = unitActor(unitId);
  if (!doc) return;
  const unit = unitOf(doc, boardSnapshot());
  if (currentHealth(unit) > 0) return;

  const intents = await resolveDefeatOf(unit, 0, {});
  if (intents.length > 0) await applyBatch(intents, "npCancelled:defeat");
}

/**
 * The card that says how many criteria a declaration met, before any Process opens.
 *
 * An outcome a player must know: the multiplier, the Master's cost and the clock
 * all move with it (#283).
 *
 * @param {object} actor
 * @param {object} ability
 * @param {{met: number, which: number[], total: number}} criteria
 * @returns {Promise<void>}
 */
/**
 * Say an area Attack was aimed where its user sees no Unit (#381).
 *
 * @param {object} actor
 * @param {object|null} ability
 * @param {object|null} closed the finished Process of a use that caught nobody
 * @returns {Promise<void>}
 */
async function postEmptyAim(actor, ability, closed) {
  await ChatMessage.create({
    content: `<p>${game.i18n.format("FGT.Attack.EmptyAim", { ability: ability ? shownAbility(ability) : game.i18n.localize("FGT.Chat.NormalAttack") })}</p>`,
    speaker: publicSpeakerFor(actor),
    ...(closed ? { flags: { fgt: { process: process.serialize(closed) } } } : {}),
  });
}

/**
 * Say which Rank a use was chosen at, and what that Rank sets.
 *
 * @param {object} actor
 * @param {object} ability the ability, as the chosen tier reads
 * @returns {Promise<void>}
 */
async function postChosenTier(actor, ability) {
  const damage = ability.system.damage ?? {};
  await ChatMessage.create({
    content: `<p>${game.i18n.format("FGT.Tier.Chosen", {
      ability: shownAbility(ability),
      rank: shownAbilityRank(ability) ?? "?",
      multiplier: damage.multiplier ?? 1,
      flat: damage.flatBonus ?? 0,
      cooldown: ability.system.cooldown?.max ?? "",
    })}</p>`,
    speaker: publicSpeakerFor(actor),
  });
}

export async function postCriteriaCard(actor, ability, criteria) {
  await ChatMessage.create({
    content: `<p>${criteriaLine((key, data) => game.i18n.format(key, data), { name: shownAbility(ability) }, criteria)}</p>`,
    speaker: publicSpeakerFor(actor),
  });
}

/**
 * The words of that card, from a translator: "Excalibur Proto: criteria met 3 of 6 (1, 5, 6)".
 *
 * @param {(key: string, data: object) => string} t
 * @param {object|null} ability
 * @param {{met: number, which: number[], total: number}} criteria
 * @returns {string}
 */
export function criteriaLine(t, ability, criteria) {
  return t("FGT.Criteria.Line", {
    ability: ability?.name ?? "", met: criteria.met, total: criteria.total, // fgt-name-ok: its caller hands it the public name
    which: criteria.which.length > 0 ? criteria.which.join(", ") : "—",
  });
}
