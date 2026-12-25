/**
 * @file The targeting canvas layer — it draws, and never decides.
 * @see docs/20-targeting.md
 *
 * Layer 4. Every panel it fills and every token it outlines came from
 * `legalPlacements`, which is pure and lives in L2. Nothing here knows what a
 * Range is, what an anchor is, or why a placement is illegal — it asks, and
 * paints the answer.
 *
 * Five interactions (D28.2, D28.4). The first four share one function; the
 * fifth is its own, because it has no anchor to place and no shape to resolve:
 *
 * | Anchor | Mode | Interaction |
 * |---|---|---|
 * | `selfEdgeAdjacent` | A | four ghosts at once, one click |
 * | `withinRange`      | B | free placement inside a dimmed range overlay |
 * | `targetUnit`       | C | unit picker |
 * | anything else      | D | resolves with nothing to ask |
 * | freeform field     | E | drag to paint, shift-drag to erase, live cap and leash |
 *
 * Mode A is the important one. Showing all four legal directions
 * simultaneously, tinted by legality, replaces the prototype's
 * spawn-preview-confirm-redo loop with a single click and requires the player
 * to know no rules at all.
 */

import { legalPlacements, validate, unitsShown } from "../../rules/targeting/resolve.mjs";
import { presentVerdict, needsHardConfirm } from "../../rules/legality.mjs";
import { TargetingHUD } from "./targeting-hud.mjs";
import { showArea, discardArea } from "./target-region.mjs";
import { reviewTargets, REAIM } from "./target-review.mjs";
import { faction as factionById } from "../../engine/board.mjs";
import { chebyshev } from "../../domain/geometry.mjs";
import { shownName } from "../../engine/public-identity.mjs";
import { nearestFirst, optionsShown } from "./seen-here.mjs";
import { sessionKey } from "./session-keys.mjs";

const LEGAL = 0x4488ff;
const ILLEGAL = 0xff4444;
/** A picker's answer to a click that should leave the session open. */
const KEEP = Symbol("keep aiming");

export class TargetingLayer extends foundry.canvas.layers.InteractionLayer {
  /** @inheritdoc */
  static get layerOptions() {
    return Object.assign(super.layerOptions, { name: "fgtTargeting", zIndex: 500 });
  }

  /** The graphics the current session has drawn. */
  #graphics = null;

  /** The in-flight session, or `null` when nothing is being targeted. */
  #session = null;

  /**
   * The layer that was active before a session took the canvas, or `null` when
   * none was. `#takeCanvas` writes it and `#handCanvasBack` reads it.
   *
   * Instance state rather than a local of each session, because a second
   * session can open over a live one: the second's `#cancel()` ends the first,
   * and by the time the second asks "what was active?" the answer is this layer.
   * Remembering only the layer that was active *before* any session took the
   * canvas is what lets the last session out put it back where it found it.
   * @type {foundry.canvas.layers.InteractionLayer|null}
   */
  #previousLayer = null;

  /**
   * The tokens selected before a session took the canvas: leaving the token
   * layer releases them, and the action bar with its End Turn went with them.
   * @type {string[]}
   */
  #selected = [];

  /** Counts the sessions that have taken the canvas; the newest one owns it. */
  #claim = 0;

  /** @inheritdoc */
  async _draw(options) {
    await super._draw(options);
    this.#graphics = this.addChild(new PIXI.Graphics());
  }

  /** @inheritdoc */
  async _tearDown(options) {
    this.#cancel();
    return super._tearDown(options);
  }


