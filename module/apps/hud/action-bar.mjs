/**
 * @file The action bar — one persistent panel for the controlled unit.
 * @see docs/34-action-bar.md
 *
 * Layer 4. Replaces the token HUD column, which packed an unbounded number of
 * controls into a container Foundry sizes for about four: Medusa produced
 * twelve and it overflowed. Rows wrap here, so a Servant with three open
 * fields and two modes fits by construction.
 *
 * Thin by design. Every decision it draws comes from `hud/present.mjs`, and
 * every action it dispatches comes from `rules/actions.mjs`; this file knows
 * no rules at all.
 */

import { rowsFor, slotFor, portraitBlock, modeSlotVerdict, slideClearOf } from "./present.mjs";
import { ticksLabel } from "../actor-sheet/present.mjs";
import { availableActions } from "../../rules/actions.mjs";
import { ridingDestinations, ridingRefusal } from "../../rules/movement.mjs";
import { classifyAbility, usageSpecFor, useBudgetKind } from "../../rules/ability-use.mjs";
import { budgetActionFor } from "../../rules/budget.mjs";
import { answersACounter, counterMustCatchAttacker } from "../../rules/counter.mjs";
import { canUseAbility } from "../../rules/costs.mjs";
import { canToggleMode, pricedOnEntry } from "../../rules/modes.mjs";
import { heldNow } from "../../rules/form.mjs";
import { test as testPredicate } from "../../rules/predicate.mjs";
import { rollOptionsFor } from "../../rules/options.mjs";
import { publicNameOf } from "../../rules/identity.mjs";
import { abilityCost, abilityState, abilityNamesOf, resourceBar, groupEffects, remainingTurns } from "../actor-sheet/present.mjs";
import { EffectRegistry } from "../../rules/registry.mjs";
import { paintCircles } from "../ornament.mjs";
import { isClassicUI, uiParts } from "../ui-style.mjs";
import { currentBoard, unitFrom, unitOf, luckOf, gateContext, faction } from "../../engine/board.mjs";
import * as budget from "../../engine/budget.mjs";
import { mayDeactivate, ownTurnOf } from "../../engine/fields.mjs";
import { isQueued } from "../../engine/queued-ends.mjs";
import { abilityKind } from "../../engine/attack-preflight.mjs";
import { mayReshape } from "../../rules/bounded-fields.mjs";
import { deactivatablePlatforms } from "../../rules/platforms.mjs";
import { FACINGS } from "../../domain/enums.mjs";
import { resourceLabel } from "../../domain/resources.mjs";
import { turnContext, TURN_ACTIONS } from "./turn-panel.mjs";
import { paintTurnLine, announceTurn } from "./turn-line.mjs";
import { warRule, currentWar } from "../../engine/war.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Every hook that can change a slot's verdict, and so re-renders the bar.
 *
 * A verdict reads more than its own Unit: the Master's position decides ZON,
 * another Unit's place decides Range and adjacency, a summon arriving or
 * leaving changes who is on the board. The bar listened to its own Unit's
 * documents and to no Unit's token, so Heracles's Nine Lives kept *"Outside the
 * Master's ZON"* after his Master walked back into range, until the token was
 * reselected (#261, three times live). Each hook below names an input a
 * verdict reads; nothing here filters by Unit, because nearly any Unit can be
 * the input.
 */
export const BAR_REFRESH_HOOKS = Object.freeze([
  // the selection
  "controlToken",
  // any Unit's document, and its place on the board (a move is `updateToken`)
  "updateActor", "updateToken", "createToken", "deleteToken",
  // an ability gained or lost while the token stays selected: a Wisdom of Dún
  // Scáith re-pick replaced both copies and the bar kept the old ones (#204)
  "updateItem", "createItem", "deleteItem",
  "createActiveEffect", "updateActiveEffect", "deleteActiveEffect",
  // the War's clock, the Turn's budget, the fields on the board
  "updateCombat", "fgtBudgetChanged", "fgtFieldChanged",
]);

/**
 * The Unit's effects for the bar's strip (#364): each with its picture, its
 * polarity for the corner diamond, and the time it has left.
 *
 * The sheet's own grouping (`groupEffects`), so the strip and the Effects tab
 * cannot disagree on which is a buff.
 *
 * @param {object} snapshot
 * @param {number} turnsPerRound
 * @param {number} tick the clock the bar's context already read
 * @returns {Array<{name: string, img: string|null, polarity: string, left: string}>}
 */
function barEffects(snapshot, turnsPerRound, tick) {
  const groups = groupEffects(snapshot.effectInstances ?? [], (id) => EffectRegistry.get(id), snapshot, { tick, turnsPerRound });
  return [...groups.buffs, ...groups.debuffs, ...groups.statuses].map((row) => {
    const turns = remainingTurns(row.expiry, tick);
    return {
      name: row.name,
      // Foundry's stock icons are no one's art: the glyph stands in for them.
      img: row.img && !row.img.startsWith("icons/svg/") ? row.img : null,
      polarity: row.polarity, // fgt-polarity-ok: the row's polarity, polarityOf's (`groupEffects`)
      // No clock is ∞; a clock running out this Turn is said so, never ∞
      // (a Mermaid Token on its last Turn read "∞" on the strip, #372, live).
      left: turns === null ? "∞" : (turns > 0 ? ticksLabel(turns, turnsPerRound) : game.i18n.localize("FGT.HUD.EndsThisTurn")),
    };
  });
}

export class ActionBar extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "fgt-action-bar",
    // Night on every theme (#364): core's own controls inside follow suit.
    classes: ["fgt", "action-bar", "themed", "theme-dark"],
    position: { width: "auto", height: "auto" },
    window: { frame: false, positioned: false },
    // The turn panel's three controls sit beside the bar's own, because the
    // panel is now this bar's right-hand segment rather than a second window.
    actions: {
      useSlot: ActionBar.onUseSlot,
      ...TURN_ACTIONS,
      // The Intel window, from the bar (WI.open.bar, #401).
      openIntel: async () => {
        const { IntelWindow } = await import("../intel-window.mjs");
        IntelWindow.open();
      },
    },
  };

  static PARTS = {
    body: { template: "systems/fgt/templates/hud/action-bar.hbs" },
  };

  /**
   * The Classic look (#364) is #365's bar: its own template, and the
   * interface's theme rather than Nocturne's forced night.
   *
   * @inheritdoc
   */
  _initializeApplicationOptions(options) {
    const out = super._initializeApplicationOptions(options);
    if (isClassicUI()) out.classes = out.classes.filter((c) => c !== "themed" && c !== "theme-dark");
    return out;
  }

  /** @inheritdoc */
  _configureRenderParts(options) {
    return uiParts(super._configureRenderParts(options));
  }

  /** The controlled token this bar is showing. @type {object|null} */
  token = null;

  /**
   * The Counter this bar is armed for, or `null`.
   *
   * Ch. 21's rung is the one moment a unit may attack outside its own turn, so
   * the bar is armed FOR the player rather than waiting to be found: the token
   * is selected, the bar opens, and the abilities that could answer glow.
   *
   * @type {{messageId: string, requiredTargetId: string}|null}
   */
  counter = null;

  /** The singleton: one selection, one bar. */
  static instance = null;

  /**
   * Show the bar and keep it current.
   *
   * The listener list is the design's §10 verbatim. `fgt.modeToggled` is NOT
   * here: only `engine/concealment.mjs` raises it, and an ordinary toggle
   * writes `system.active`, which surfaces as `updateItem`.
   *
   * @returns {ActionBar}
   */
  static attach() {
    ActionBar.instance ??= new ActionBar();
    const bar = ActionBar.instance;

    // Debounced, and this is not a micro-optimisation. `controlToken` fires
    // TWICE when the selection moves: once for the token being released, with
    // nothing controlled at that instant, and once for the new one. Acting on
    // the first closed the application and the second re-opened it, so every
    // switch played a full fade-out and fade-in. One render at 13ms looked
    // like lag because it was bracketed by two animations.
    //
    // The delay also collapses the cascade: selecting a unit can raise
    // `controlToken`, `updateActor` and `fgtBudgetChanged` in one breath, and
    // each of those used to be its own full render.
    const refresh = foundry.utils.debounce(() => {
      // An ARMED bar belongs to a Counter rung, not to the selection. Closing
      // it because the player clicked empty canvas would lose the prompt they
      // are being asked to answer.
      announceTurn();
      paintTurnLine(!bar.counter && !canvas.tokens?.controlled?.[0]?.actor?.isOwner);
      if (bar.counter) return bar.render({ force: true });

      const controlled = canvas.tokens?.controlled?.[0] ?? null;
      bar.token = controlled?.actor?.isOwner ? controlled : null;
      if (bar.token) bar.render({ force: true });
      else {
        bar.#shown = null;
        if (bar.rendered) bar.close();
      }
    }, 60);

    for (const hook of BAR_REFRESH_HOOKS) Hooks.on(hook, refresh);
    // Foundry selects every token a player owns while the board is drawn, before this listens.
    refresh();

    // The end-of-turn repaint window, raised by the scheduler once the owner
    // has accepted it (`engine/fields.mjs#offerReshape`). Opened here rather
    // than there because the painter is layer 4 and the scheduler is layer 3.
    Hooks.on("fgtOfferReshape", async ({ fieldId, unitId }) => {
      const board = currentBoard();
      const field = (board.fields ?? []).find((f) => f.id === fieldId);
      const target = (board.units ?? []).find((u) => u.id === unitId);
      if (field && target) await reshape(field, target);
    });

    console.log("FGT | Action bar attached");
    return bar;
  }

  /** @inheritdoc */
  async _prepareContext() {
    const token = this.token;
    const actor = token?.actor;
    if (!actor) return { rows: [], portrait: {}, resources: [], turn: await turnContext() };

    // ONE snapshot per render, threaded through every builder — the same
    // discipline `actor-sheet/context.mjs` uses and for the same reason.
    const board = currentBoard();
    // The board's view, one shape for every builder below (Ch. 46: a bare
    // snapshot lacks auras, terrain and ZON).
    const unit = unitOf(actor, board);
    const snapshot = unit;
    const turnsPerRound = warRule("turnsPerRound");
    const openFields = new Set((board.fields ?? []).map((f) => f.id));

    // What the action budget says about each action, BEFORE it is offered.
    //
    // `budget.affordable`'s own docstring has always said this is where it is
    // meant to be called — *"the attack button is disabled with the refusal as
    // its tooltip rather than failing after the click"* — and nothing called
    // it. So a Unit that had already attacked was offered Attack, opened a
    // targeting session that reported `✓ Legal`, confirmed it, and got nothing
    // at all: `engine/attack.mjs` throws, the rejection is logged, and the
    // player is told by no one. Gather is the natural way to meet it, because
    // it spends a Unit's Attack without looking like an attack (§46.4-AW).
    const combat = currentWar() ?? null;
    const afford = (kind, ignoring = []) => {
      if (!combat?.started || !kind) return { ok: true, reason: null };
      try {
        return budget.affordable(combat, unit, kind, { ignoring });
      } catch {
        // A budget that cannot be computed must not withhold the control: a
        // refusal nobody can justify is worse than an ambush.
        return { ok: true, reason: null };
      }
    };

    // An action the budget bills is taken on the Unit's own Turn. A Charm moves
    // the Turn it acts on, as the movement gate reads it. Move stayed lit through
    // the other side's Turn and the drag was refused.
    const acting = combat?.started ? combat.actingFactionId ?? null : null;
    const side = unit?.actingFactionId ?? unit?.factionId ?? null;
    const offTurn = acting && side && acting !== side
      ? { ok: false, reason: game.i18n.format("FGT.HUD.TheirTurn", { faction: faction(acting)?.name ?? acting }) }
      : null;

    const actions = availableActions(snapshot, board).map((a) => {
      // Ch. 21. Armed, the actions row is the Normal Attack and nothing else:
      // it glows, and Move, Gather and the facing dial dim with a reason. The
      // Normal Attack is ALWAYS offered as a Counter and always free, so it is
      // lit even when every ability the unit holds is unaffordable.
      const counter = this.counter ? a.id === "attack" : null;
      // A Counter is free and is offered regardless of the budget — that is the
      // whole of "always offered as a Counter and always free" above — so the
      // budget is only consulted on the unit's own Turn.
      const budgeted = counter === null ? (a.kind && offTurn) || afford(a.kind) : { ok: true, reason: null };
      return {
        ...a,
        counter: counter === true,
        // ...and what the action's own rule refuses (`context.blocked`): a Gather
        // into a full pool was offered lit and refused on the press (#394, live).
        disabled: Boolean(a.disabled) || counter === false || !budgeted.ok || Boolean(a.context?.blocked),
        // A distinct string from the abilities row. Riding Attack IS an attack;
        // what disqualifies it is that it is a MOVE as well, and a Counter is
        // not a chance to move on somebody else's turn. Telling the player it
        // "is not an Attack" would be plainly false and they can see that.
        // The budget's OWN sentence, not a second spelling of it. `canConsume`
        // returns a human reason — "this unit has already attacked this turn" —
        // and passing it through is what keeps the control and the gate from
        // ever disagreeing about why something is unavailable.
        tooltip: counter === true
          ? `${game.i18n.localize(a.label)} — ${game.i18n.localize("FGT.Counter.Available")}`
          : (counter === false
            ? `${game.i18n.localize(a.label)} — ${game.i18n.localize("FGT.Counter.ActionRefused")}`
            : (!budgeted.ok
              ? `${game.i18n.localize(a.label)} — ${budgeted.reason}`
              : a.context?.blocked
                ? `${game.i18n.localize(a.label)} — ${blockedText(a.context)}`
                : game.i18n.localize(a.label))),
      };
    });

    // The Master who pays for a Noble Phantasm. Resolved the same way the
    // SHEET resolves it (`actor-sheet/context.mjs#abilitiesContext`), because
    // this bar was the one caller that did not: `gateContext()` carries the
    // Round gate and the clock but has no unit, so it cannot carry a master,
    // and `canUseAbility` defaults it to `null` -- which reads as a Master
    // with 0 Health and refuses every Master-Health cost there is.
    //
    // Found live: Drake's two Noble Phantasms were greyed with "The Master
    // cannot pay the Health cost" while her Master sat at 250 of 250 and the
    // sheet offered the same abilities happily. It reaches every contracted
    // Servant in the game; it stayed hidden because a Servant with no Master
    // pays nothing, and a Free Servant is what most test boards carry.
    //
    // Exactly the shape of the `round` omission recorded in `gateContext`
    // itself -- same caller, same asymmetry with the sheet, same symptom of a
    // button greyed for ever while the sheet disagreed.
    const master = snapshot.masterId
      ? (board.units.find((u) => u.id === snapshot.masterId) ?? null)
      : null;

    const abilities = [...actor.items]
      .filter((i) => i.type === "ability" || i.type === "noblePhantasm")
      // Siegfried's kit on Sieg is not his until he takes the form (#345).
      .filter((i) => heldNow(actor, i))
      .map((item) => {
        const use = classifyAbility(item);
        if (!use.clickable) return null;
        const entry = (snapshot.abilities ?? []).find((a) => a.id === item.id) ?? {};
        // Same reason as the sheet's: a button that offers what the
        // declaration refuses is a worse affordance than a disabled one.
        // `testPredicate`, or every ability carrying a `kind: "predicate"`
        // requirement is greyed with *"Its conditions are not met right now"*
        // whether they are met or not: without an evaluator that requirement
        // refuses by design (`rules/items.mjs` — *"a gate nobody can answer is
        // not an open gate"*). Ten abilities across five Servants carry one,
        // including Karna's Vasavi Shakti and four of Quetzalcoatl's
        // (Ch. 46 §46.4-AX).
        //
        // `unit`, NOT `snapshot`. The board-derived unit is the one carrying
        // the annotations a predicate asks about — `inHomeBase`, `onPlatform`,
        // `inField` — and a bare `unitSnapshot` has none of them, so
        // `self:inHomeBase` was never emitted and the Hanging Gardens refused
        // while she stood in her Home Base. `unit` already falls back to
        // `snapshot` when the board has no entry for her.
        //
        // `usageSpecFor(item)`, NOT `item.system`: the spec both use paths and
        // the sheet's cards hand the gate. The bar was the third reader and read
        // the raw document, which has `isSpell`, `categorizedAs` and `creates`
        // where the spec had none, so the bar and the declaration disagreed in
        // both directions (#155).
        // A mode that is ON is switched OFF from this slot, which asks the
        // mode's own rules, not the use gate: Tenmōkaikai's slot greyed "The
        // Master cannot pay the Health cost" while it ran, so nothing could end
        // it (#195 reading 14). Switching off costs nothing.
        const ending = use.toggles && Boolean(item.system?.active);
        const useVerdict = () => canUseAbility({
          ability: usageSpecFor(item), unit, master, board, ...gateContext(),
          // Armed for a Counter, which is made on the enemy's Turn by
          // definition: an ability used only "during your Turn" still answers
          // one when it is an Attack (#160).
          isCounter: Boolean(this.counter),
          testPredicate: (p) => testPredicate(p, { options: rollOptionsFor({ attacker: unit }) }),
        });
        // A mode's slot shows what its press would do, either way (#230).
        const toggle = use.toggles ? switchVerdict(item, actor, board, !ending) : null;
        const verdict = toggle
          ? modeSlotVerdict({ ending, toggle, priced: pricedOnEntry(item), use: useVerdict })
          : useVerdict();
        // Not in this War: its other version has the slot (#314). Asked of the
        // gate itself, so the bar hides exactly what a press would refuse.
        if (useVerdict().reason === "notInThisWar") return null;
        const slot = slotFor({
          ...entry,
          img: item.img,
          name: item.name,
          active: Boolean(item.system?.active),
          fieldOpen: openFields.has(entry.contentId ?? item.id),
        }, {
          verdict,
          cost: abilityCost(item.system?.cost, null, snapshot),
          turnsPerRound,
          // A Noble Phantasm of any kind answers a Counter too (§46.4-CK).
          counter: this.counter ? { isAttack: answersACounter(item) } : null,
        });
        // An ability that IS an Attack spends the same budget the Attack slot
        // does, and is refused by the same sentence: Triton's Conch stayed lit
        // after a Riding Attack while the Attack slot beside it greyed, and its
        // targeting opened, offered "Attack", and the declaration threw (#191).
        //
        // ...and one that is NOT an Attack still bills the Turn: a Noble
        // Phantasm costs the Attack damage or not, a Skill its Skill. The bar
        // asked only about Attacks, so Unlimited Blade Works stayed lit after
        // EMIYA attacked and the press refused it (#208). The use path's own
        // kind, through the one helper; a free action and a mode switch bill
        // nothing there either.
        //
        // Each path's own kind: an Attack-shaped ability the attack path bills
        // (`abilityKind`: a damaging Noble Phantasm is `np`, which NP Seal
        // refuses), any other the use path (`useBudgetKind`). Asked as "attack",
        // a damaging NP stayed lit under NP Seal (#209 review). A free action
        // and a mode switch bill nothing on either path.
        const free = Boolean(item.system?.freeAction) || use.toggles;
        const spent = this.counter || ending || free ? { ok: true, reason: null }
          // ...with what never reaches it: Face of the King under Skill Seal was
          // greyed "prevented by Skill Seal" (#362 reading 9, live).
          : afford(budgetActionFor(use.isAttack ? abilityKind(item) : useBudgetKind(item)),
            [...(item.system?.unaffectedBy ?? [])]);
        if (!spent.ok) {
          return {
            ...slot, disabled: true,
            group: use.toggles ? "mode" : (entry.isNP ? "np" : "skill"),
            tooltip: `${item.name} — ${spent.reason}`,
          };
        }
        if (toggle && verdict === toggle && !verdict.ok) return { ...slot, group: "mode", tooltip: verdict.text };
        // A Mode whose End waits for the boundary says so, and a press takes
        // it back (#195 reading 14).
        if (ending && isQueued(item.id)) {
          return {
            ...slot, group: "mode",
            tooltip: game.i18n.format("FGT.HUD.EndQueuedCancel", { name: item.name }),
          };
        }
        return {
          ...slot,
          group: use.toggles ? "mode" : (entry.isNP ? "np" : "skill"),
          // An ability's refusal goes through `abilityState`, the same mapping
          // the sheet's ability cards use, so the two never disagree about why
          // something is unavailable. `FGT.Action.Refusal.*` stays for the
          // ACTION slots, whose reasons come from the engines instead.
          tooltip: counterTooltip(slot, item, verdict, entry, turnsPerRound),
        };
      })
      .filter(Boolean);

    // The Fields row, moved here from the token HUD. Jack's Mist is the first
    // field in the corpus its owner may end at will, and without a control the
    // `deactivation` spec would be one more authored field with no way to
    // reach it. Most fields carry none and get no slot.
    const fields = [];
    for (const field of board.fields ?? []) {
      const name = nameOfField(field, actor);
      if (mayDeactivate(field, actor.id)) {
        // Pressed outside the owner's Turn, it waits for the Turn's end, and the
        // slot says so (#65, ruling 19).
        const queued = isQueued(field.id);
        fields.push({
          id: `end:${field.id}`, name, img: null, icon: "fa-solid fa-circle-xmark",
          cost: null, cooldown: null, ring: null, disabled: queued, reason: queued ? "endQueued" : null,
          tooltip: game.i18n.format(queued ? "FGT.HUD.EndQueued" : "FGT.HUD.EndField", { name }),
        });
      }
      if (mayReshape(field, unit)) {
        fields.push({
          id: `reshape:${field.id}`, name, img: null, icon: "fa-solid fa-pen-nib",
          cost: null, cooldown: null, ring: null, disabled: false, reason: null,
          tooltip: game.i18n.format("FGT.HUD.ReshapeField", { name }),
        });
      }
    }

    // A platform is a Unit, never a field, so the loop above cannot see it: the
    // Quetzalcoatlus and the Golden Hind both author `deactivation: { byOwner }`
    // and nothing reached a player (#141). A mount inside its lockout is shown
    // greyed with the moment it opens, rather than not shown.
    const tick = currentWar()?.system?.globalTurn ?? 0;
    for (const { platform, verdict } of deactivatablePlatforms(unit, board, {
      // Her platforms are hers, so whose Turn it is is asked of her.
      tick, turnsPerRound, ownTurn: ownTurnOf(unit),
    })) {
      const name = platform.name ?? platform.contentId ?? platform.id;
      const queued = isQueued(platform.id);
      fields.push({
        id: `end:${platform.id}`, name, img: null, icon: "fa-solid fa-circle-xmark",
        cost: null, cooldown: null, ring: null,
        disabled: !verdict.ok || queued, reason: queued ? "endQueued" : verdict.ok ? null : verdict.reason,
        tooltip: queued ? game.i18n.format("FGT.HUD.EndQueued", { name })
          : verdict.ok
            ? game.i18n.format("FGT.HUD.EndPlatform", { name })
            : game.i18n.format("FGT.HUD.EndPlatformLocked", {
              name, ticks: ticksLabel(Math.max(0, (verdict.unlocksAt ?? tick) - tick), turnsPerRound),
            }),
      });
    }

    const pins = (game.user.getFlag("fgt", "pins") ?? {})[actor.id] ?? [];

    return {
      portrait: {
        ...portraitBlock(snapshot, {
          img: actor.img,
          defaultImage: actor.system?.defaultImage ?? null,
          publicName: publicNameOf(unit, board, { id: game.user.id }),
          // fgt-name-ok: the bar of the player's own Unit
          trueName: actor.name,
          isOwner: actor.isOwner,
        }),
        // The medal's ring, in the faction's own colour (#364).
        factionColor: faction(actor.system?.factionId)?.color ?? null,
      },
      // What is on the Unit right now, each with its picture and its polarity,
      // where the buttons are (#364).
      effects: barEffects(snapshot, turnsPerRound, tick),
      // `FGT.Resource.*`, which already exist. `FGT.Sheet.Health` is not a key
      // this system has.
      //
      // Each as a gauge (#364). `resourceBar` brings a `label` of its own (the
      // reading), so the localization key is spread over it, not under it.
      resources: [
        { key: "health", label: "FGT.Resource.health", value: snapshot.health, max: actor.system?.health?.max ?? null },
        { key: "agility", label: "FGT.Resource.agility", value: actor.system?.agility?.value ?? 0, max: actor.system?.agility?.max ?? null },
        { key: "luck", label: "FGT.Resource.luck", ...luckOf(board, actor) },
      ].map((r) => ({ ...resourceBar(r), key: r.key, label: r.label })),
      // Ch. 06's pools — EMIYA's Aria, Semiramis's Construction, Scáthach's PRS
      // Tokens. They gate abilities, so a player choosing what to press needs
      // them where the buttons are and not one tab away on the sheet.
      pools: poolsFor(snapshot.resources).map((p) => ({ ...resourceBar(p), label: p.label })),
      // Ch. 21. The banner, and what makes every slot below read as a Counter
      // choice rather than an ordinary one.
      counter: this.counter ? { armed: true } : null,
      rows: rowsFor({ actions, abilities, fields, pins }),
      // FACTION-scoped, while everything above is unit-scoped. Two scopes
      // side by side, which is what BG3 does with end-turn beside the hotbar.
      turn: await turnContext(),
    };
  }

  /**
   * Click a slot: an action, or an ability.
   *
   * A refusal is REPORTED. Every engine here already returns `{ok, reason}`,
   * and swallowing one is how a player concludes the system is broken.
   *
   * @this {ActionBar}
   * @param {PointerEvent} _event
   * @param {HTMLElement} target
   */
  static async onUseSlot(_event, target) {
    const actor = this.token?.actor;
    if (!actor) return;

    // A greyed slot says why and stops (#192). The template greys it with a
    // class, not the `disabled` attribute, so the tooltip still shows on hover,
    // and nothing below asked. A spent budget opened targeting, offered
    // "Attack" and was refused by the engine after the player had committed.
    if (target.classList.contains("fgt-slot--disabled")) {
      ui.notifications.warn(target.dataset.tooltip || game.i18n.localize("FGT.Targeting.Illegal"));
      return;
    }

    const armedRow = target.dataset.row
      || target.closest(".fgt-actionbar__row")?.dataset?.row || "";
    const armedId = target.dataset.slot;

    // Ch. 21. While armed, EVERY click is a Counter declaration: the Normal
    // Attack from the actions row, an ability from any other. The ordinary
    // handlers below are not reached, so a Move or a mode toggle cannot be
    // performed by answering somebody else's attack.
    if (this.counter) {
      const isNormal = armedRow === "actions" && armedId === "attack";
      const item = isNormal ? null : actor.items.get(armedId);
      // An Attack, or a Noble Phantasm of any kind (§46.4-CK).
      if (!isNormal && !(item && answersACounter(item))) {
        ui.notifications.warn(game.i18n.localize("FGT.Counter.NotAnAttack"));
        return;
      }
      return this.declareCounterWith(actor, item);
    }

    // The row is read from the DOM ancestor rather than trusted from the
    // button's own attribute. Both are written, but only the ancestor cannot
    // be silently empty: `{{../row.id}}` rendered as "" under Handlebars block
    // params and this handler returned without a word, which is exactly the
    // silent no-op this bar exists to stop doing.
    const row = target.dataset.row || target.closest(".fgt-actionbar__row")?.dataset?.row || "";
    const id = target.dataset.slot;

    if (row === "actions") {
      const { performAction } = await import("../../engine/actions.mjs");
      const board = currentBoard();
      const entry = availableActions(unitOf(actor, board), board).find((a) => a.id === id);
      if (!entry) return;

      if (id === "facing") return this.turnFacing(actor, 1);

      // A Riding Attack needs a destination first: ask the canvas, then perform
      // it. The slot used to fire `fgtEnterMovement`, a hook nothing listened
      // for, so the ride could be performed from the console only (#113).
      if (id === "ridingAttack") return rideFrom(actor, { context: entry.context });
      // The Storm Border's way out: pick the spot and the turn now, carried out
      // at the next Turn End (#191 reading 5).
      if (id === "resurface") return resurfaceFrom(actor, entry.context);

      const result = await performAction(id, { actor, token: this.token, context: entry.context });
      if (result?.ok === false) ui.notifications.warn(refusalText(result.reason));
      return;
    }

    if (row === "fields") {
      const [what, fieldId] = id.split(":");
      const board = currentBoard();
      // A platform's End slot (#141): a platform is a Unit, so it is never in
      // `board.fields` and the lookup below would return.
      const platform = what === "end"
        ? (board.units ?? []).find((u) => u.id === fieldId && u.kind === "platform")
        : null;
      if (platform) return endPlatform(platform);
      const field = (board.fields ?? []).find((f) => f.id === fieldId);
      if (!field) return;
      if (what === "reshape") return reshape(field, unitFrom(board, actor));
      // Deactivating is what starts a `countFrom: "deactivation"` cooldown, so
      // this must not be a bare Region delete -- the clock would never start.
      //
      // Asked of the GM, who can write what ending a field deletes (its Region,
      // its stone, its summons) and re-checks that it is this Unit's and that its
      // `deactivation` block lets the owner end it now (#130).
      const { FGTSocket } = await import("../../net/socket.mjs");
      try {
        const out = await FGTSocket.request("deactivateField", { actorId: actor.id, fieldId });
        if (out?.ok === false) {
          ui.notifications.warn(game.i18n.format("FGT.Skill.Refused", { name: field.id, reason: out.reason }));
        } else if (out?.queued) {
          ui.notifications.info(game.i18n.format("FGT.HUD.EndQueuedNotice", { name: nameOfField(field, actor) }));
        }
      } catch (err) {
        ui.notifications.error(err.message);
      }
      return;
    }

    const item = actor.items.get(id);
    if (!item) return;
    const { FGTActorSheet } = await import("../index.mjs");
    // Through the sheet's toggle, which asks every rule about WHEN a mode may
    // be switched. A bare write here skipped all of them (#101).
    if (classifyAbility(item).toggles) {
      await FGTActorSheet.toggleMode(actor, item);
      return;
    }
    if (classifyAbility(item).isAttack) await FGTActorSheet.declareAttack(actor, item);
    else await FGTActorSheet.useSkill(actor, item);
  }

  /**
   * Aim a Counter and send it.
   *
   * `requireUnitId` goes into the spec's limits, so an area that misses the
   * attacker is refused **under the cursor** while the player is still aiming
   * rather than after they commit (Ch. 20).
   *
   * Cancelling targeting leaves the bar armed. Declining is a button on the
   * card and is always explicit — a cancelled aim must not spend the rung.
   *
   * @param {object} actor
   * @param {object|null} item null for a Normal Attack
   * @returns {Promise<void>}
   */
  async declareCounterWith(actor, item) {
    const armed = this.counter;
    if (!armed) return;

    const { pickPlacementFor } = await import("../actor-sheet/sheet.mjs");
    const placement = await pickPlacementFor(actor, item, {
      // Not for a Noble Phantasm that touches only its user, which has nobody
      // else to catch (§46.4-CK).
      requireUnitId: counterMustCatchAttacker(item) ? armed.requiredTargetId : null,
      // Ch. 21: the shielded Master is dropped even from an area that covers it.
      excludeUnitIds: armed.excludeUnitIds ?? [],
    });
    if (!placement) return;

    const { FGTSocket } = await import("../../net/socket.mjs");
    try {
      await FGTSocket.request("declareCounter", {
        messageId: armed.messageId,
        respondingUnitId: actor.id,
        abilityId: item?.id ?? null,
        placement,
      });
      ActionBar.disarmCounter();
    } catch (err) {
      ui.notifications.error(err.message);
    }
  }

  /**
   * Arm the bar for a Counter: select the token, open the bar, light it up.
   *
   * @param {object} args
   * @param {object} args.token
   * @param {string} args.messageId
   * @param {string} args.requiredTargetId
   */
  static armForCounter({ token, messageId, requiredTargetId, excludeUnitIds = [] }) {
    const bar = ActionBar.instance;
    if (!bar || !token) return;

    // Already armed for this rung with these terms: nothing to do. Compared on
    // the TERMS and not on the message id alone, which is the bug this comment
    // exists for -- Ch. 21's redirect is decided at the rung and lands on the
    // Process a render LATER than the first arming, so an id-only guard armed
    // the bar at the Master and then refused every correction. The player aimed
    // at a unit the resolution would have refused.
    const same = bar.counter?.messageId === messageId
      && bar.counter?.requiredTargetId === requiredTargetId
      && (bar.counter?.excludeUnitIds ?? []).join() === excludeUnitIds.join();
    if (same) return;

    // Re-select only on the FIRST arming for this rung. Re-controlling the
    // token on every correction would yank the camera while the player is
    // reading their options.
    if (bar.counter?.messageId !== messageId) token.control({ releaseOthers: true });
    bar.token = token;
    bar.counter = { messageId, requiredTargetId, excludeUnitIds };
    bar.render({ force: true });
  }

  /** Put the bar back to normal. Idempotent. */
  static disarmCounter() {
    const bar = ActionBar.instance;
    if (!bar?.counter) return;
    bar.counter = null;
    // Give the bar back to the SELECTION. `armForCounter` above rebinds
    // `bar.token` to whoever is being offered the Counter, and clearing the
    // rung alone left it bound there -- so the bar went on showing that Unit's
    // abilities no matter who the player selected, until some later
    // `controlToken` happened to fire. Found with Kiritsugu selected and the
    // defending Caster's whole kit on his bar.
    const controlled = canvas.tokens?.controlled?.[0] ?? null;
    bar.token = controlled?.actor?.isOwner ? controlled : null;
    if (!bar.token) { if (bar.rendered) bar.close(); return; }
    if (bar.rendered) bar.render({ force: true });
  }

  /**
   * Turn the facing dial.
   *
   * Ch. 34 is explicit that this must **not** end the turn: facing is a
   * correction a player makes while thinking. Left-click turns 45° clockwise
   * and right-click 45° anticlockwise, so any of the eight is at most four
   * clicks away either way.
   *
   * @param {object} actor
   * @param {number} steps
   * @returns {Promise<void>}
   */
  async turnFacing(actor, steps) {
    const current = FACINGS.includes(actor.system?.facing) ? actor.system.facing : "n";
    const next = FACINGS[(FACINGS.indexOf(current) + steps + FACINGS.length) % FACINGS.length];
    const { performAction } = await import("../../engine/actions.mjs");
    await performAction("facing", { actor, context: { facing: next } });
  }

  /**
   * Mount in Foundry's bottom band, above the hotbar (#364).
   *
   * Core appends a frameless application to `<body>`, so the bar was laid over
   * the page by `position: fixed` at 1500px wide: it covered the players list
   * on the left, the hotbar, and the chat input under the sidebar. Inside
   * `#ui-bottom` core's own layout keeps it in the middle column, and it takes
   * `#interface`'s theme, light or dark, with the rest of the interface.
   *
   * @inheritdoc
   */
  async _insertElement(element, options) {
    const bottom = document.getElementById("ui-bottom");
    if (!bottom) return super._insertElement(element, options);
    const existing = document.getElementById(element.id);
    if (existing) return existing.replaceWith(element);
    const hotbar = document.getElementById("hotbar");
    if (hotbar?.parentElement === bottom) hotbar.before(element);
    else bottom.append(element);
  }

  /**
   * The gauges' last readings, per Unit, so a loss can be SHOWN: the fill
   * drops at once and a pale ghost of what was lost drains after it (#364).
   * A re-render draws the bar fresh; without this, a hit would simply be a
   * shorter bar with nothing to say it had just changed.
   *
   * @type {Map<string, Record<string, number>>}
   */
  #lastGauges = new Map();

  /** @inheritdoc */
  _onRender(context, options) {
    super._onRender(context, options);
    paintCircles(this.element);
    this.#animateGauges();
    this.#showUnit();

    for (const el of this.element.querySelectorAll("[data-slot]")) {
      el.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const actor = this.token?.actor;
        if (!actor) return;
        // Right-click on the dial is the other direction; on an ability it
        // pins. The HUD has no context menu of its own, so losing it costs
        // nothing here.
        const elRow = el.dataset.row || el.closest(".fgt-actionbar__row")?.dataset?.row || "";
        if (el.dataset.slot === "facing") return this.turnFacing(actor, -1);
        if (elRow === "actions") return undefined;
        return this.togglePin(actor.id, el.dataset.slot);
      });
    }

    // The facing arrow points where the unit is facing, rotated in place.
    const dial = this.element.querySelector('[data-slot="facing"] .fgt-slot__icon');
    const facing = this.token?.actor?.system?.facing;
    if (dial && FACINGS.includes(facing)) {
      dial.style.transform = `rotate(${FACINGS.indexOf(facing) * 45 - 45}deg)`;
    }
  }

  /** The token the board was last slid for: once per selection, so a player may pan back under the bar. */
  #shown = null;

  /**
   * Slide the board up when the bar opens over the very Unit it is about. The bar takes the foot of the screen, and so
   * does the Home Base of the side that starts there: its player pressed a Unit and saw it vanish.
   */
  #showUnit() {
    const token = this.token;
    if (!canvas.ready || !token || token.id === this.#shown) return;
    // Never under a held button: the panel below the pointer would change, and a drag would land on another.
    const mouse = canvas.currentMouseManager;
    if (mouse && mouse.state > mouse.states.HOVER) {
      window.addEventListener("pointerup", () => setTimeout(() => this.#showUnit(), 50), { once: true });
      return;
    }
    this.#shown = token.id;
    const { width, height } = token.document.getSize();
    const from = canvas.clientCoordinatesFromCanvas(token.document);
    const to = canvas.clientCoordinatesFromCanvas({ x: token.document.x + width, y: token.document.y + height });
    const { scale } = canvas.stage;
    const slide = slideClearOf({ left: from.x, right: to.x, bottom: to.y },
      this.element.getBoundingClientRect(), canvas.grid.size * scale.y);
    if (slide) canvas.animatePan({ x: canvas.stage.pivot.x, y: canvas.stage.pivot.y + (slide / scale.y), duration: 250 });
  }

  /**
   * Drain the ghost of a resource that just fell, and remember every reading.
   * Nothing moves on a render that changed nothing, and nothing moves under
   * reduced motion: the bar is simply drawn at its new value.
   */
  #animateGauges() {
    const id = this.token?.actor?.id;
    if (!id) return;
    const before = this.#lastGauges.get(id) ?? {};
    const now = {};
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const gauge of this.element.querySelectorAll("[data-gauge]")) {
      const key = gauge.dataset.gauge;
      const pct = Number(gauge.dataset.pct);
      now[key] = pct;
      const was = before[key];
      const ghost = gauge.querySelector(".fgt-gauge__ghost");
      if (calm || !ghost || !(was > pct)) continue;
      ghost.style.width = `${was}%`;
      gauge.classList.add("fgt-gauge--hit");
      requestAnimationFrame(() => requestAnimationFrame(() => { ghost.style.width = `${pct}%`; }));
    }
    this.#lastGauges.set(id, now);
  }

  /**
   * Pin or unpin a slot.
   *
   * A USER flag, not actor data: a pin is one player's shortcut, and storing
   * it on the actor would let one player rearrange another's bar and would
   * need a socket to sync. The auto rows always show everything, so a pin can
   * never hide an ability.
   *
   * @param {string} actorId
   * @param {string} abilityId
   * @returns {Promise<void>}
   */
  async togglePin(actorId, abilityId) {
    const all = foundry.utils.deepClone(game.user.getFlag("fgt", "pins") ?? {});
    const current = all[actorId] ?? [];
    all[actorId] = current.includes(abilityId)
      ? current.filter((pinned) => pinned !== abilityId)
      : [...current, abilityId];
    await game.user.setFlag("fgt", "pins", all);
    this.render({ force: true });
  }
}

