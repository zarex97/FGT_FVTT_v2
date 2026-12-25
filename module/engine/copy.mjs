/**
 * @file Granting copies — the write half of Wisdom of Dún Scáith.
 * @see docs/17-abilities.md, docs/35-sheets-and-editor.md
 *
 * Layer 3. `rules/copy.mjs` decides what may be copied and what a copy is;
 * this offers the list and creates the documents.
 *
 * The two-slot limit lives here rather than in the rules layer because it is a
 * property of *this grant* — "she can then select two of them" — and a future
 * copy effect with a different allowance should not have to fight a hard-coded
 * two.
 */

import { canCopy, copyCandidates, copyAbility } from "../rules/copy.mjs";
import { currentBoard, unitFrom, unitActor } from "./board.mjs";
import { currentWar, isWarGM } from "./war.mjs";
import { chooseFor } from "./ask.mjs";
import { answersByClock } from "./player-wait.mjs";
import { publicRow } from "./public-ability.mjs";
import { shownName } from "./public-identity.mjs";

/**
 * A copy grant's terms, read off the grant: how many it copies, and the Rank,
 * clock and lock every copy takes.
 *
 * Wisdom of Dún Scáith's two at A+ and 4◈-⅓◈ were constants here, and the
 * dialog's slot count a default beside them: Wisdom of Divine Gift copies three
 * (#326). Each grant now states its own `copyGrant`; the Rank is the grant's.
 *
 * @param {object|null} grant the ability that opens the copy dialog
 * @returns {{slots: number, rank: string|null, cooldown: string|null, exclusionSet: string|null, grantedBy: string}|null}
 */
export function copyGrantSpec(grant) {
  if (!grant) return null;
  const terms = grant.system?.copyGrant ?? {};
  return {
    slots: Number(terms.slots ?? 0),
    rank: grant.system?.rank ?? null,
    cooldown: terms.cooldown ?? null,
    exclusionSet: terms.exclusionSet ?? null,
    grantedBy: grantName(grant),
  };
}

/**
 * What this unit could copy right now.
 *
 * @param {object} args
 * @param {string} args.copierId
 * @param {string[]} [args.prefer] grades to mark preferred; Ch. 17 says B and A
 * @returns {Array<object>|null} null while the copier is not on the board the GM is looking at
 */
export function offerCopies({ copierId, prefer = ["A", "B"] }) {
  const board = currentBoard();
  const copierDoc = unitActor(copierId);
  const copier = unitFrom(board, copierDoc);
  // Not "nothing to copy": the board is the canvas's, and a GM looking at
  // another scene has no field to list. A War committed while the GM was
  // elsewhere opened the offer reading *"Nothing on the field can be copied"*
  // over a pool of three Servants (#256, live).
  if (!copier || !(board.units ?? []).some((u) => u.id === copierDoc?.id)) return null;

  // The snapshot's units carry ability *snapshots*; the candidate list is what
  // the GM dialog renders, so it carries the whole ability rather than an id.
  const all = copyCandidates(board, copier, { prefer });
  // Only the Servants on the field when the pick fell due: "Servants summoned
  // later are never added", a GM's redo included (#204 reading 8). No pool is
  // a pick that never fell due -- a hand-built Servant -- and offers the field.
  const pool = copierDoc?.system?.copyPick?.poolIds ?? [];
  return pool.length > 0 ? all.filter((c) => pool.includes(c.unitId)) : all;
}

/**
 * The ability on this actor that opens the copy dialog: Wisdom of Dún Scáith.
 *
 * @param {object|null} actor
 * @returns {object|null}
 */
export function copyGrantOf(actor) {
  return [...(actor?.items ?? [])].find((i) => i.system?.opensDialog === "copy") ?? null;
}

/**
 * The name a grant's copies record as `grantedBy`, as the sheet passes it.
 *
 * @param {object} grant
 * @returns {string}
 */
function grantName(grant) {
  return grant.system?.contentId || grant.id;
}

/**
 * Mark every copier on the board whose pick is owed, and open the GM's list.
 *
 * *"If it is a war that is starting, it should once before the 1st turn ends.
 * If not, it should be after summoning"* (#204 reading 8). Called once when
 * the war is built, and for a Servant whose token enters a war already under
 * way. The pool is the OTHER Servants on the field now; the pick is due until
 * the player makes it, and no Turn ends while it is
 * (`rules/budget.mjs#copyPicksOwed`).
 *
 * A copier that already holds its copies, or already owes a pick, is left
 * alone: a redo is the GM's, from the sheet.
 *
 * @param {{actorIds?: string[]|null, open?: boolean}} [options]
 * @returns {Promise<Array<{copierId: string, grantedBy: string}>>}
 */
