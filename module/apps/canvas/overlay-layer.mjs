/**
 * @file Persistent board overlays — ZON rings, threat ranges, Master protection.
 * @see docs/20-targeting.md
 *
 * Layer 4. Like the targeting layer, it draws and never decides: every panel it
 * fills came from the pure geometry in L1 and the ZON rules in L2.
 *
 * These are "the difference between a player planning correctly and a player
 * discovering a rule after they have committed" (Ch. 20). The ZON ring in
 * particular exists to prevent the most common mistake in the game — attacking
 * from outside your Master's zone and losing 5d10 for it — which is invisible
 * on an unannotated board because it depends on a radius that is a property of
 * a *pair* and differs per Servant.
 *
 * Unlike the targeting layer this one is always on, so it is driven by hover
 * and selection rather than by a session, and it never captures input.
 */

import * as geo from "../../domain/geometry.mjs";
import { zonStatus, masterOf } from "../../rules/zon.mjs";
import { attackSourceOf } from "../../rules/platforms.mjs";
import { unitOf, currentBoard } from "../../engine/board.mjs";

/** In ZON. */
const OK = 0x44cc88;
/** Outside ZON — the state the ring exists to make visible. */
const BAD = 0xff4444;
/** An enemy's reach. */
const THREAT = 0xffaa33;
/** A Master's protection radius. */
const GUARD = 0x8899ff;

export class OverlayLayer extends foundry.canvas.layers.CanvasLayer {
  /** @inheritdoc */
  static get layerOptions() {
    return Object.assign(super.layerOptions, { name: "fgtOverlays", zIndex: 400 });
  }

  /** @type {PIXI.Graphics|null} */
  #graphics = null;

  /** Text badges, destroyed on each refresh — `Graphics.clear()` misses them. */
  #labels = [];

  /** The token currently hovered, if any. */
  #hovered = null;

  /** @inheritdoc */
  async _draw(options) {
    await super._draw(options);
    this.#graphics = this.addChild(new PIXI.Graphics());
    // Overlays are context, not controls: they must never eat a click meant for
    // a token underneath them.
    this.eventMode = "none";
    this.interactiveChildren = false;
    this.refresh();
  }

  /** @inheritdoc */
  async _tearDown(options) {
    this.#graphics = null;
    this.#hovered = null;
    // The labels are OUR children (`#label` does `this.addChild`), and
    // `super._tearDown` destroys the layer's children -- so every reference in
    // `#labels` is about to dangle. Dropping them here is the whole fix for the
    // error stream described on `refresh` below; not dropping them was the bug.
    this.#labels = [];
    return super._tearDown(options);
  }