/**
 * A refusal, in words a player can read.
 *
 * The engines do not agree on what `reason` is. `placeMark` and `gather`
 * return short ids (`alreadyMarked`, `noGatherOwner`) that key a translation;
 * `engine/budget.mjs#affordable` returns a finished English sentence
 * (*"Servant attacks exhausted (2/2)"*). Localizing blindly printed
 * `FGT.Action.Refusal.Servant attacks exhausted (2/2)` on screen, which is
 * worse than either — so a reason with no translation is shown as it stands.
 *
 * @param {string|undefined} reason
 * @returns {string}
 */
function blockedText(context) {
  // A full pool says which and how full, as the press does (`engine/gather.mjs`).
  if (context.blocked === "poolFull" && context.pool) {
    return game.i18n.format("FGT.Gather.Full", {
      resource: resourceLabel(context.pool.resource), value: context.pool.value, max: context.pool.max,
    });
  }
  return refusalText(context.blocked);
}

function refusalText(reason) {
  if (!reason) return game.i18n.localize("FGT.Action.Refusal.unavailable");
  const key = `FGT.Action.Refusal.${reason}`;
  return game.i18n.has(key) ? game.i18n.localize(key) : reason;
}

/**
 * Whether a mode may be switched now, either way, as the use gate's shape:
 * the question its press asks (`FGTActorSheet.toggleMode`), so a lockout greys
 * the slot that would refuse (#230).
 *
 * With the refusal in the sheet's own words (`FGT.Mode.*`): the use gate's
 * mapping has no entry for a mode's reasons, and the slot read
 * "Mad Enhancement — toggleLock" (#195).
 *
 * @param {object} item
 * @param {object} actor
 * @param {object} board the render's board
 * @param {boolean} active the state the press would switch it TO
 * @returns {{ok: boolean, reason: string|null, text: string|null}}
 */
