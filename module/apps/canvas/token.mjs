/**
 * @file The Token placeable — which level accepts a click.
 * @see docs/27-platforms-and-levels.md
 *
 * Layer 4 (presentation). One override, for one problem: a platform is a
 * **9×9 token**, and a 9×9 token's hit area covers eighty other panels.
 *
 * `PlaceablesLayer` sorts its children by `elevation → sort → zIndex →
 * insertion order` and PIXI picks the topmost, so the Hanging Gardens at
 * elevation 20 sat above the entire board. Clicking a Servant standing
 * underneath it selected the Gardens; clicking a Servant standing *on* it
 * selected the Gardens as well, because platform and passengers share an
 * elevation and the tie fell through to insertion order — where the platform,
 * created last, won.
 *
 * The second half is fixed by `sort` (`engine/platforms.mjs`), which is the
 * field Foundry provides for exactly that tie. The first half cannot be:
 * `sort` only breaks ties *within* one elevation, and the platform is
 * genuinely above the ground.
 *
 * So the rule is the one levels imply: **you interact with the floor you are
 * looking at.** Foundry already scopes vision and fog exploration that way
 * (`Token#_isVisionSource`, `#_isFogExplorationSource`, both `level !==
 * canvas.level.id → false`) and draws an off-level badge on anything else; it
 * simply never scoped *interaction*.
 */

import { hiddenFromViewer } from "../../rules/concealment.mjs";
import { factions, currentBoard, unitActor } from "../../engine/board.mjs";
import { seesThroughOwnField } from "../../rules/identity.mjs";
import { markSeenBy } from "../../rules/bloodmarks.mjs";
import { disguiseOf, seesTruth } from "../../rules/disguise.mjs";
import { publicIdentityOf } from "../../engine/public-identity.mjs";
import { viewerKnowsIdentity, viewerOpens } from "../../engine/intel.mjs";

/**
 * Units the viewer's own Units see through a field of theirs, rebuilt at most
 * every quarter second: `isVisible` runs per token per refresh, and a board
 * per token per frame would be the whole frame.
 *
 * @type {{at: number, ids: Set<string>}}
 */
let fieldSight = { at: 0, ids: new Set() };

/**
 * Jack's Mist (#185 reading 6): its owner sees every Unit in it, wherever she
 * stands. Foundry's own sight is a radius around the token, so a Unit inside
 * the Mist and outside that radius is shown to the viewers who own her.
 *
 * @returns {Set<string>}
 */
function seenThroughFields() {
  const now = Date.now();
  if (now - fieldSight.at < 250) return fieldSight.ids;
  const ids = new Set();
  const board = currentBoard();
  if ((board.fields ?? []).some((f) => f.isolation?.ownerSeesInside)) {
    const mine = (board.units ?? []).filter((u) => game.actors.get(u.id)?.isOwner);
    for (const target of board.units ?? []) {
      if (mine.some((seer) => seesThroughOwnField(seer, target, board))) ids.add(target.id);
    }
  }
  fieldSight = { at: now, ids };
  return ids;
}

/**
 * The board's Units, for the Bloodmark question, rebuilt at most every quarter
 * second for the same reason as `fieldSight`.
 *
 * @type {{at: number, units: object[]}}
 */
let markSight = { at: 0, units: [] };

/** @returns {object[]} */
function boardUnits() {
  const now = Date.now();
  if (now - markSight.at >= 250) markSight = { at: now, units: currentBoard().units ?? [] };
  return markSight.units;
}

/**
 * Is this a Structure that is seen only from nearby, a Bloodmark?
 *
 * @param {object|null} actor
 * @returns {boolean}
 */
function seenOnlyNearby(actor) {
  return actor?.type === "structure" && Number.isFinite(actor.system?.visibleWithin);
}

/**
 * Drop the cached Units, so the next visibility pass sees a move that just
 * happened rather than the board of a quarter second ago.
 */
export function forgetMarkSight() {
  markSight = { at: 0, units: [] };
}
Hooks.on("fgtMarkSight", forgetMarkSight);

