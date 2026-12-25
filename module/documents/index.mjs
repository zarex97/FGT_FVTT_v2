/**
 * @file Document subclasses.
 * @see docs/08-documents-and-derived.md
 *
 * Deliberately thin. Everything interesting lives in `rules/` and `engine/`;
 * these classes exist to project documents into snapshots and to route writes,
 * not to hold logic. No `Actor.prototype` patching anywhere (Ch. 02).
 */

import { snapshotUnit, contributionsOf } from "../rules/snapshot.mjs";
import { applyStatDeltas, writeDerived, restoreModifiable } from "../rules/derived.mjs";

export { FGTCombat } from "./combat.mjs";

/**
 * Unit types whose token must be **linked** to their actor.
 *
 * A Servant, a Master or a platform is ONE unit: its sheet and its token have
 * to be the same document, or a skill resolved from the board writes to a copy
 * the sheet never shows. Foundry defaults `actorLink` to false, and that
 * default cost two separate debugging sessions of "the heal applied and the
 * Health did not change".
 *
 * Summons and civilians are the opposite case, and the reason this is a set
 * rather than a blanket rule: Medea conjures up to six Dragon Tooth Warriors
 * from one statblock, and six linked tokens would share one pool of Health.
 */
const LINKED_TYPES = new Set(["servant", "master", "platform", "structure"]);

export class FGTActor extends Actor {
  /**
   * Link the prototype token for the types that need it.
   *
   * On the DOCUMENT rather than only in the compiled content, because an actor
   * a GM creates by hand is just as much one unit as one imported from a
   * compendium -- and the compiled default does not reach it.
   *
   * An explicit choice in the creation data wins: this is a default, not a
   * policy, and a GM who deliberately wants an unlinked Servant may have one.
   *
   * @inheritdoc
   */
  _preCreate(data, options, user) {
    const result = super._preCreate(data, options, user);
    if (data.prototypeToken?.actorLink === undefined && LINKED_TYPES.has(data.type ?? this.type)) {
      this.updateSource({ prototypeToken: { actorLink: true } });
    }
    return result;
  }

  /**
   * Project this actor into the plain-data snapshot the rules layer consumes.
   * @param {object} [opts]
   * @returns {object}
   */
  toSnapshot(opts = {}) {
    return snapshotUnit(this, opts);
  }

  /** Rule elements collected from every owned item, for the snapshot. */
  get ruleElements() {
    const out = [];
    for (const item of this.items) {
      const sys = item.system ?? {};
      // A Master's own Essence is its Servant's, through the copy (#241).
      if (item.type === "masterEssence" && !sys.grantedBy) continue;
      for (const el of [...(sys.rules ?? []), ...(sys.passiveRules ?? [])]) {
        out.push({ ...el, source: el.source ?? item.name });
      }
    }
    return out;
  }

  /** @inheritdoc */
  prepareBaseData() {
    // BEFORE the model's own derivations, so they run on stored values rather
    // than on what the last preparation left behind. `prepareDerivedData` below
    // writes MOV, Range and the rest in place, and nothing put them back --
    // every preparation therefore applied the same deltas again. See
    // `rules/derived.mjs#restoreModifiable`.
    restoreModifiable(this.system, this._source?.system);
    super.prepareBaseData();
  }

  /** @inheritdoc */
  prepareDerivedData() {
    super.prepareDerivedData();
    // The snapshot reads system.ruleElements; expose the collected list there
    // rather than making every consumer walk the item collection.
    this.system.ruleElements = this.ruleElements;

    // Mad Enhancement's `MOV +2, Range +1` has to be visible on the sheet and
    // to the movement planner, not only inside a damage calculation -- so stat
    // deltas are folded into derived data here, once, and every reader sees the
    // modified number without knowing where it came from.
    const contributions = contributionsOf(this);
    const derived = applyStatDeltas(this.system, contributions.statDeltas);
    writeDerived(this.system, derived);

    // Kept for the sheet's "why is my MOV 6?" tooltip.
    this.system.derivedTrace = derived.trace;
  }
}

export class FGTItem extends Item {}

// An effect's expiry is read in one place, `domain/tick.mjs#expiryReached`; the
// document carries no copy of that comparison (`isExpired` had no caller).
export class FGTEffect extends ActiveEffect {
  /**
   * A Unit held in a Bug Space: *"All effects, durations, and Cooldowns are paused
   * & have no effect"* (#385 reading 31). Every reader of a Unit's Effects asks this.
   * @override
   */
  get isSuppressed() {
    return Boolean(this.parent?.system?.heldIn) || super.isSuppressed;
  }
}



export class FGTCombatant extends Combatant {}

export class FGTToken extends TokenDocument {}

export class FGTScene extends Scene {
  /**
   * A Watcher (`flags.fgt.watcher` on the User) holds no Unit, and Foundry gives
   * a player with none no sight: a black board. So their own client reads the
   * Scene as one without token vision: the whole board, lit. What the rules
   * hide stays hidden, by the reader every player's board asks
   * (`rules/concealment.mjs#hiddenFromViewer`). The stored Scene is untouched.
   *
   * @override
   */
  prepareBaseData() {
    super.prepareBaseData();
    if (game.user?.getFlag("fgt", "watcher")) this.tokenVision = false;
  }
}