function switchVerdict(item, actor, board, active) {
  const self = unitOf(actor, board);
  const v = canToggleMode(item, self, {
    active,
    tick: currentWar()?.system?.globalTurn ?? 0,
    turnsPerRound: warRule("turnsPerRound"),
    round: currentWar()?.round ?? null,
    ownTurn: ownTurnOf(self),
  });
  if (v.ok) return { ok: true, reason: null, text: null };
  const key = `FGT.Mode.${v.reason}`;
  const text = game.i18n.has(key) ? game.i18n.format(key, { name: item.name, ...(v.detail ?? {}) }) : `${item.name} \u2014 ${v.reason}`;
  return { ok: false, reason: v.reason, text };
}

/* -------------------------------------------------------------------------- */

/**
 * Ride: ask where it ends, then perform it.
 *
 * The one client door to a Riding Attack, shared by the bar's own slot and by
 * an ability that IS one (Troias Tragōidia, routed here by
 * `FGTActorSheet.declareAttack`). The panels offered are
 * `rules/movement.mjs#ridingDestinations`, which asks the same
 * `ridingAttackPath` the engine judges the ride by, so the overlay cannot offer
 * a panel the engine then refuses. Cancelling spends nothing.
 *
 * @param {object} actor
 * @param {object} [args]
 * @param {object|null} [args.ability] the ability that is the ride, if it is one
 * @param {object} [args.context] the registry's context for the action
 * @returns {Promise<void>}
 */