const { Token } = foundry.canvas.placeables;

/**
 * The effect ids an actor is carrying right now.
 *
 * Off the documents rather than off a snapshot: this runs once per token per
 * visibility pass, and `snapshotUnit` assembles a unit's whole contribution set.
 *
 * @param {object} actor
 * @returns {string[]}
 */
/**
 * The look this client is shown for a disguised Unit, or `null`: his owner and
 * the GM see the truth (#253 readings 11-12).
 *
 * @param {object|null} actor
 * @returns {{as: string, name: string, img: string, disposition: number|null}|null}
 */
function shownLook(actor) {
  if (!actor) return null;
  const effectInstances = [...(actor.effects ?? [])]
    .filter((e) => !e.disabled)
    .map((e) => ({ defId: e.system?.defId, params: e.system?.params ?? null }));
  const look = disguiseOf({ effectInstances });
  if (!look) return null;
  const viewer = { isGM: Boolean(game.user?.isGM), isTrueOwner: actor.testUserPermission(game.user, "OWNER") };
  return seesTruth(viewer) ? null : look;
}

function heldEffects(actor) {
  return [...(actor.effects ?? [])]
    .filter((e) => !e.disabled)
    .map((e) => e.system?.defId)
    .filter(Boolean);
}

/** The eight compass points clockwise from north, and their screen angles. */
const HEADINGS = Object.freeze({
  n: -90, ne: -45, e: 0, se: 45, s: 90, sw: 135, w: 180, nw: -135,
});

/**
 * Chevron size as a fraction of the token's smaller edge.
 *
 * Small on purpose. At 0.22 the marker read as a second token rather than as
 * an annotation of the first, and — seated on the edge — its tip escaped the
 * token's own square and collided with the neighbouring panel's art.
 */
const MARKER_SCALE = 0.15;

/** The Faction frame's width as a fraction of a panel. */
const SIDE_SCALE = 0.05;

/**
 * Redraw a Unit's tokens when a Disguise goes on or comes off, on every client:
 * the face is loaded in `_draw`, which nothing else re-runs (#253 reading 12).
 * Idempotent.
 *
 * @returns {void}
 */
export function followDisguises() {
  if (followingDisguises) return;
  followingDisguises = true;
  const redraw = (effect) => {
    if (effect?.system?.defId !== "disguise") return;
    for (const token of effect.parent?.getActiveTokens?.() ?? []) token.renderFlags?.set?.({ redraw: true });
  };
  Hooks.on("createActiveEffect", redraw);
  Hooks.on("deleteActiveEffect", redraw);
}
let followingDisguises = false;

export class FGTToken extends Token {
  /**
   * Whether a click may open what this token shows.
   *
   * @param {object} user
   * @param {PIXI.FederatedEvent} event
   * @returns {boolean}
   * @override
   */
  _canView(user, event) {
    // A Servant or Master the viewer cannot read still answers a double-click:
    // it opens the Dossier, never the sheet (DC.enemy, #401). Foundry's own
    // test asks LIMITED and stopped the click before `_onClickLeft2`.
    if (super._canView(user, event)) return true;
    const actor = this.actor;
    return Boolean(actor && ["servant", "master"].includes(actor.type) && this.layer?.active
      && !this.layer?._draggedToken && !canvas.controls?.ruler?.active);
  }

  /**
   * Double-click: a Unit the viewer does not own opens its Dossier in the Intel
   * window, never the sheet it may not read (DC.enemy, #401). The GM may have it
   * do the same (DC.gm). Everything else is Foundry's.
   *
   * @param {PIXI.FederatedEvent} event
   * @override
   */
  _onClickLeft2(event) {
    const actor = this.actor;
    const gmWants = game.user?.isGM && game.settings.get("fgt", "intelDoubleClickGM");
    if (actor && (!actor.isOwner || gmWants) && ["servant", "master"].includes(actor.type)) {
      event?.stopPropagation?.();
      import("../intel-window.mjs").then(({ openDossierOnDoubleClick }) => {
        if (!openDossierOnDoubleClick(this)) super._onClickLeft2(event);
      });
      return;
    }
    return super._onClickLeft2(event);
  }

