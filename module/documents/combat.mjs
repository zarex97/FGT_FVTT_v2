/**
 * @file `FGTCombat` — turns belong to players, not tokens.
 * @see docs/25-turn-order-and-scheduler.md
 *
 * Foundry's Combat is token-based and initiative-driven; F/GT is neither. Each
 * *player* takes a turn, moving up to four Servants and three Masters, and turn
 * order is a `1d100` per faction re-rolled every Round.
 *
 * `globalTurn` is the monotonic index every absolute effect expiry is measured
 * against. It never resets, which is what stops a duration from surviving a
 * round boundary by accident.
 */

import { resolveTurnOrder, computeTurnOrder, factionOfCombatant, carryDelaysForward, applyDelay } from "../engine/turn-order.mjs";
import { factions as rosterFactions, faction as factionById } from "../engine/board.mjs";
import { warRule, OPENING } from "../engine/war.mjs";

export class FGTCombat extends Combat {
  /* ------------------------------------------------------------------------ */
  /*  Combatants are factions                                                  */
  /* ------------------------------------------------------------------------ */

  /**
   * Add a faction to the match.
   *
   * A Combatant here is a **faction**, not a token: turns belong to players
   * (D25.1), and a player moves up to four Servants in one turn rather than
   * getting four turns. Foundry's own "toggle combat state" makes a
   * token-shaped combatant, which is why adding tokens to the tracker appeared
   * to do nothing useful — the turn system had nothing it recognised to read.
   *
   * @param {string} factionId an id from the roster
   * @returns {Promise<object|null>} the created Combatant
   */
  async addFaction(factionId) {
    const faction = factionById(factionId, this);
    if (!faction) {
      ui.notifications.warn(game.i18n.format("FGT.Combat.UnknownFaction", { id: factionId }));
      return null;
    }
    if (this.combatants.some((c) => c.system?.factionId === factionId)) {
      ui.notifications.warn(game.i18n.format("FGT.Combat.AlreadyIn", { name: faction.name }));
      return null;
    }

    const created = await this.createEmbeddedDocuments("Combatant", [{
      type: "player",
      name: faction.name,
      system: { factionId, isGM: false },
    }]);
    return created.shift() ?? null;
  }

  /**
   * Add the GM's slot, which always takes the last turn of the Round.
   * @returns {Promise<object|null>}
   */
  async addGM() {
    if (this.combatants.some((c) => c.system?.isGM)) return null;
    const created = await this.createEmbeddedDocuments("Combatant", [{
      type: "player",
      name: game.i18n.localize("FGT.Combat.GMSlot"),
      system: { factionId: null, isGM: true },
    }]);
    return created.shift() ?? null;
  }

  /**
   * Put every faction in the roster into the match, in one action.
   *
   * The common case by a wide margin: a match is every faction that exists, and
   * making the GM add them one at a time is a tax on the setup they always
   * perform.
   *
   * @param {object} [opts]
   * @param {boolean} [opts.withGM=false] also add the GM's slot
   * @returns {Promise<number>} how many were added
   */
  async syncFactions({ withGM = false } = {}) {
    const present = new Set(this.combatants.map((c) => c.system?.factionId).filter(Boolean));
    // This War's roster, not the one on whatever scene the GM is looking at.
    const missing = rosterFactions(this).filter((f) => !present.has(f.id));

    if (missing.length > 0) {
      await this.createEmbeddedDocuments("Combatant", missing.map((f) => ({
        type: "player",
        name: f.name,
        system: { factionId: f.id, isGM: false },
      })));
    }
    if (withGM) await this.addGM();
    return missing.length;
  }

  /**
   * A player's press is a word, and the Turn ends on the GM's client once every
   * player of the Faction who is there has given theirs (`engine/end-turn.mjs`).
   * Overridden here and not at the button, so a call from anywhere asks too.
   *
   * @inheritdoc
   */
  async nextTurn() {
    if (game.user.isGM) return super.nextTurn();
    const [{ FGTSocket }, { unmetFor }] = await Promise.all([import("../net/socket.mjs"), import("../engine/end-turn.mjs")]);
    try {
      const { unmet } = await FGTSocket.request("endTurn", { combatId: this.id });
      if (unmet.length > 0) ui.notifications.warn(unmetFor(unmet)[0].message);
    } catch (err) {
      const line = ["NO_ACTIVE_GM", "NO_WAR_GM"].includes(err.code) ? game.i18n.localize("FGT.EndTurn.NoGM") : err.message;
      ui.notifications.warn(line);
    }
    return this;
  }