export async function markCopyPicksDue({ actorIds = null, open = true } = {}) {
  if (!game.user?.isGM) return [];
  const board = currentBoard();
  const servants = (board.units ?? []).filter((u) => u.kind === "servant");
  /** @type {Array<{copierId: string, grantedBy: string}>} */
  const due = [];
  for (const unit of board.units ?? []) {
    if (actorIds && !actorIds.includes(unit.id)) continue;
    const actor = unitActor(unit.id);
    const grant = copyGrantOf(actor);
    if (!grant || actor.system?.copyPick?.due) continue;
    if (actor.items.some((i) => i.system?.grantedBy === grantName(grant))) continue;
    const poolIds = servants.filter((s) => s.id !== unit.id).map((s) => s.id);
    await actor.update({ "system.copyPick": { due: true, poolIds } });
    due.push({ copierId: actor.id, grantedBy: grantName(grant) });
  }
  if (open) await offerOwed(due);
  return due;
}

/**
 * Put each owed pick to somebody: the GM's list, to curate, or under the
 * `clock` policy the whole of it straight to the copier's player, since no GM
 * sits at the screen (`engine/player-wait.mjs`).
 *
 * @param {Array<{copierId: string, grantedBy: string}>} owed
 * @returns {Promise<void>}
 */
async function offerOwed(owed) {
  if (answersByClock()) {
    for (const d of owed) askWholeOffer(d).catch((err) => console.error("FGT | Copy pick:", err));
    return;
  }
  if (owed.length === 0) return;
  const { CopyDialog } = await import("../apps/copy-dialog.mjs");
  for (const d of owed) CopyDialog.open(d);
}

/** The copiers whose whole offer is before their player now. */
const offering = new Set();

/**
 * @param {{copierId: string, grantedBy: string}} owed
 * @returns {Promise<void>}
 */
async function askWholeOffer({ copierId, grantedBy }) {
  if (offering.has(copierId)) return;
  const offered = offerCopies({ copierId });
  // Not on this board: the next canvas asks again (`openOwedPicks`).
  if (offered === null) return;
  offering.add(copierId);
  try {
    const picks = offered.length === 0 ? [] : await askCopies({
      copierId, offered,
      owed: () => unitActor(copierId)?.system?.copyPick?.due === true,
    });
    if (!picks) return;
    await grantPicked({ copierId, grantedBy, offered, picks });
  } finally {
    offering.delete(copierId);
  }
}

/**
 * Ask the copier's player which to take.
 *
 * @param {object} args
 * @param {string} args.copierId
 * @param {object[]} args.offered `offerCopies` rows
 * @param {(() => boolean)|null} [args.owed] see `engine/ask.mjs#AskOptions`
 * @returns {Promise<string[]|null>} ability ids
 */
export function askCopies({ copierId, offered, owed = null }) {
  const grant = copyGrantOf(unitActor(copierId));
  const count = Math.min(copyGrantSpec(grant)?.slots ?? 0, offered.length);
  return chooseFor(unitActor(copierId), {
    // Its name, never Scáthach's: Chiron's pick opened titled hers (#326, live).
    title: grant?.name ?? game.i18n.localize("FGT.Copy.Title"),
    hint: game.i18n.format("FGT.Copy.PickHint", { count }),
    count,
    // The player's list is public (#387 ruling 55): a tag, a Rank, Active or
    // Passive, and the text with its bearer's names removed. The GM's stage,
    // before this, keeps the truth.
    options: offered.map((c) => {
      const owner = unitActor(c.unitId);
      const row = publicRow(c.ability, owner);
      return { id: c.ability.id, name: row.tag, subtitle: `${row.rank} · ${row.activity} · ${shownName(owner)}`, detail: row.detail };
    }),
  }, { owed, publicTitle: game.i18n.localize("FGT.Prompt.PublicOpeningChoice") });
}

/**
 * Grant what the player ticked of the offer, and tell them.
 *
 * @param {{copierId: string, grantedBy: string|null, offered: object[], picks: string[]}} args
 * @returns {Promise<{ok: boolean, reason?: string, created?: number}>}
 */
export async function grantPicked({ copierId, grantedBy, offered, picks }) {
  const chosen = offered.filter((c) => picks.includes(c.ability.id));
  const result = await grantCopies({ copierId, grantedBy, picks: chosen.map((c) => ({ unitId: c.unitId, abilityId: c.ability.id })) });
  const copier = unitActor(copierId);
  await ChatMessage.create({
    content: `<div class="fgt-card"><p>${result.ok
      ? game.i18n.format("FGT.Copy.Taken", {
        // fgt-name-ok: whispered to the GM and the Unit's owners
        name: copier?.name ?? "",
        // The names the player's own list had.
        copies: chosen.map((c) => publicRow(c.ability, unitActor(c.unitId)).tag).join(", ") || game.i18n.localize("FGT.Copy.NothingToTake"),
      })
      : game.i18n.format("FGT.Copy.Failed", { reason: result.reason })}</p></div>`,
    whisper: game.users.filter((u) => u.isGM || copier?.testUserPermission(u, "OWNER")).map((u) => u.id),
  });
  return result;
}