  /**
   * Only the level being viewed accepts clicks.
   *
   * Overriding `isInteractable` rather than assigning `eventMode` from a hook
   * is what makes this survive: `PlaceableObject#_refreshState` re-reads this
   * getter and re-assigns `eventMode` on **every** refresh, so a hook-based fix
   * is undone by the next token update. Measured — a fix applied by hand was
   * reverted before the next click landed.
   *
   * A single-level scene is unaffected: every token's `level` is the level
   * being viewed, so this never fires. It costs nothing until a platform
   * exists, which is the only thing that creates a second level.
   *
   * @returns {boolean}
   * @override
   */
  get isInteractable() {
    if (!super.isInteractable) return false;
    // `canvas.level` is null mid-transition; refusing then would make every
    // token briefly unclickable for no reason.
    if (!canvas.level) return true;
    return this.document.level === canvas.level.id;
  }

  /**
   * A concealed Unit is not on the canvas as far as its enemies are concerned.
   *
   * Presence Concealment's clause 1 -- *"this Unit cannot be targeted for an
   * Attack or an enemy Unit's Skill"* -- was enforced in the rules and nowhere
   * on the screen: the token sat in plain sight, with its panel, its facing and
   * its Health bar readable by everyone, so a player simply routed around a
   * Skill they could see was there. Concealment the table can see through is a
   * footnote rather than a Skill (Ch. 46 §46.4-AK).
   *
   * `rules/concealment.mjs#hiddenFromViewer` is the whole decision; this reads
   * the three facts it needs off the world and asks. Not gated on
   * `canvas.level` like the interaction override above: a concealed Unit on
   * another level is hidden for two independent reasons and Foundry's own
   * visibility test already answers the second.
   *
   * A GETTER, not `_isVisible()`. Foundry 14 has no such method -- `isVisible`
   * is a getter on `Token.prototype` and the ray-casting lives in
   * `CanvasVisibility#testVisibility` behind it. Overriding the method that
   * older versions had installs something nothing ever calls, which is a fix
   * that tests green and does nothing on the board.
   *
   * @returns {boolean}
   * @override
   */
  get isVisible() {
    const actor = this.actor;
    // A Bloodmark, per viewer (#188 reading 6): her side always, everyone else
    // from 3 panels. Answered here rather than with the token's `hidden`, which
    // is one value for every client. A mark the GM hid by hand stays hidden.
    if (seenOnlyNearby(actor)) {
      if (this.document.hidden && !game.user?.isGM) return false;
      return markSeenBy(
        {
          factionId: actor.system?.factionId ?? null,
          panel: actor.system?.panel ?? null,
          visibleWithin: actor.system.visibleWithin,
        },
        { userId: game.user?.id ?? null, isGM: Boolean(game.user?.isGM) },
        factions(),
        boardUnits(),
      );
    }
    // A token the GM hid stays hidden: the Mist lends sight, not permission.
    if (!super.isVisible && (this.document.hidden || !(actor && seenThroughFields().has(actor.id)))) return false;

    if (!actor) return true;

    return !hiddenFromViewer(
      { factionId: actor.system?.factionId ?? null, effects: heldEffects(actor) },
      {
        userId: game.user?.id ?? null,
        isGM: Boolean(game.user?.isGM),
        isOwner: actor.testUserPermission(game.user, "OBSERVER"),
        isTrueOwner: actor.testUserPermission(game.user, "OWNER"),
      },
      factions(),
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  The facing marker                                                       */
  /* ------------------------------------------------------------------------ */

  /**
   * The chevron that says which way this unit is facing.
   *
   * `system.facing` decides whether an Attack lands from behind
   * (`engine/attack.mjs`'s `facing` state) and it was **invisible**: the only
   * place it appeared was a dropdown inside the token HUD, which had to be
   * opened one unit at a time. A player could not see the thing the rules were
   * reading, which is the same defect as a stat with no display.
   *
   * Drawn here rather than in the overlay layer because it must follow the
   * token: `OverlayLayer` redraws on selection, hover and invalidation, none of
   * which fire on the tween of a token being dragged.
   *
   * @type {PIXI.Graphics|null}
   */
  #facing = null;

  /**
   * The frame in the colour of the Unit's Faction. Both sides may field the
   * same Servant, and the seven Normal ones are the same seven pictures: two
   * Lancers face to face could not be told apart, nor could either Master.
   *
   * @type {PIXI.Graphics|null}
   */
  #side = null;

  /** @inheritdoc */
  async _draw(options) {
    await super._draw(options);
    // A Disguise, per viewer: the copied Unit's face on this client's mesh.
    // The document is untouched, so every other client keeps its own answer
    // (#253 reading 12).
    const look = shownLook(this.actor);
    // ...or the true portrait, to a viewer whose Faction knows who it is
    // (ID.token, #403): the document keeps its public face for everyone else.
    const knownImg = !look && this.#knownPortrait();
    const img = look?.img || knownImg;
    if (img && this.mesh && !this.mesh.destroyed) {
      const texture = await foundry.canvas.loadTexture(img, { fallback: CONST.DEFAULT_TOKEN });
      if (texture && this.mesh && !this.mesh.destroyed) {
        this.texture = texture;
        this.mesh.texture = texture;
      }
    }
    // After `super`, so the marker is added on top of the mesh rather than
    // being wiped by the redraw that creates it.
    this.#side = this.addChild(new PIXI.Graphics());
    this.#side.eventMode = "none";
    this.#facing = this.addChild(new PIXI.Graphics());
    this.#facing.eventMode = "none";
    this.refreshFacing();
  }

  /** @inheritdoc */
  _refreshNameplate() {
    super._refreshNameplate();
    if (!this.nameplate) return;
    // ...and the copied Unit's name, to everyone the disguise fools.
    const look = shownLook(this.actor);
    if (look?.name) {
      this.nameplate.text = look.name;
      return;
    }
    // The token's own name is the True Name. Its owner and the GM read it;
    // every other viewer reads the name the cards print (asked live
    // 2026-10-25: "when you hover on a non-owned token you see the public name").
    if (this.actor && !game.user?.isGM && !this.actor.isOwner) {
      // fgt-name-ok: the True Name only to a viewer whose Faction knows it (ID.tooltip, #403)
      this.nameplate.text = (viewerKnowsIdentity(this.actor) ? (this.actor.system?.trueName || this.actor.name) : null)
        || publicIdentityOf(this.actor, currentBoard()).name || this.document.name;
    }
  }

  /**
   * The true portrait, for a viewer who knows this Unit but whose token shows
   * its public face; null when the token already shows it, or the viewer does not know.
   *
   * @returns {string|null}
   */
  #knownPortrait() {
    const actor = this.actor;
    if (!actor || actor.type !== "servant" || game.user?.isGM || actor.isOwner) return null;
    if (!actor.img || actor.img === this.document.texture?.src) return null;
    return viewerKnowsIdentity(actor) ? actor.img : null;
  }

  /**
   * A nameplate shown on hover when the token shows none.
   *
   * Every placed Unit is `displayName: NONE`, since the token's name is the
   * True Name; the public one is drawn in `_refreshNameplate`, so hover may
   * show it to every viewer. A mode the GM set by hand is kept.
   *
   * @inheritdoc
   */
  _refreshState() {
    super._refreshState();
    // An enemy's bars are hidden from a viewer whose Faction has not bought its
    // END, and shown as Foundry says once it has (TB.hide, TB.show, #404).
    const actor = this.actor;
    if (this.bars && actor && !game.user?.isGM && !actor.isOwner && ["servant", "master"].includes(actor.type)
      && !viewerOpens(actor.id, "end")) {
      this.bars.visible = false;
    }
    if (!this.nameplate || this.document.displayName !== CONST.TOKEN_DISPLAY_MODES.NONE) return;
    this.nameplate.visible = !this.document.isSecret
      && (this.hover || this.controlled || Boolean(this.layer?.highlightObjects));
  }

  /**
   * The copied Unit's disposition colour, to everyone the disguise fools: an
   * enemy who looks like your ally is outlined as your ally (#253 reading 12).
   *
   * @inheritdoc
   */
  getDispositionColor() {
    const look = shownLook(this.actor);
    if (!look || !Number.isFinite(look.disposition)) return super.getDispositionColor();
    const colors = CONFIG.Canvas.dispositionColors;
    const D = CONST.TOKEN_DISPOSITIONS;
    switch (look.disposition) {
      case D.SECRET: return colors.SECRET;
      case D.HOSTILE: return colors.HOSTILE;
      case D.NEUTRAL: return colors.NEUTRAL;
      case D.FRIENDLY: return colors.FRIENDLY;
      default: return colors.INACTIVE;
    }
  }

  /** @inheritdoc */
  _applyRenderFlags(flags) {
    super._applyRenderFlags(flags);
    // Position and size both move the marker; visibility and state both decide
    // whether it should be seen at all.
    if (flags.refreshPosition || flags.refreshSize || flags.refreshShape
      || flags.refreshVisibility || flags.refreshState) {
      this.refreshFacing();
      this.refreshSide();
    }
  }

  /**
   * Redraw the frame in the Faction's colour, the copied Unit's to everyone a
   * Disguise fools. Public for the reason `refreshFacing` is.
   *
   * @returns {void}
   */
  refreshSide() {
    const g = this.#side;
    if (!g || g.destroyed) return;
    g.clear();
    const look = shownLook(this.actor);
    const seen = look ? unitActor(look.as) : this.actor;
    const color = factions().find((f) => f.id === seen?.system?.factionId)?.color;
    if (!color || !this.visible || !(this.w > 0) || !(this.h > 0)) return;
    const width = Math.max(2, canvas.grid.size * SIDE_SCALE);
    g.lineStyle({ width, color: foundry.utils.Color.from(color), alpha: 0.95, alignment: 0 });
    g.drawRoundedRect(0, 0, this.w, this.h, width * 2);
  }

  /**
   * Redraw the marker from the actor's current `system.facing`.
   *
   * Public because the actor, not the token, owns the field: nothing in
   * Foundry's own render-flag vocabulary fires when `system.facing` changes, so
   * `fgt.mjs` calls this from an `updateActor` hook.
   *
   * @returns {void}
   */
  refreshFacing() {
    const g = this.#facing;
    if (!g || g.destroyed) return;
    g.clear();

    const angle = HEADINGS[this.actor?.system?.facing];
    // `undefined` covers both "no actor" and an actor type with no facing —
    // an unfacing token draws nothing rather than defaulting to north, which
    // would assert a heading the rules are not using.
    if (angle === undefined || !this.visible) return;

    const w = this.w ?? 0;
    const h = this.h ?? 0;
    if (!(w > 0) || !(h > 0)) return;

    const size = Math.min(w, h) * MARKER_SCALE;
    const rad = (angle * Math.PI) / 180;
    // A full chevron of inset, so the TIP lands on the token's own boundary
    // and nothing crosses into the next panel. Insetting by half instead put
    // the point a whole half-chevron outside the square — measured on a 9x9
    // platform and a 1x1 Servant alike.
    const radius = Math.min(w, h) / 2 - size;
    const cx = w / 2 + Math.cos(rad) * radius;
    const cy = h / 2 + Math.sin(rad) * radius;

    const point = (offset, scale) => [
      cx + Math.cos(rad + offset) * size * scale,
      cy + Math.sin(rad + offset) * size * scale,
    ];

    // Dark outline first, so the chevron stays legible over pale artwork.
    g.lineStyle({ width: Math.max(1, size * 0.16), color: 0x0b0a13, alpha: 0.9, alignment: 0.5 });
    g.beginFill(0xc9a227, 0.95);
    g.drawPolygon([
      ...point(0, 1),
      ...point(Math.PI * 0.72, 0.85),
      ...point(Math.PI, 0.28),
      ...point(-Math.PI * 0.72, 0.85),
    ]);
    g.endFill();
  }
}