export async function rideFrom(actor, { ability = null, context = {} } = {}) {
  const board = currentBoard();
  const unit = unitFrom(board, actor);
  const reach = ability?.system?.ridingAttack?.distance;
  const panels = ridingDestinations(unit, board, {
    distanceOverride: typeof reach === "number" ? reach : null,
  });
  if (panels.length === 0) {
    // Said with the reason when there is one: a mounted rider is not stuck, she
    // is refused (#114).
    ui.notifications.warn(refusalText(ridingRefusal(unit, board) ?? "noDestinations"));
    return;
  }

  const { pickDestination } = await import("../canvas/targeting-layer.mjs");
  const destination = await pickDestination({
    panels, label: ability?.name ?? game.i18n.localize("FGT.Action.RidingAttack"),
  });
  if (!destination) return;

  // No Skill rides along with a plain ride: no Mana Burst is offered on a
  // Riding Attack (ruled 2026-10-14, #206, taking back #195 reading 4).

  const { performAction } = await import("../../engine/actions.mjs");
  const result = await performAction("ridingAttack", {
    actor,
    context: { ...context, ...(ability ? { abilityId: ability.id } : {}) },
    destination,
  });
  if (result?.ok === false) ui.notifications.warn(refusalText(result.reason));
}

/**
 * Plan where the Storm Border surfaces at the next Turn End, or change or call
 * off the plan already made.
 *
 * Offers only spots that fit at the allowance it will have then, and at a spot
 * only the orientations that fit, from `engine/dimension.mjs#landingOptions`.
 * Sent to the GM, who writes the plan and checks it again. Cancelling spends
 * nothing.
 *
 * @param {object} actor Nemo
 * @param {{platformId: string, plan: object|null}} context
 * @returns {Promise<void>}
 */