  /**
   * Mode E — paint a freeform footprint.
   *
   * The fifth interaction, and the first outside Ch. 20's targeting grammar:
   * there is no anchor to place and no shape to resolve, only a set of panels a
   * player draws. Ch. 28 has called it "targeting mode E" since it was written
   * and listed it as not built.
   *
   * Legality is **drawn, not enforced afterwards** — a panel outside the leash
   * renders in the illegal tint and refuses paint, so nothing is composed that
   * will be rejected at commit. The layer still decides nothing: the verdict is
   * `rules/bounded-fields.mjs#legalRepaint`, and the GM checks it again.
   *
   * @param {object} args
   * @param {{i: number, j: number}} args.anchor the owner's panel; the leash is measured from it
   * @param {number} args.maxPanels
   * @param {number} args.maxDistance
   * @param {Array<{i: number, j: number}>} [args.initial] the current footprint
   * @returns {Promise<Array<{i: number, j: number}>|null>} panels, or null on cancel
   */
  async paintPanels({ anchor, maxPanels, maxDistance, initial = [] }) {
    this.#cancel();
    const claim = this.#takeCanvas();

    const key = (p) => `${p.i},${p.j}`;
    const painted = new Map(initial.map((p) => [key(p), { i: p.i, j: p.j }]));
    const legal = (p) => chebyshev(p, anchor) <= maxDistance;

    const hud = new TargetingHUD({ label: `${painted.size}/${maxPanels}` });
    const redraw = () => {
      this.#graphics.clear();
      // Illegal panels first and underneath, so a painted panel that has since
      // become illegal (the anchor moved) still reads as painted.
      this.#drawPanels([...painted.values()].filter((p) => !legal(p)), ILLEGAL, 0.35);
      this.#drawPanels([...painted.values()].filter(legal), LEGAL, 0.3);
      hud.setLabel(`${painted.size}/${maxPanels}`, game.i18n.localize("FGT.Paint.Keys"));
    };

    announce(game.i18n.localize("FGT.Paint.Announce"), "E");

    try {
      return await this.#runPaint({ painted, legal, maxPanels, key, redraw });
    } finally {
      hud.close();
      this.#graphics?.clear();
      this.#handCanvasBack(claim);
    }
  }