  /**
   * Note which token the pointer is over, and redraw.
   * @param {object|null} token a `Token` placeable
   */
  hover(token) {
    if (this.#hovered === token) return;
    this.#hovered = token;
    this.refresh();
  }

  /**
   * Redraw every overlay that currently applies.
   *
   * Cheap enough to do wholesale: the board snapshot is one pass over the
   * placed tokens and the shapes are at most `(2r+1)²` panels with r ≤ 6.
   */
  refresh() {
    if (!this.#graphics || !canvas.ready) return;
    this.#graphics.clear();

    // Text is not part of the Graphics buffer, so `clear()` does not remove it.
    //
    // The list is taken and REPLACED before anything is destroyed, and each
    // label is checked, because this loop used to wedge the whole layer:
    //
    //   - `_tearDown` did not clear `#labels`, so after a canvas redraw the
    //     array held Text objects Foundry had already destroyed with the rest
    //     of the layer's children;
    //   - `PIXI.Text#destroy` nulls `_style` and then reads `_style.off(...)`
    //     on a second call, so destroying one of those threw
    //     "Cannot read properties of null (reading 'off')";
    //   - and because the throw happened BEFORE `this.#labels = []`, the stale
    //     array was never cleared -- so every later refresh threw again, for
    //     ever. Hovering a token, selecting one, or any `fgt.invalidate` each
    //     produced a fresh console error, and the overlays stopped drawing.
    //
    // Clearing first makes the failure self-healing rather than permanent, and
    // the `destroyed` guard means nothing else that disposes of a label behind
    // our back can reintroduce it.
    const stale = this.#labels;
    this.#labels = [];
    for (const label of stale) if (!label.destroyed) label.destroy();

    if (!game.settings.get("fgt", "showOverlays")) return;

    const board = currentBoard();

    for (const token of canvas.tokens?.controlled ?? []) {
      this.#drawZon(token, board);
      this.#drawProtection(token, board);
      this.#drawRevealedPositions(token, board);
    }

    if (this.#hovered && !this.#hovered.controlled) {
      this.#drawThreat(this.#hovered, board);
      this.#drawProtection(this.#hovered, board);
    }

    // Ch. 20's always-on context. These three are drawn without a selection,
    // because they are facts about the board rather than about a unit -- and
    // each is a rule a player would otherwise discover after committing.
    this.#drawPlatforms(board);
    this.#drawGrail(board);
    for (const token of canvas.tokens?.controlled ?? []) this.#drawDecoyPull(token, board);
  }

  /* ── Always-on context (Ch. 20) ───────────────────────────────────── */

  /**
   * Every platform's footprint, with its level.
   *
   * The level badge is the load-bearing half: two platforms at different levels
   * overlap on screen and do not interact, and nothing else on the canvas says
   * so (Ch. 27).
   *
   * @param {object} board
   */
  #drawPlatforms(board) {
    for (const platform of board.units.filter((u) => u.kind === "platform")) {
      if (!platform.panel) continue;
      const footprint = platform.footprint ?? { w: 1, h: 1 };

      this.#graphics.lineStyle(2, 0x8899aa, 0.7);
      this.#graphics.beginFill(0x8899aa, 0.05);
      const origin = this.#panelToPoint(platform.panel);
      const size = canvas.grid.size;
      this.#graphics.drawRect(origin.x, origin.y, size * footprint.w, size * footprint.h);
      this.#graphics.endFill();

      this.#label(origin, `L${platform.level ?? 0}`, 0x8899aa);
    }
  }

  /**
   * The Grail's 2-panel area, once it has materialized.
   *
   * Drawn only when it exists: a ring around nothing would be a permanent
   * reminder of a thing that has not happened. Its colour carries the contest
   * state, because standing in it is only meaningful if you know whether it is
   * being contested (Ch. 29).
   *
   * @param {object} board
   */
  #drawGrail(board) {
    const grail = board.grail ?? null;
    if (!grail?.materialized || !grail.position) return;

    const contested = (grail.contest?.claimants ?? []).length > 1;
    this.#graphics.lineStyle(3, contested ? 0xcc4444 : 0xd4af37, 0.9);
    this.#ring(grail.position, 2, contested ? 0xcc4444 : 0xd4af37, 0.08, board.bounds ?? null);
    this.#cup(grail.position);
  }