async function resurfaceFrom(actor, context) {
  const { ChoiceDialog } = await import("../choice-dialog.mjs");
  const { performAction } = await import("../../engine/actions.mjs");
  const send = async (plan) => {
    try {
      const out = await performAction("resurface", { actor, context, plan });
      if (out?.ok === false) {
        ui.notifications.warn(game.i18n.localize(`FGT.Dimension.Reason.${out.reason}`));
        return false;
      }
      return true;
    } catch (err) {
      ui.notifications.warn(err.message);
      return false;
    }
  };

  if (context.plan) {
    const [choice] = (await ChoiceDialog.pick({
      title: game.i18n.localize("FGT.Action.Resurface"),
      hint: game.i18n.format("FGT.Dimension.PlannedHint", { i: context.plan.at.i, j: context.plan.at.j }),
      count: 1,
      options: [
        { id: "redo", name: game.i18n.localize("FGT.Dimension.Redo") },
        { id: "cancel", name: game.i18n.localize("FGT.Dimension.CallOff") },
      ],
    })) ?? [];
    if (!choice) return;
    if (choice === "cancel") {
      if (await send(null)) ui.notifications.info(game.i18n.localize("FGT.Dimension.CalledOffNotice"));
      return;
    }
  }

  const board = currentBoard();
  const dimension = (board.dimensions ?? []).find((d) => d.id === context.platformId);
  if (!dimension) return;
  const { landingOptions } = await import("../../engine/dimension.mjs");
  const options = landingOptions(dimension, board, {
    now: currentWar()?.system?.globalTurn ?? 0, turnsPerRound: warRule("turnsPerRound"),
  });
  if (options.length === 0) {
    ui.notifications.warn(game.i18n.localize("FGT.Dimension.Reason.noRoom"));
    return;
  }

  const { pickDestination } = await import("../canvas/targeting-layer.mjs");
  const at = await pickDestination({
    panels: options.map((o) => o.at), label: game.i18n.localize("FGT.Dimension.PickCentre"),
    hint: game.i18n.localize("FGT.Dimension.PickCentreHint"),
  });
  if (!at) return;
  const fits = options.find((o) => o.at.i === at.i && o.at.j === at.j)?.orientations ?? [];
  if (fits.length === 0) return;

  let orientation = fits[0];
  if (fits.length > 1) {
    const [picked] = (await ChoiceDialog.pick({
      title: game.i18n.localize("FGT.Dimension.OrientationTitle"),
      hint: game.i18n.localize("FGT.Dimension.OrientationHint"),
      count: 1,
      options: fits.map((o) => ({ id: o, name: game.i18n.localize(`FGT.Dimension.Orientation.${o}`) })),
    })) ?? [];
    if (!picked) return;
    orientation = picked;
  }

  if (await send({ at, orientation })) {
    ui.notifications.info(game.i18n.format("FGT.Dimension.PlannedNotice", { i: at.i, j: at.j }));
  }
}