  /**
   * The pointer loop for mode E.
   *
   * A stroke paints or erases **uniformly**, decided by whether `shift` was
   * held when it started. Deciding per-panel instead would let a stroke that
   * crosses its own path toggle a panel back off, which makes a long drag
   * unpredictable.
   *
   * @param {object} ctx
   * @returns {Promise<Array<{i: number, j: number}>|null>}
   */
  #runPaint({ painted, legal, maxPanels, key, redraw }) {
    return new Promise((resolve) => {
      let stroke = null;

      // `event.data.getLocalPosition` -- the same call every other mode makes
      // (`#await`), so all five read the pointer one way.
      const panelAt = (event) => {
        const offset = canvas.grid.getOffset(event.data.getLocalPosition(canvas.stage));
        return { i: offset.i, j: offset.j };
      };

      const apply = (panel) => {
        const k = key(panel);
        if (stroke === "erase") painted.delete(k);
        // The cap is checked against panels not already down, so dragging back
        // over your own work at 25/25 does not read as an overflow.
        else if (legal(panel) && (painted.has(k) || painted.size < maxPanels)) {
          painted.set(k, panel);
        }
        redraw();
      };

      const onDown = (event) => {
        // `event.shiftKey` directly. A PIXI 7 federated event sets `data` to
        // ITSELF and `originalEvent` to the federated event it came from -- not
        // to the DOM event -- so `data.originalEvent.shiftKey` is undefined and
        // every stroke read as paint. Measured with a real shift-drag: the
        // count sat at 25/25 because the stroke was repainting panels that were
        // already down.
        stroke = event.shiftKey ? "erase" : "paint";
        apply(panelAt(event));
      };
      const onMove = (event) => { if (stroke) apply(panelAt(event)); };
      const onUp = () => { stroke = null; };
      // Right-click cancels, as it does in every other mode. Without it the
      // announced controls would be true of four interactions and not the fifth.
      const onRight = () => finish(null);

      const finish = (result) => {
        canvas.stage.off("pointerdown", onDown);
        canvas.stage.off("pointermove", onMove);
        canvas.stage.off("pointerup", onUp);
        canvas.stage.off("pointerupoutside", onUp);
        canvas.stage.off("rightdown", onRight);
        window.removeEventListener("keydown", onKey, true);
        this.#session = null;
        resolve(result);
      };

      function onKey(event) {
        const pressed = sessionKey(event);
        if (pressed === "Escape") finish(null);
        if (pressed === "Enter") finish([...painted.values()]);
      }

      canvas.stage.on("pointerdown", onDown);
      canvas.stage.on("pointermove", onMove);
      canvas.stage.on("pointerup", onUp);
      // A pointer released off the canvas still ends the stroke; without this
      // the next hover would keep painting with no button held.
      canvas.stage.on("pointerupoutside", onUp);
      canvas.stage.on("rightdown", onRight);
      // Registered like every other session, so `#cancel()` can end this one --
      // otherwise a second targeting session opened over a live paint would
      // leave both listening.
      this.#session = { finish };
      // Capture phase, so Foundry's own Escape handling does not close the
      // session before this sees it.
      window.addEventListener("keydown", onKey, true);
      redraw();
    });
  }

  /**
   * Run a targeting session and resolve with the player's placement.
   *
   * Resolves with `null` when the player cancels, which callers must treat as
   * "do nothing" rather than as an error — a cancelled targeting is the most
   * common outcome of opening one.
   *
   * @param {object} args
   * @param {object} args.spec a `TargetSpec`
   * @param {object} args.caster the caster's unit snapshot
   * @param {object} args.board the board snapshot
   * @param {object} [args.preview] `{label, damageFor}` for the HUD
   * @returns {Promise<object|null>} the chosen placement
   */
  async pick({ spec, caster, board, preview = {} }) {
    this.#cancel();
    const claim = this.#takeCanvas();

    const options = legalPlacements(spec, caster, board);
    const hud = new TargetingHUD({ label: preview.label, damageFor: preview.damageFor });

    const mode = spec.anchor?.kind ?? "self";
    const label = preview.label ?? game.i18n.localize("FGT.Chat.NormalAttack");
    // Say what the controls are before taking over the canvas. A player who is
    // not told that Tab cycles and Escape cancels reasonably concludes the
    // system has hung.
    announce(label, mode);

    // Every area ever put on the board this session, not only the one that
    // survived: a player who re-aims three times has drawn three, and all three
    // are discarded together.
    const placed = [];

    try {
      // Aim, look at who it caught, and go back to aiming if that was not what
      // was meant. Re-placing is how the area is moved, so there is no second
      // set of controls and nothing is left on the board while the dialog is up.
      for (;;) {
        const placement = await this.#run(mode, { spec, caster, board, options, hud });
        if (!placement) return null;

        const resolved = validate(spec, caster, board, placement).resolved;

        // The area goes on the scene as a real grid-shape Region once a
        // placement is committed -- not on every pointer move, which is what
        // made documents the wrong tool for the aiming itself.
        const regionId = await showArea(resolved.panels, {
          name: label,
          color: factionColor(caster),
        });
        if (regionId) placed.push(regionId);

        const chosen = await this.#confirm({ resolved, label, preview, mode, spec });
        if (chosen === REAIM) continue;
        if (chosen === null) return null;

        // The resolution is the truth about who is being attacked; Foundry's own
        // target set is told about it so the rest of the world agrees (D28.8).
        // For a choice the player has just made, the pool is the candidates.
        mirrorTargets(unitsShown(resolved).filter((u) => chosen.includes(u.unitId)));
        return { ...placement, chosenIds: chosen };
      }
    } finally {
      // Runs before the attack resolves, so the area is gone by the time the
      // chat card exists.
      await Promise.all(placed.map(discardArea));
      this.#cancel();
      hud.close();
      this.#handCanvasBack(claim);
    }
  }

  /**
   * The confirmation step, or a straight pass when it is switched off.
   *
   * A per-client setting: one player wanting to confirm every attack should not
   * impose a dialog on a table that does not.
   *
   * @param {object} args
   * @returns {Promise<string[]|symbol|null>}
   */
  async #confirm({ resolved, label, preview, mode, spec }) {
    // A choice still owed is asked whatever the setting says: with the review
    // off there is nobody to pick for the player, and sending `resolved.units`
    // -- empty for a `chosen` selection -- is what made 23 abilities unusable
    // from the interface (#129). One candidate never gets here (`validate`
    // has settled it).
    if (!resolved.needsChoice && !game.settings.get("fgt", "targetingReview")) {
      return resolved.units.map((u) => u.unitId);
    }
    const count = spec?.selection?.count;
    return reviewTargets({
      resolved,
      label,
      max: typeof count === "number" ? count : Infinity,
      damageFor: preview.damageFor ?? null,
      isAttack: preview.isAttack ?? true,
      // An anchor that resolves without a choice has nowhere else to be put, so
      // offering a button that visibly does nothing is worse than not offering
      // one.
      canReaim: mode === "selfEdgeAdjacent" || mode === "withinRange" || mode === "targetUnit" || mode === "fieldEdge",
    });
  }

  /**
   * Dispatch to the interaction this anchor calls for.
   * @param {string} mode
   * @param {object} args
   * @returns {Promise<object|null>}
   */
  async #run(mode, { spec, caster, board, options, hud }) {
    switch (mode) {
      case "selfEdgeAdjacent": return this.#directionPicker(options, hud);
      case "withinRange": return this.#freePlacement(spec, caster, board, options, hud);
      case "targetUnit":
      case "fieldEdge": return this.#unitPicker(options, hud, board, caster);
      default:
        // A shape with a quarter turn offers both, toggled like directions
        // (#187 reading 6): hover, the arrow keys or R, then click or Enter.
        if (options.length > 1) return this.#directionPicker(options, hud);
        if (options[0]?.legal) return options[0].placement;
        reportNothingLegal(options, board, caster);
        return null;
    }
  }

  /* ── Mode A — the direction picker ──────────────────────────────────────── */

  /**
   * All four directions, drawn at once. Hover brings one forward, arrow keys
   * cycle, click or Enter confirms, Escape cancels.
   *
   * @param {object[]} options
   * @param {TargetingHUD} hud
   * @returns {Promise<object|null>}
   */
  async #directionPicker(options, hud) {
    let focused = options.findIndex((o) => o.legal);
    if (focused === -1) focused = 0;

    const render = () => {
      this.#graphics.clear();
      options.forEach((option, index) => {
        // The focused ghost is drawn last and opaque, so it reads as the one
        // being chosen without hiding the alternatives.
        const alpha = index === focused ? 0.3 : (option.legal ? 0.12 : 0.06);
        this.#drawPanels(option.resolved.panels, option.legal ? LEGAL : ILLEGAL, alpha);
      });
      const current = options[focused];
      this.#outlineUnits(unitsShown(current.resolved), current.legal ? LEGAL : ILLEGAL);
      hud.update(current);
    };

    render();

    return this.#await({
      onKey: (key) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, r: 1, R: 1 }[key];
        if (step === undefined) return null;
        focused = (focused + step + options.length) % options.length;
        render();
        return null;
      },
      onPointerMove: (panel) => {
        const hit = options.findIndex((o) => o.resolved.panels.some((p) => p.i === panel.i && p.j === panel.j));
        if (hit === -1 || hit === focused) return;
        focused = hit;
        render();
      },
      onConfirm: () => (options[focused].legal ? options[focused].placement : null),
    });
  }

  /* ── Mode B — free placement ────────────────────────────────────────────── */

  /**
   * @param {object} spec
   * @param {object} caster
   * @param {object} board
   * @param {object[]} options
   * @param {TargetingHUD} hud
   * @returns {Promise<object|null>}
   */
  async #freePlacement(spec, caster, board, options, hud) {
    const reachable = options.filter((o) => o.legal);
    let current = null;

    const render = () => {
      this.#graphics.clear();
      // The dimmed range overlay is persistent context: it answers "where could
      // I put this?" without the player having to sweep the pointer to find out.
      this.#drawPanels(reachable.map((o) => o.placement.panel), LEGAL, 0.08);
      if (!current) return hud.update(null);
      this.#drawPanels(current.resolved.panels, current.legal ? LEGAL : ILLEGAL, 0.28);
      this.#outlineUnits(unitsShown(current.resolved), current.legal ? LEGAL : ILLEGAL);
      hud.update(current);
    };

    render();

    return this.#await({
      onPointerMove: (panel) => {
        if (current?.placement.panel.i === panel.i && current?.placement.panel.j === panel.j) return;
        const v = validate(spec, caster, board, { panel });
        // Ch. 20: the refusal is rendered WHILE the player is still choosing,
        // with the numbers in it. "Anchor is 7 panels away; Range is 4" is a
        // refusal they fix by moving the cursor; "illegal target" is one they
        // fix by guessing.
        const presented = presentVerdict(v.errors ?? (v.reasons ?? []).map((r) => ({ reason: r })));
        current = {
          placement: { panel }, legal: v.ok, reasons: v.reasons, resolved: v.resolved,
          presented,
          // A Grail in the area is LEGAL and catastrophic, so it takes a second
          // deliberate click rather than being refused (Ch. 29).
          needsConfirm: needsHardConfirm(presented),
          confirmed: false,
        };
        render();
      },
      onConfirm: () => {
        if (!current) return null;
        if (current.needsConfirm && !current.confirmed) {
          current.confirmed = true;
          ui.notifications.warn(game.i18n.localize("FGT.Legality.ConfirmGrail"), { permanent: false });
          render();
          return null;
        }
        return current.legal ? current.placement : null;
      },
    });
  }

  /* ── Mode F — a destination from a fixed set ────────────────────────────── */

  /**
   * Pick where a ride ends, from the panels the rules offered.
   *
   * Mode B's interaction without mode B's resolution: the same dimmed overlay
   * over every legal panel and one click, but there is no area to resolve and
   * nobody to list -- the panel IS the answer. A Riding Attack's legal panels
   * come from `rules/movement.mjs#ridingDestinations`, so what is painted here
   * and what the engine judges afterwards are one rule (#113).
   *
   * As in mode B, a click on a panel that is not offered cancels the session,
   * and cancelling spends nothing.
   *
   * @param {object} args
   * @param {Array<{i: number, j: number}>} args.panels the offered panels
   * @param {string} [args.label] what is being aimed
   * @param {string} [args.hint] the line under it; a ride's "where the ride
   *   ends" by default, which read wrong over the Storm Border's surfacing (#191)
   * @returns {Promise<{i: number, j: number}|null>} the panel, or null on cancel
   */
  async pickDestination({ panels, label = "", hint = null }) {
    this.#cancel();
    const claim = this.#takeCanvas();

    const key = (p) => `${p.i},${p.j}`;
    const offered = new Set(panels.map(key));
    const hud = new TargetingHUD({ label });
    let current = null;

    const render = () => {
      this.#graphics.clear();
      // Persistent context, as in mode B: it answers "where could I end?"
      // without the player having to sweep the pointer to find out.
      this.#drawPanels(panels, LEGAL, 0.08);
      if (current) this.#drawPanels([current], LEGAL, 0.3);
      hud.setLabel(label, hint ?? game.i18n.localize("FGT.Targeting.ChooseDestination"));
    };

    announce(label, "withinRange");

    try {
      render();
      return await this.#await({
        onPointerMove: (panel) => {
          const next = offered.has(key(panel)) ? { i: panel.i, j: panel.j } : null;
          if (next?.i === current?.i && next?.j === current?.j) return;
          current = next;
          render();
        },
        onConfirm: () => (current ? { i: current.i, j: current.j } : null),
      });
    } finally {
      this.#cancel();
      hud.close();
      this.#handCanvasBack(claim);
    }
  }

  /* ── Mode C — the unit picker ───────────────────────────────────────────── */

  /**
   * @param {object[]} options
   * @param {TargetingHUD} hud
   * @param {object} board
   * @param {object} caster
   * @returns {Promise<object|null>}
   */
  async #unitPicker(options, hud, board, caster) {
    const selectable = options.filter((o) => o.legal);
    if (selectable.length === 0) {
      reportNothingLegal(options, board, caster);
      return null;
    }
    let focused = 0;

    const render = () => {
      this.#graphics.clear();
      for (const option of optionsShown(options)) {
        const unit = board.units.find((u) => u.id === option.placement.unitId);
        if (!unit) continue;
        this.#drawPanels(unit.panels ?? [unit.panel], option.legal ? LEGAL : ILLEGAL, 0.1);
      }
      const current = selectable[focused];
      this.#outlineUnits(unitsShown(current.resolved), LEGAL);
      hud.update(current);
    };

    render();

    return this.#await({
      onKey: (key) => {
        if (key !== "Tab") return null;
        focused = (focused + 1) % selectable.length;
        render();
        return null;
      },
      onPointerMove: (panel) => {
        const hit = selectable.findIndex((o) => {
          const unit = board.units.find((u) => u.id === o.placement.unitId);
          return (unit?.panels ?? [unit?.panel]).some((p) => p && p.i === panel.i && p.j === panel.j);
        });
        if (hit === -1 || hit === focused) return;
        focused = hit;
        render();
      },
      // A click ON a Unit picks that Unit or nothing (#187). It confirmed the
      // focused option wherever the click landed, so a click on an enemy out
      // of Range attacked whichever legal Unit was focused: Medea's Aero, aimed
      // at Drake four panels away, hit Karna. A click on an illegal Unit says
      // why and keeps aiming; a click on no Unit keeps aiming; Enter still
      // confirms the focused one.
      onConfirm: (panel) => {
        if (!panel) return selectable[focused].placement;
        const at = (o) => {
          const unit = board.units.find((u) => u.id === o.placement.unitId);
          return (unit?.panels ?? [unit?.panel]).some((p) => p && p.i === panel.i && p.j === panel.j);
        };
        const pick = selectable.find(at);
        if (pick) return pick.placement;
        const refused = optionsShown(options).find((o) => !o.legal && at(o));
        if (refused) {
          const unit = board.units.find((u) => u.id === refused.placement.unitId);
          // The Unit's OWN exclusion first: the resolution's error is about the
          // whole selection ("No legal targets: The Golden Hind is an ally..."),
          // where the excluded entry says why THIS one is out (directly below
          // the ship, out of Range).
          const own = (refused.resolved?.excluded ?? []).find((e) => e.unitId === unit?.id)?.reason;
          ui.notifications.warn(game.i18n.format("FGT.Targeting.NotThisUnit", {
            name: unit ? shownName(unit) : "?",
            reason: own ?? (refused.reasons ?? [])[0] ?? game.i18n.localize("FGT.Targeting.Illegal"),
          }));
        }
        return KEEP;
      },
    });
  }

  /* ── Drawing ────────────────────────────────────────────────────────────── */

  /**
   * @param {object[]} panels
   * @param {number} colour
   * @param {number} alpha
   */
  #drawPanels(panels, colour, alpha) {
    const size = canvas.grid.size;
    this.#graphics.beginFill(colour, alpha);
    // A solid border on a legal panel and a dashed feel on an illegal one:
    // colour is never the only signal (Ch. 20).
    this.#graphics.lineStyle(2, colour, Math.min(1, alpha + 0.4));
    for (const panel of panels) {
      const { x, y } = canvas.grid.getTopLeftPoint({ i: panel.i, j: panel.j });
      this.#graphics.drawRect(x, y, size, size);
    }
    this.#graphics.endFill();
  }

  /**
   * @param {object[]} units
   * @param {number} colour
   */
  #outlineUnits(units, colour) {
    this.#graphics.lineStyle(3, colour, 0.9);
    this.#graphics.beginFill(0, 0);
    for (const target of units) {
      const token = canvas.tokens.placeables.find((t) => t.actor?.id === target.unitId);
      if (!token) continue;
      this.#graphics.drawRect(token.x, token.y, token.w, token.h);
    }
    this.#graphics.endFill();
  }

  /* ── Interaction plumbing ───────────────────────────────────────────────── */

  /**
   * Wire the pointer and keyboard, and resolve when the player commits.
   *
   * One listener set for all three modes, removed in exactly one place, so a
   * cancelled session cannot leave the canvas listening.
   *
   * @param {object} handlers
   * @returns {Promise<object|null>}
   */
  #await({ onPointerMove = null, onKey = null, onConfirm }) {
    return new Promise((resolve) => {
      const stage = canvas.stage;

      const move = (event) => {
        if (!onPointerMove) return;
        const point = event.data.getLocalPosition(canvas.stage);
        onPointerMove(canvas.grid.getOffset(point));
      };
      // A click names a panel, which a picker may refuse: `KEEP` leaves the
      // session open rather than confirming something else (#187).
      const click = (event) => {
        const point = event?.data?.getLocalPosition?.(canvas.stage);
        const value = onConfirm(point ? canvas.grid.getOffset(point) : null);
        if (value !== KEEP) finish(value);
      };
      const right = () => finish(null);
      const key = (event) => {
        const pressed = sessionKey(event);
        if (pressed === null) return undefined;
        if (pressed === "Escape") return finish(null);
        if (pressed === "Enter" || pressed === " ") return finish(onConfirm());
        if (onKey) onKey(pressed);
        return undefined;
      };

      const finish = (value) => {
        stage.off("pointermove", move);
        stage.off("pointerdown", click);
        stage.off("rightdown", right);
        window.removeEventListener("keydown", key, true);
        this.#session = null;
        resolve(value ?? null);
      };

      stage.on("pointermove", move);
      stage.on("pointerdown", click);
      stage.on("rightdown", right);
      window.addEventListener("keydown", key, true);
      this.#session = { finish };
    });
  }

  /**
   * Make this the active layer for a session, remembering what was active.
   *
   * `activate()` deactivates every other layer, so a session that only ever
   * activates this one leaves the canvas here when it ends: `canvas.activeLayer`
   * stays the TargetingLayer, `canvas.tokens.active` is false, no token can be
   * controlled and the action bar -- which hangs off token control -- closes and
   * does not come back. The Token controls button cannot repair it, because that
   * group is already the selected one; only switching to another group and back
   * did (#165). Plain `deactivate()` is no better: it leaves no layer active at
   * all. So every session takes the canvas here and returns it in its `finally`
   * through `#handCanvasBack`.
   *
   * @returns {number} the claim to give back to `#handCanvasBack`
   */
  #takeCanvas() {
    const active = canvas.activeLayer;
    // Already on this layer means a session is live (its `#cancel()` has just
    // ended it, but its `finally` has not run yet); keep the layer it recorded.
    if (active !== this) {
      this.#previousLayer = active ?? null;
      this.#selected = canvas.tokens.controlled.map((token) => token.id);
    }
    this.activate();
    return ++this.#claim;
  }

  /**
   * Give the canvas back to the layer that was active before the session.
   *
   * Falls back to the token layer when nothing was active, since that is the
   * layer a player is always in the middle of using. A session that has been
   * superseded does nothing: its `finally` runs after the newer session's
   * `#takeCanvas`, and activating another layer then would pull the canvas out
   * from under the session that is now live.
   *
   * @param {number} claim what `#takeCanvas` returned for this session
   */
  #handCanvasBack(claim) {
    if (claim !== this.#claim) return;
    const previous = this.#previousLayer;
    this.#previousLayer = null;
    const selected = this.#selected;
    this.#selected = [];
    const next = previous && previous !== this ? previous : canvas.tokens;
    next?.activate();
    if (next !== canvas.tokens) return;
    // A token that fell or left meanwhile is no longer there to select.
    for (const id of selected) canvas.tokens.get(id)?.control({ releaseOthers: false });
  }

  /** Abandon any session in flight, from outside: {@link cancelPick}. */
  cancel() {
    this.#cancel();
  }

  /** Abandon any session in flight and clear the drawing. */
  #cancel() {
    this.#session?.finish(null);
    this.#session = null;
    this.#graphics?.clear();
  }
}