/**
 * The picks owed on the board the GM is looking at: its copiers, each with a
 * pick due and a grant to pick with.
 *
 * The War's board, never the world's actors. A pick is owed in the War its
 * copier fights in, and every War has its own scene: walking `game.actors`
 * opened Chiron's list over the Gray Audit on every reload, though he stands
 * on Gilles Audit B (found live, 2026-11-02). The board is `offerCopies`'s
 * own test of "here": a list opened for a copier not on it could only say
 * "Open the War's scene".
 *
 * @param {object} [board]
 * @returns {Array<{copierId: string, grantedBy: string}>}
 */
export function owedPicksHere(board = currentBoard()) {
  /** @type {Array<{copierId: string, grantedBy: string}>} */
  const owed = [];
  for (const unit of board.units ?? []) {
    const actor = unitActor(unit.id);
    const grant = copyGrantOf(actor);
    if (grant && actor.system?.copyPick?.due) owed.push({ copierId: actor.id, grantedBy: grantName(grant) });
  }
  return owed;
}

/**
 * Open the list for every pick owed on this board, on the client that runs
 * its War. A list already open is brought forward, not doubled.
 *
 * A list left open for a copier not on this board is closed: it belongs to
 * another War, and opens again when that War's scene is drawn. One opened
 * over another scene's board (a War committed while the GM looked elsewhere,
 * #256) is closed on the next canvas and reopened on its War's.
 *
 * @param {object} [board]
 * @returns {Promise<Array<{copierId: string, grantedBy: string}>>}
 */
async function openOwedPicks(board = currentBoard()) {
  const { CopyDialog } = await import("../apps/copy-dialog.mjs");
  const here = new Set((board.units ?? []).map((u) => u.id));
  for (const app of [...foundry.applications.instances.values()]) {
    if (app instanceof CopyDialog && !here.has(app.copierId)) await app.close();
  }
  if (!isWarGM()) return [];
  const owed = owedPicksHere(board);
  await offerOwed(owed);
  return owed;
}

/**
 * A copier whose token enters a war already under way owes its pick then.
 *
 * GM only, and only once the war has started: the war's own build marks every
 * copier itself, after the whole field is deployed (`engine/war-setup.mjs`).
 */
export function attachCopyPick() {
  // A pick still owed when the GM's client loads -- a reload closed the list
  // the war's start opened -- opens again, or nothing would ask for it; and a
  // GM who opens another War's scene is asked for the picks owed there.
  const open = () => openOwedPicks().catch((err) => console.error("FGT | Copy pick:", err));
  if (game.user?.isGM) open();
  Hooks.on("canvasReady", () => {
    if (game.user?.isGM) open();
  });
  Hooks.on("createToken", (token) => {
    if (!game.user?.isGM || !currentWar()?.started) return;
    const actorId = token.actorId ?? token.actor?.id ?? null;
    if (!copyGrantOf(unitActor(actorId))) return;
    markCopyPicksDue({ actorIds: [actorId] }).catch((err) => console.error("FGT | Copy pick:", err));
  });
}

/**
 * Create the copies on the copier.
 *
 * @param {object} args
 * @param {string} args.copierId
 * @param {Array<{unitId: string, abilityId: string}>} args.picks
 * @param {string|null} [args.grantedBy] defaults to the grant's own name
 * @returns {Promise<{ok: boolean, reason?: string, created?: number}>}
 */