/**
 * End a platform its unit owns.
 *
 * Asked of the GM through the typed `deactivatePlatform` operation, because
 * ending one deletes a Scene Level, a Token and an Actor and a player may do
 * none of them; the GM re-checks the lockout, so the greyed slot is not the
 * only thing holding it.
 *
 * @param {object} platform the platform's snapshot
 * @returns {Promise<void>}
 */
async function endPlatform(platform) {
  const { FGTSocket } = await import("../../net/socket.mjs");
  try {
    const out = await FGTSocket.request("deactivatePlatform", { platformId: platform.id });
    if (out?.ok === false) ui.notifications.warn(refusalText(out.reason));
    else if (out?.queued) {
      ui.notifications.info(game.i18n.format("FGT.HUD.EndQueuedNotice", { name: platform.name ?? platform.id }));
    }
  } catch (err) {
    ui.notifications.warn(err.message);
  }
}

/**
 * Open the painter for a field, and commit what comes back.
 *
 * A cancelled session resolves `null` and writes nothing — including the
 * once-per-Turn flag, so backing out of the painter does not spend the window.
 *
 * Moved here from the token HUD unchanged.
 *
 * @param {object} field
 * @param {object} unit the owner's snapshot
 * @returns {Promise<void>}
 */
async function reshape(field, unit) {
  const { pickPaint } = await import("../canvas/targeting-layer.mjs");
  const panels = await pickPaint({
    anchor: unit.panel,
    maxPanels: field.geometry?.maxPanels ?? 25,
    maxDistance: field.geometry?.maxDistance ?? 4,
    initial: field.panels ?? [],
  });
  if (!panels) return;

  const { repaintField } = await import("../../engine/fields.mjs");
  const verdict = await repaintField(field.id, panels);
  // Named, not swallowed: the painter refuses illegal panels as you draw, so a
  // refusal here means something moved between drawing and committing.
  if (!verdict.ok) ui.notifications.warn(game.i18n.localize(`FGT.Paint.${verdict.reason}`));
}