/* -------------------------------------------------------------------------- */
/*  Telling the player what happened                                           */
/* -------------------------------------------------------------------------- */

/** @type {Readonly<Record<string, string>>} */
const MODE_HINTS = Object.freeze({
  selfEdgeAdjacent: "FGT.Targeting.ModeDirection",
  withinRange: "FGT.Targeting.ModePanel",
  targetUnit: "FGT.Targeting.ModeUnit",
  fieldEdge: "FGT.Targeting.ModeUnit",
  E: "FGT.Paint.Keys",
});

/**
 * Announce the session and its controls.
 * @param {string} label
 * @param {string} mode
 */
function announce(label, mode) {
  const key = MODE_HINTS[mode];
  if (!key) return; // Mode D asks nothing; there is nothing to explain.
  ui.notifications.info(
    game.i18n.format("FGT.Targeting.AimHint", {
      name: label ?? "",
      mode: game.i18n.localize(key),
    }),
  );
}

/** The last notice of an aim with no target, while it stands. */
let lastReport = null;

/**
 * Explain a targeting session that had nothing to offer.
 *
 * Three answers, most specific first.
 *
 * The faction check comes first because it is the one cause that is not about
 * this ability at all: relations resolve from `factionId`, a Unit with none is
 * neutral to everyone, and a freshly imported world has none — so the honest
 * answer is "go make a faction", not anything about range or geometry.
 *
 * Otherwise the resolver has already produced a human-readable reason for every
 * placement it refused, and the failure worth avoiding is throwing all of them
 * away and saying "no legal targets", which is what sends a player to the
 * console. The distinct reasons are shown, capped: five placements usually fail
 * for one reason, and repeating it five times is not more informative.
 *
 * One notice stands at a time: five presses used to leave five of them over the
 * board until each was closed by hand.
 *
 * @param {object[]} options the resolved placements, legal and not
 * @param {object} board
 * @param {object} caster
 */