  /**
   * The Grail itself, on its panel. The War is won by standing next to it, and the ring alone named an area with nothing
   * in the middle.
   *
   * @param {object} panel
   */
  #cup(panel) {
    const { x, y } = this.#panelToPoint(panel);
    const s = canvas.grid.size;
    const at = (u, v) => [x + (u * s), y + (v * s)];
    const g = this.#graphics;
    g.lineStyle(Math.max(2, s * 0.03), 0x3a2a08, 0.9);
    g.beginFill(0xf2cf66, 0.95);
    // The bowl, the stem and the foot, as one outline.
    g.moveTo(...at(0.24, 0.2));
    g.lineTo(...at(0.76, 0.2));
    g.bezierCurveTo(...at(0.76, 0.46), ...at(0.64, 0.56), ...at(0.545, 0.58));
    g.lineTo(...at(0.545, 0.72));
    g.lineTo(...at(0.68, 0.82));
    g.lineTo(...at(0.32, 0.82));
    g.lineTo(...at(0.455, 0.72));
    g.lineTo(...at(0.455, 0.58));
    g.bezierCurveTo(...at(0.36, 0.56), ...at(0.24, 0.46), ...at(0.24, 0.2));
    g.closePath();
    g.endFill();
    // The mouth, dark, so it reads as a cup from far out.
    g.beginFill(0x5a4210, 0.95);
    g.drawEllipse(...at(0.5, 0.2), s * 0.26, s * 0.06);
    g.endFill();
  }

  /**
   * An arrow from a Decoy'd unit toward what is pulling it.
   *
   * The one overlay that answers "why can I not target what I want to": a Decoy
   * constraint is invisible on the board and silently narrows the legal target
   * set (Ch. 20).
   *
   * @param {object} token
   * @param {object} board
   */
  #drawDecoyPull(token, board) {
    const unit = board.units.find((u) => u.id === token.actor?.id);
    const sourceId = unit?.decoy?.sourceUnitId ?? null;
    if (!sourceId) return;

    const source = board.units.find((u) => u.id === sourceId);
    if (!source?.panel || !unit.panel) return;

    const from = this.#panelToPoint(unit.panel);
    const to = this.#panelToPoint(source.panel);
    const half = canvas.grid.size / 2;

    this.#graphics.lineStyle(3, 0xaa55cc, 0.8);
    this.#graphics.moveTo(from.x + half, from.y + half);
    this.#graphics.lineTo(to.x + half, to.y + half);
  }

  /* ── The ZON ring ───────────────────────────────────────────────────────── */

  /**
   * The selected Servant's own zone, drawn around its **Master**.
   *
   * Around the Master rather than the Servant because that is where the zone
   * is: the Servant is the thing that may be outside it. Red when it is, which
   * is the whole reason to draw it.
   *
   * Selecting the Master instead draws one ring per contracted Servant, since a
   * Master with three classes of Servant has three different radii (Ch. 32).
   *
   * @param {object} token
   * @param {object} board
   */
  #drawZon(token, board) {
    const actor = token.actor;
    if (!actor) return;

    const unit = unitOf(actor, board);

    if (unit.kind === "master") {
      for (const servant of board.units.filter((u) => masterOf(u, board)?.id === unit.id)) {
        const status = zonStatus(servant, board);
        if (status.zon === null) continue;
        this.#ring(status.master.panel, status.zon, status.outside ? BAD : OK, 0.06, board.bounds);
      }
      return;
    }

    const status = zonStatus(unit, board);
    if (status.zon === null) return;
    this.#ring(status.master.panel, status.zon, status.outside ? BAD : OK, 0.08, board.bounds);
  }

  /* ── Revealed positions (Familiar: Doves, Ch. 45) ─────────────────────────── */

  /**
   * A marker at the live panel of every unit carrying `token`'s owner's
   * `revealsEffect` id.
   *
   * "Semiramis can see the position of all Units with the 'Dove' effect on
   * the field, regardless of Fog of War (but the effect does not remove Fog
   * of War for her)" — a dot at a position, drawn only for the token's own
   * controller (this method only ever runs over `canvas.tokens.controlled`),
   * and nothing else about the marked unit: no name, no stats, no vision
   * radius lifted. That is the "does not remove Fog of War" half.
   *
   * @param {object} token
   * @param {object} board
   */
  #drawRevealedPositions(token, board) {
    const unit = board.units.find((u) => u.id === token.actor?.id);
    if (!unit?.revealsEffect) return;

    for (const other of board.units) {
      if (other.id === unit.id || !other.panel) continue;
      if (!(other.effects ?? []).includes(unit.revealsEffect)) continue;

      const { x, y } = this.#panelToPoint(other.panel);
      const size = canvas.grid.size;
      this.#graphics.lineStyle(2, 0xd4af37, 0.9);
      this.#graphics.beginFill(0xd4af37, 0.35);
      this.#graphics.drawCircle(x + size / 2, y + size / 2, size / 5);
      this.#graphics.endFill();
    }
  }

  /* ── Threat range ───────────────────────────────────────────────────────── */

  /**
   * How far a hovered enemy can reach, in the same octagonal shape their attack
   * will actually use — the clipped-corner Range shape, not a square.
   * @param {object} token
   * @param {object} board
   */
  #drawThreat(token, board) {
    const unit = board.units.find((u) => u.id === token.actor?.id);
    if (!unit?.panel) return;
    if (unit.kind !== "servant" && unit.kind !== "summon") return;
    // From where its Normal Attack swings: the mount's whole footprint for a
    // rider whose mount replaces it (#171), once per panel in the union so a
    // panel two discs cover is not tinted twice.
    const swing = attackSourceOf(unit, board);
    const reach = new Map();
    for (const origin of swing.panels) {
      for (const p of geo.attackRangePanels(origin, swing.range ?? 1, board.bounds)) reach.set(geo.key(p), p);
    }
    this.#panels([...reach.values()], THREAT, 0.05);
  }

  /* ── Master protection ──────────────────────────────────────────────────── */

  /**
   * The ring inside which a Servant shields its Master.
   *
   * Drawn only when a Servant is actually standing in it, because the rule is
   * conditional and an unconditional ring would claim a protection that is not
   * there (Ch. 32).
   *
   * @param {object} token
   * @param {object} board
   */
  #drawProtection(token, board) {
    const unit = board.units.find((u) => u.id === token.actor?.id);
    if (unit?.kind !== "master" || !unit.panel) return;

    const guarded = board.units.some(
      (u) => u.kind === "servant" && u.faction === unit.faction && u.canAct !== false &&
        u.panel && geo.chebyshev(u.panel, unit.panel) <= 1,
    );
    if (!guarded) return;
    this.#ring(unit.panel, 1, GUARD, 0.1, board.bounds);
  }

  /* ── Drawing ────────────────────────────────────────────────────────────── */

  /**
   * A filled Chebyshev disc with an emphasised boundary.
   * @param {object} centre
   * @param {number} r
   * @param {number} colour
   * @param {number} alpha
   * @param {object|null} bounds the board's panel bounds, so a zone that runs
   *   off the map is drawn as far as the map goes
   */
  #ring(centre, r, colour, alpha, bounds = null) {
    this.#panels(geo.chebyshevDisc(centre, r, bounds), colour, alpha);
    // The outline is what makes the radius readable at a glance; the fill alone
    // reads as a smudge once two overlays overlap.
    const size = canvas.grid.size;
    const topLeft = canvas.grid.getTopLeftPoint({ i: centre.i - r, j: centre.j - r });
    this.#graphics.lineStyle(2, colour, 0.75);
    this.#graphics.beginFill(0, 0);
    this.#graphics.drawRect(topLeft.x, topLeft.y, size * (2 * r + 1), size * (2 * r + 1));
    this.#graphics.endFill();
  }

  /**
   * A panel's top-left point on the canvas.
   * @param {object} panel
   * @returns {{x: number, y: number}}
   */
  #panelToPoint(panel) {
    return canvas.grid.getTopLeftPoint({ i: panel.i, j: panel.j });
  }

  /**
   * A short text badge.
   *
   * PIXI text objects are children of the layer rather than of the shared
   * `Graphics`, so they are tracked and destroyed on each refresh -- a label
   * left behind would drift over the canvas as a permanent artefact.
   *
   * @param {{x: number, y: number}} at
   * @param {string} text
   * @param {number} colour
   */
  #label(at, text, colour) {
    const label = new PIXI.Text(text, { fontSize: 14, fill: colour, fontFamily: "Signika" });
    label.position.set(at.x + 4, at.y + 4);
    this.#labels.push(this.addChild(label));
  }

  /**
   * @param {object[]} panels
   * @param {number} colour
   * @param {number} alpha
   */
  #panels(panels, colour, alpha) {
    const size = canvas.grid.size;
    this.#graphics.beginFill(colour, alpha);
    this.#graphics.lineStyle(0);
    for (const panel of panels) {
      const { x, y } = canvas.grid.getTopLeftPoint({ i: panel.i, j: panel.j });
      this.#graphics.drawRect(x, y, size, size);
    }
    this.#graphics.endFill();
  }
}