/**
 * Why an ability is unavailable, in the sheet's own words.
 *
 * `abilityState` is what the ability cards already use, so routing through it
 * means the bar and the sheet cannot describe the same refusal differently. A
 * reason with no translation falls back to the reason itself rather than
 * printing `FGT.Ability.Refused.withinPlatformCentre` at a player.
 *
 * @param {{ok: boolean, reason?: string}} verdict
 * @param {object} entry the snapshot's ability entry
 * @param {number} turnsPerRound
 * @returns {string}
 */
function abilityRefusal(verdict, entry, turnsPerRound, actor = null) {
  if (verdict?.ok === false) {
    const state = abilityState(verdict, { turnsPerRound, nameOf: abilityNamesOf(actor) });
    if (game.i18n.has(state.label)) return game.i18n.format(state.label, state.detail ?? {});
    return verdict.reason ?? game.i18n.localize("FGT.Action.Refusal.unavailable");
  }
  // Not refused, so the only thing left that disables a slot is its cooldown.
  const remaining = entry?.cooldownRemaining ?? 0;
  return game.i18n.format("FGT.Ability.Cooldown", {
    remaining, ticks: ticksLabel(remaining, turnsPerRound),
  });
}

/**
 * Ch. 06's pools, labelled for a reader.
 *
 * `FGT.Pool.<key>` when a translation exists, and the camelCase key split into
 * words when it does not — so a pool a future Servant introduces shows as
 * "Some New Pool" rather than as `someNewPool`, and never as nothing.
 *
 * @param {Record<string, {value: number, max: number|null}>} resources
 * @returns {Array<{key: string, label: string, value: number, max: number|null}>}
 */