function reportNothingLegal(options, board, caster) {
  const others = (board?.units ?? []).filter((u) => u.kind !== "platform" && u.kind !== "structure");
  if (others.length > 0 && others.every((u) => !u.factionId)) {
    ui.notifications.warn(game.i18n.localize("FGT.Targeting.NoFactions"), { permanent: true });
    return;
  }

  if (lastReport && ui.notifications.has(lastReport)) ui.notifications.remove(lastReport);
  // Presented through Ch. 20's table, so the message carries its numbers and its
  // kind rather than being whatever string the resolver happened to build.
  const presented = presentVerdict(
    nearestFirst(optionsShown(options), caster, board?.units ?? []).flatMap((o) => o.errors ?? (o.reasons ?? []).map((r) => ({ reason: r }))),
  );
  const reasons = [...new Set(presented.map((p) => game.i18n.format(p.i18n, p.params)))];
  if (reasons.length === 0) {
    lastReport = ui.notifications.warn(game.i18n.localize("FGT.Targeting.NoTargets"));
    return;
  }
  const shown = reasons.slice(0, 3);
  const more = reasons.length - shown.length;
  lastReport = ui.notifications.warn(
    `${game.i18n.localize("FGT.Targeting.NoTargets")} ${shown.join(" ")}` +
      (more > 0 ? ` (+${more} more)` : ""),
  );
}