export async function grantCopies({ copierId, picks, grantedBy = null }) {
  const copier = unitActor(copierId);
  if (!copier) return { ok: false, reason: "notFound" };
  // The grant's own terms, never the caller's: the dialog and the socket both
  // passed a count, and a default of two (#326).
  const terms = copyGrantSpec(copyGrantOf(copier));
  if (!terms) return { ok: false, reason: "noGrant" };
  grantedBy ??= terms.grantedBy;
  if ((picks ?? []).length > terms.slots) return { ok: false, reason: "tooManyPicks" };

  /** @type {object[]} */
  const data = [];
  for (const pick of picks ?? []) {
    const source = unitActor(pick.unitId)?.items?.get(pick.abilityId);
    if (!source) return { ok: false, reason: "unknownAbility" };

    // Checked again here even though `offerCopies` filtered: the offer and the
    // pick are separated by a human, and an EX-ranked buff applied in between
    // would otherwise slip through.
    const verdict = canCopy(abilitySpec(source));
    if (!verdict.ok) return { ok: false, reason: verdict.reason };

    const copy = copyAbility(abilitySpec(source), { id: copierId }, {
      rank: terms.rank, cooldown: terms.cooldown, exclusionSet: terms.exclusionSet, grantedBy,
    });
    data.push({
      name: copy.name,
      type: "ability",
      system: {
        // HOW it is used, carried from the source: its window, its targeting,
        // its damage, its phases. Only the phases were resolved by reference
        // (`rules/copy.mjs#effectivePhases`), and nothing else -- so a copy
        // classified as passive, sat greyed on the bar and could not be used
        // at all (found pressing #204 W1.effect). The phases still run from the
        // source at execution, so a content fix reaches them.
        ...carriedUse(source),
        rank: copy.rank,
        // `max`, not `value`. The schema has no `value`, so the DataModel
        // dropped it: on top of the unparseable expression above, the field
        // the cooldown was written to did not exist.
        cooldown: { max: copy.cooldown, remaining: 0, regen: 0 },
        copiedFrom: copy.copiedFrom,
        grantedBy: copy.grantedBy,
        exclusionSet: copy.exclusionSet,
        // Every slot from one grant gates on the others (Ch. 17): "Cannot be
        // used if Wisdom of Dún Scáith (Skill 2) or (Clairvoyance) is on
        // Cooldown." Authored ON the copy, because the copy is what the player
        // presses and `canUseAbility` reads its requirements.
        requirements: [{ kind: "abilityOffCooldown", exclusionSet: copy.exclusionSet, excludeSelf: true }],
      },
    });
  }

  // Removed first, so re-picking replaces rather than accumulating: the grant
  // gives two slots, not two more each time it is used.
  const stale = copier.items.filter((i) => i.system?.grantedBy === grantedBy).map((i) => i.id);
  if (stale.length > 0) await copier.deleteEmbeddedDocuments("Item", stale);

  await copier.createEmbeddedDocuments("Item", data);
  // The pick is made: the Turn it was holding may end (#204 reading 8).
  if (copier.system?.copyPick?.due) await copier.update({ "system.copyPick.due": false });
  return { ok: true, created: data.length };
}

/**
 * Give a learner a copy of a teacher's copy (#326 ruling 9).
 *
 * The same source by reference, at the copy's Rank and clock; no lock, since the
 * slots' lock is the grant's and the learner holds no grant. The teacher keeps
 * his. `taughtBy` is how a second teaching to the same learner is refused.
 *
 * @param {{teacher: object, learner: object, copy: object}} args
 * @returns {Promise<object|null>} the Item created
 */
export async function grantTaughtCopy({ teacher, learner, copy }) {
  const [created] = await learner.createEmbeddedDocuments("Item", [{
    name: copy.name,
    type: "ability",
    system: {
      ...carriedUse(copy),
      rank: copy.system?.rank ?? null,
      cooldown: { max: copy.system?.cooldown?.max ?? null, remaining: 0, regen: 0 },
      copiedFrom: copy.system?.copiedFrom ?? null,
      taughtBy: teacher.id,
      requirements: [],
    },
  }]);
  return created ?? null;
}

/**
 * What a copy keeps of its source: everything about USING it, nothing about
 * owning it. The copier's rank, cooldown and gates replace the source's, and
 * the source's passive `rules` stay behind -- a copy carries "only the Active
 * part" (#204 reading 10).
 */
const NOT_CARRIED = Object.freeze([
  "rank", "cooldown", "requirements", "exclusionSet", "rules", "passive", "copyable",
  // A Skill's "(Passive)" clauses, kept apart from its Active ones: Eye of the
  // Mind (False)'s cooldown refund on an Evade came along with its Dodge.
  "passiveRules",
  "contentId", "contentVersion", "category", "sameTurnExclusive", "alsoTriggers",
  "opensDialog", "copiedFrom", "grantedBy", "inheritedFrom", "taughtBy",
  // Runtime state of the source, not of the copy.
  "active", "toggledAt", "lastUsedTick",
]);

/**
 * @param {object} source the source ability Item
 * @returns {object}
 */
function carriedUse(source) {
  const system = foundry.utils.deepClone(source.toObject().system ?? {});
  for (const key of NOT_CARRIED) delete system[key];
  return system;
}

/**
 * The pure shape `rules/copy.mjs` wants, off an Item document.
 * @param {object} item
 * @returns {object}
 */
function abilitySpec(item) {
  const sys = item.system ?? {};
  return {
    id: sys.contentId || item.id,
    name: item.name, // fgt-name-ok: the copy's own record, the bearer's sheet
    rank: sys.rank,
    // `kind` and `passive` were read here against a schema that declared
    // neither, so `canCopy`'s "excluding Class Skills" and "must have an
    // Active effect" both saw `undefined` and let everything through.
    kind: sys.kind ?? null,
    isNP: item.type === "noblePhantasm" || Boolean(sys.isNP),
    passive: Boolean(sys.passive),
    phases: sys.phases ?? [],
    copyable: sys.copyable,
  };
}