  /** The monotonic turn index absolute expiries are measured against. */
  get globalTurn() {
    return this.system?.globalTurn ?? 0;
  }

  /** How many turns a Round lasts — the ◈ value. */
  get turnsPerRound() {
    return warRule("turnsPerRound", this);
  }

  /**
   * There is no initiative. Turn order is rolled per faction, per Round.
   * @inheritdoc
   */
  _sortCombatants(a, b) {
    // `this` is NOT the Combat here. `setupTurns` sorts with
    // `this.combatants.contents.sort(this._sortCombatants)` — the method is
    // passed unbound, so `Array#sort` invokes it with no receiver and `this` is
    // `undefined`. Core's own implementation never notices because it only ever
    // touches `a` and `b`; reading `this.system` threw on every data
    // preparation, which took `turns` with it and left the tracker empty.
    //
    // The combatants know their Combat, so the order comes from the parent.
    const order = (a?.parent ?? b?.parent)?.system?.turnOrder ?? [];
    const ia = order.indexOf(a?.system?.factionId ?? a?.id);
    const ib = order.indexOf(b?.system?.factionId ?? b?.id);
    if (ia !== ib) return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
    return (a?.name ?? "").localeCompare(b?.name ?? "");
  }

  /**
   * Roll faction turn order for the coming Round.
   *
   * Every Round, not once at setup — an answered question (Ch. 41 Q32) that
   * changes how the game plays, because a faction cannot be locked into last
   * place for the whole match.
   *
   * @returns {Promise<string[]>}
   */
  async rollTurnOrder() {
    // The GM does not roll: its slot is appended last by `computeTurnOrder`.
    const factions = [...new Set(
      this.combatants.filter((c) => !c.system?.isGM).map((c) => c.system?.factionId ?? c.id),
    )];
    const entries = [];
    for (const id of factions) {
      const roll = await new Roll("1d100").evaluate();
      entries.push({ id, roll: roll.total });
    }

    let { order, contested } = resolveTurnOrder(entries, { gmId: null });

    // Ties are re-rolled among the tied factions only, for the contested
    // positions only. Guarded against a pathological run of identical rolls.
    for (let attempt = 0; contested.length > 0 && attempt < 10; attempt++) {
      const group = contested[0];
      const rerolls = [];
      for (const id of group) {
        const roll = await new Roll("1d100").evaluate();
        rerolls.push({ id, roll: roll.total });
      }
      const { breakTie } = await import("../engine/turn-order.mjs");
      const next = breakTie(order, rerolls);
      order = next.order;
      contested = next.stillContested;
    }

    // A Delay declared by a faction that had already taken its Turn applies to
    // THIS Round's opening order (7.8), and is spent there (ruled 2026-10-19,
    // #82). It was carried into `system.delays` and then not applied: the
    // opening order was computed with no delays at all.
    const stored = this.system?.delays ?? {};
    const carried = carryDelaysForward(stored, this.system?.takenThisRound ?? []);
    await this.update({
      "system.baseOrder": order,
      "system.turnOrder": computeTurnOrder(order, carried, [], this.gmFactionId),
      // Spent, every one. Key by key: an update MERGES an object, so writing
      // `{}` over the stored delays removed none of them (found live, #82).
      ...Object.fromEntries(Object.keys(stored).map((id) => [`system.delays.-=${id}`, null])),
      "system.takenThisRound": [],
    });
    return order;
  }