/**
 * The caster's faction colour, so the area on the board says whose it is.
 * @param {object} caster
 * @returns {string}
 */
function factionColor(caster) {
  return factionById(caster?.factionId)?.color ?? "#4488ff";
}

/**
 * Mirror a resolution into Foundry's own target set (D28.8).
 *
 * Written, never read: `game.user.targets` is a flat set with no shape, band or
 * relation information, so no F/GT rule may consult it — but modules, macros and
 * other players' target indicators all do, and leaving it stale after an attack
 * makes the board lie about who was hit.
 *
 * @param {object[]} units the resolved `TargetedUnit`s
 */
export function mirrorTargets(units) {
  const ids = [];
  for (const target of units ?? []) {
    const token = canvas.tokens?.placeables?.find((t) => t.actor?.id === target.unitId);
    if (token) ids.push(token.id);
  }
  canvas.tokens?.setTargets?.(ids);
}

/**
 * Register the layer. Called at `init`, before the canvas is built.
 */
export function registerTargetingLayer() {
  CONFIG.Canvas.layers.fgtTargeting = { layerClass: TargetingLayer, group: "interface" };
}

/**
 * Run a targeting session on the active canvas.
 *
 * @param {object} args see `TargetingLayer#pick`
 * @returns {Promise<object|null>}
 */