function poolsFor(resources) {
  return Object.entries(resources ?? {}).map(([key, pool]) => {
    const translation = `FGT.Pool.${key}`;
    return {
      key,
      label: game.i18n.has(translation) ? game.i18n.localize(translation) : resourceLabel(key),
      value: pool?.value ?? 0,
      max: pool?.max ?? null,
    };
  });
}



/**
 * The ability's own name, so the slot says what it will close rather than
 * naming a content id.
 *
 * @param {object} field
 * @param {object} actor
 * @returns {string}
 */
function nameOfField(field, actor) {
  const item = actor.items.find((i) => i.system?.contentId === field.id);
  return item?.name ?? field.id;
}

/**
 * What a slot's tooltip says, armed or not.
 *
 * Three cases, and the middle one is the point: an ability that *could* answer
 * says so, an ability that could not says why, and everything else keeps the
 * refusal it always had. "Not an Attack" is a different fact from "you cannot
 * afford this", and a player deciding whether to counter needs to tell them
 * apart.
 *
 * @param {object} slot
 * @param {object} item
 * @param {object} verdict
 * @param {object} entry
 * @param {number} turnsPerRound
 * @returns {string}
 */
function counterTooltip(slot, item, verdict, entry, turnsPerRound) {
  if (slot.counter && !slot.disabled) {
    return `${item.name} \u2014 ${game.i18n.localize("FGT.Counter.Available")}`;
  }
  if (slot.reason === "notAnAttack") {
    return `${item.name} \u2014 ${game.i18n.localize("FGT.Counter.NotAnAttack")}`;
  }
  // Live on its Cooldown, at a price: say both (#230).
  if (slot.overCooldown && slot.cooldown) {
    return `${item.name} \u2014 ${game.i18n.format("FGT.Ability.OverCooldown", {
      ticks: slot.cooldown.label, amount: slot.overCooldown.amount,
    })}`;
  }
  return slot.disabled
    ? `${item.name} \u2014 ${abilityRefusal(verdict, entry, turnsPerRound, item.parent)}`
    : item.name;
}