/**
 * Register the layer. Called at `init`, before the canvas is built.
 */
export function registerOverlayLayer() {
  CONFIG.Canvas.layers.fgtOverlays = { layerClass: OverlayLayer, group: "interface" };
}

/**
 * Keep the overlays current.
 *
 * Selection and hover are read directly, because they are pure UI and no rule
 * cares about them. Everything else comes through `fgt.invalidate`, which
 * `engine/invalidation-hooks.mjs` derives from Ch. 08's table — the hand-
 * maintained hook list that used to live here went stale in both directions,
 * refreshing on changes nothing drew and missing ones that mattered.
 */
export function attachOverlays() {
  const refresh = () => canvas.fgtOverlays?.refresh();

  Hooks.on("controlToken", refresh);
  Hooks.on("hoverToken", (token, hovered) => canvas.fgtOverlays?.hover(hovered ? token : null));
  Hooks.on("fgtUnitMoved", refresh);

  // Anything positional, anything that changes Master protection, or a wholesale
  // rebuild. A cooldown tick is none of those and no longer redraws the canvas.
  Hooks.on("fgt.invalidate", (targets) => {
    if (targets.some((t) => DRAWN.has(t.split(":")[0]))) refresh();
  });
}

/** The invalidation targets an overlay actually draws from. */
const DRAWN = new Set(["all", "board", "auraIndex", "zon", "masterProtection", "decoy"]);