  /**
   * A Turn that moves is opening until its boundary has run, and says so in the
   * same update (`engine/turn-opening.mjs`). The same updates Foundry announces
   * with `combatTurnChange`: one made with `turnEvents: false` runs no boundary.
   *
   * @inheritdoc
   */
  async _preUpdate(changed, options, user) {
    if ((await super._preUpdate(changed, options, user)) === false) return false;
    const moves = ["round", "turn"].some((k) => k in changed && changed[k] !== this[k]);
    if (moves && options.turnEvents !== false && (changed.round ?? this.round) > 0) {
      foundry.utils.setProperty(changed, `flags.fgt.${OPENING}`, true);
    }
  }

  /**
   * Re-derive `turns` when the Round's order is rolled.
   *
   * `_sortCombatants` reads `system.turnOrder` and is right; **nothing ever
   * re-ran it.** Foundry calls `setupTurns` from `_onUpdate` for `round`,
   * `turn` and `combatants` changes only, so an order written into `system`
   * reached the sort no earlier than the next round boundary — and that
   * boundary sorts with the order current *before* the re-roll. Every Round was
   * therefore played in the order rolled for the Round before it, which is the
   * precise thing Ch. 41 Q32 re-rolls every Round to prevent.
   *
   * Found live on the Semiramis audit board (§46.4-BB): `system.turnOrder` read
   * `[faction-1, faction-2, GM]` while `combat.turns` read
   * `[Faction 2, Faction 1, GM]`, and Faction 2 was the one taking the turn.
   *
   * **Here rather than beside the three writers**, for two reasons that only
   * showed up once it was written the other way.
   *
   * 1. *Every client.* `setupTurns` mutates the instance it is called on.
   *    `rollTurnOrder` runs on the active GM alone, so re-sorting there fixed
   *    the order on one screen; a player's client took the `system` change and,
   *    by this defect's own premise, still never re-derived. `_onUpdate` runs
   *    wherever the change lands.
   * 2. *Only at `turn === 0`.* `this.turn` is an **index**, not an identity, so
   *    re-sorting mid-Round moves whoever sits at that index — silently handing
   *    the turn to another faction with no `combatTurnChange`, no budget reset
   *    and no turn-start effects, while the faction that really held it never
   *    gets a turn-end. `markTurnTaken` recomputes the order at every boundary
   *    and `delayFaction` at every declaration; applying either mid-Round is
   *    that bug. The rolled order is written at the top of a Round, where the
   *    index is 0 either way, and that is the one moment applying it is safe.
   *
   * Delay therefore still does not move anybody within the Round it is declared
   * in. That is unchanged behaviour rather than a new hole, and it is filed as
   * its own ticket: `computeTurnOrder` re-applies `system.delays` against a
   * shrinking `pending` list, so a `Delay+1` applied at every boundary would
   * compound into `Delay+N` — the delay has to be spent before it can be
   * applied, which is a rules change and not this fix's to make.
   *
   * @param {object} changed
   * @param {object} options
   * @param {string} userId
   * @returns {void}
   * @inheritdoc
   */
  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (changed?.system?.turnOrder === undefined) return;
    // Mid-Round, only an order that leaves the acting combatant where it is:
    // a Delay moves factions still to come, behind the one acting (#82).
    if ((this.turn ?? 0) !== 0 && !this.#keepsActing()) return;
    this.setupTurns();
    globalThis.ui?.combat?.render?.();
  }