export function pickTarget(args) {
  const layer = canvas.fgtTargeting;
  if (!layer) throw new Error("FGT | The targeting layer is not on the canvas.");
  return layer.pick(args);
}

/**
 * Run a destination session on the active canvas.
 *
 * The module-level door to {@link TargetingLayer#pickDestination}, matching
 * `pickTarget`'s shape so a caller never reaches for `canvas.fgtTargeting`.
 *
 * @param {object} args see {@link TargetingLayer#pickDestination}
 * @returns {Promise<{i: number, j: number}|null>}
 */
export function pickDestination(args) {
  const layer = canvas.fgtTargeting;
  if (!layer) throw new Error("FGT | The targeting layer is not on the canvas.");
  return layer.pickDestination(args);
}

/**
 * End the session in flight, as a cancel: a question its asker withdrew
 * (`apps/prompt.mjs#withdrawPrompt`).
 */
export function cancelPick() {
  canvas.fgtTargeting?.cancel();
}

/**
 * Open a freeform paint session on the canvas.
 *
 * The module-level door to mode E, matching `pickTarget`'s shape so a caller
 * never reaches for `canvas.fgtTargeting` itself.
 *
 * @param {object} args see {@link TargetingLayer#paintPanels}
 * @returns {Promise<Array<{i: number, j: number}>|null>}
 */
export function pickPaint(args) {
  const layer = canvas.fgtTargeting;
  if (!layer) throw new Error("FGT | The targeting layer is not on the canvas.");
  return layer.paintPanels(args);
}