  /**
   * Would re-sorting now leave the combatant whose Turn it is at its index?
   *
   * `this.turn` is an index: a re-sort that moved the acting combatant would
   * hand its Turn to another faction with no boundary.
   *
   * @returns {boolean}
   */
  #keepsActing() {
    const acting = this.combatant?.id ?? null;
    if (!acting) return false;
    const sorted = [...this.combatants.contents].sort(this._sortCombatants);
    return sorted[this.turn]?.id === acting;
  }

  /**
   * Declare `Delay+X` for a faction.
   *
   * Delay is a declaration about the *coming* turns, so it is recomputed
   * against the order rather than written into it: the stored `baseOrder` never
   * changes within a Round, and `turnOrder` is derived from it every time. That
   * is what keeps a delay from compounding each time anything re-renders.
   *
   * A faction that has already acted this Round keeps the entry for the next
   * Round instead of having it applied now (Ch. 25).
   *
   * @param {string} factionId
   * @param {number} positions how many places later to go
   * @returns {Promise<string[]>} the new effective order
   */
  async delayFaction(factionId, positions) {
    const by = Math.max(0, Math.round(positions));
    const taken = new Set(this.system?.takenThisRound ?? []);
    const acting = this.started ? this.actingFactionId : null;
    const current = this.system?.turnOrder?.length
      ? [...this.system.turnOrder]
      : computeTurnOrder(this.system?.baseOrder ?? [], {}, taken, this.gmFactionId);

    // A faction that has taken its Turn, or is taking it, moves next Round: its
    // Delay waits in `system.delays` for the opening order (`rollTurnOrder`).
    if (taken.has(factionId) || factionId === acting) {
      // A `+0` withdraws it: by key, since an update merges the object.
      await this.update(by === 0 ? { [`system.delays.-=${factionId}`]: null } : { [`system.delays.${factionId}`]: by });
      Hooks.callAll("fgtTurnOrderChanged", this, current);
      return current;
    }

    // A faction still to come moves now, once: the Delay is spent on the order
    // as it stands (#82), and never stored to be applied again.
    const frozen = [...taken, ...(acting ? [acting] : [])];
    const order = applyDelay(current, factionId, by, frozen, this.gmFactionId);
    await this.update({ "system.turnOrder": order });
    Hooks.callAll("fgtTurnOrderChanged", this, order);
    return order;
  }

  /**
   * Record that a faction has taken its turn, and re-derive the order.
   *
   * Called by the scheduler at each turn boundary. Marking is what freezes a
   * faction's position: a Delay declared after acting can no longer move it.
   *
   * @param {string|null} factionId
   * @returns {Promise<void>}
   */
  async markTurnTaken(factionId) {
    if (!factionId) return;
    const taken = new Set(this.system?.takenThisRound ?? []);
    if (taken.has(factionId)) return;
    taken.add(factionId);

    // The order is left as it is played: recomputing it from `baseOrder` and
    // the stored delays at every boundary is what compounded a Delay (#82).
    await this.update({ "system.takenThisRound": [...taken] });
  }

  /**
   * The GM's combatant id, which is always last in the order.
   * @returns {string|null}
   */
  get gmFactionId() {
    const gm = this.combatants.find((c) => c.system?.isGM);
    return gm ? (gm.system?.factionId ?? gm.id) : null;
  }

  /**
   * The faction whose turn it is, or `null` before the match has one.
   *
   * Every consumer used to reach for `combat.combatant?.system?.factionId`
   * itself, which is `undefined` when the match has no combatants — and an
   * undefined faction reads as "No Faction" in the HUD, skips the turn-state
   * reset, and files the budget under the key `null`. One accessor, one answer.
   *
   * @returns {string|null}
   */
  get actingFactionId() {
    return factionOfCombatant(this.combatant);
  }

  /** Every faction slot in the match, the GM's excluded. @returns {object[]} */
  get factionCombatants() {
    return this.combatants.filter((c) => !c.system?.isGM);
  }

  /**
   * Which turn of the Round this is, 1-based, and how many there are.
   *
   * Distinct from `system.globalTurn`, which is the monotonic ◈ tick every
   * effect expiry is measured against and keeps counting across Rounds. The HUD
   * showed the tick where a player expected the position, so "Turn 2 of 3"
   * could appear in a two-faction match on Round 1.
   *
   * @returns {{position: number, total: number}}
   */
  get turnPosition() {
    const total = this.turns?.length ?? 0;
    return { position: total === 0 ? 0 : (this.turn ?? 0) + 1, total };
  }

  /**
   * @inheritdoc
   * A match with no factions in it cannot take a turn: `combatant` is
   * undefined, so nothing knows whose budget to reset or whose units to clear.
   * Refusing here — with the fix named — beats starting a combat that silently
   * does nothing on every "next turn".
   */
  async startCombat() {
    if (this.factionCombatants.length === 0) {
      ui.notifications.error(game.i18n.localize("FGT.Combat.NoFactionsInCombat"), { permanent: true });
      return this;
    }
    await super.startCombat();
    await this.rollTurnOrder();
    return this;
  }
}
