/**
 * @file What a page with no `game` object needs to set up a War: the War Rules and the rosters, as plain data.
 * @see docs/31-war-setup-and-summoning.md
 *
 * The rules come from the one War Rules table and the Servants through the catalogue row the wizard builds, so
 * a page that reads this file offers what the wizard offers.
 */

import { REGION_ADJACENCY } from "../../module/rules/environment.mjs";
import { ESSENCE_LIMITS, ESSENCE_RANKS, grantsParameter } from "../../module/rules/master-essence.mjs";
import { WAR_RULES } from "../../module/domain/war-rules.mjs";
import { CORE_CLASSES, EXTRA, barredInGrandOrder, candidatesFor, catalogueEntryOf } from "../../module/rules/war-setup.mjs";

/** The War Rules a War's setup outside Foundry has no say in: the roster is made from the people, and a list of factions exists only once they are. */
const LEFT_OUT = new Set(["factions", "chaldeaFaction"]);

/** Which pack holds each ruleset's Servants. */
const ROSTERS = Object.freeze({ advanced: "servants", normal: "servants-normal" });

/** A description as plain text: a content link is its label, a tag is nothing. */
const plain = (html) => String(html ?? "").replace(/@\w+\[[^\]]*\]\{([^}]*)\}/g, "$1").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/**
 * @param {Array<{pack: string, doc: object}>} compiled every pack document, compiled
 * @param {Record<string, string>} lang the English strings
 * @returns {object}
 */
export function lobbyManifest(compiled, lang) {
  const say = (key) => {
    if (!key) return null;
    if (!(key in lang)) throw new Error(`lang/en.json has no "${key}".`);
    return lang[key];
  };
  // A Region is a free word to the War and a closed list to the table: the graph the rules read.
  const regions = Object.keys(REGION_ADJACENCY).map((id) => ({
    value: id, label: id.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()),
  }));
  const rules = WAR_RULES.filter((r) => !LEFT_OUT.has(r.key)).map((r) => ({
    key: r.key,
    label: say(r.name),
    hint: say(r.hint),
    kind: r.choices || r.key === "region" ? "choice" : r.type,
    ...(r.key === "region" ? { options: regions } : {}),
    ...(r.choices ? { options: Object.entries(r.choices).map(([value, label]) => ({
      value: r.type === "number" ? Number(value) : value, label: say(label.startsWith("FGT.") ? label : null) ?? label,
    })) } : {}),
    ...(r.range ? { range: r.range } : {}),
    nullable: Boolean(r.nullable),
    default: r.initial,
    locked: Boolean(r.locked),
  }));
  const rosters = Object.fromEntries(Object.entries(ROSTERS).map(([ruleset, pack]) => [ruleset,
    compiled.filter((c) => c.pack === pack && c.doc.type === "servant" && !catalogueEntryOf(c.doc).test).map(({ doc }) => {
      const row = catalogueEntryOf(doc);
      const offer = (id) => {
        const item = doc.items.find((i) => i.system?.contentId === id);
        if (!item) throw new Error(`${row.contentId} offers "${id}" and does not hold it.`);
        return { id, name: item.name, text: plain(item.system.description) };
      };
      return {
        id: row.contentId, name: row.name, classes: row.servantClasses, companion: row.companion,
        // Which slots take this Servant, by the rule the draw and the wizard ask.
        slots: [...CORE_CLASSES, EXTRA].filter((classContainer) => candidatesFor({ classContainer }, [row]).length > 0),
        barredInGrandOrder: barredInGrandOrder(row),
        npChoice: [...(doc.system.npChoice ?? [])].map(offer),
      };
    }).sort((a, b) => a.id.localeCompare(b.id))]));
  const essences = {
    // Highest first: a lower Rank may stand in a higher one's place.
    ranks: ESSENCE_RANKS.map((id) => ({ id, limit: ESSENCE_LIMITS[id], plus: grantsParameter(id) })),
    list: compiled.filter((c) => c.pack === "master-essences").map(({ doc }) => ({
      id: doc.system.contentId, name: doc.name, rank: doc.system.rank, text: plain(doc.system.description),
    })).sort((a, b) => (a.rank + a.name).localeCompare(b.rank + b.name)),
  };
  const label = (id) => ({ id, label: say(`FGT.Class.${id}`) });
  const parameters = ["str", "end", "agi", "mag", "luc"].map((id) => ({ id, label: say(`FGT.Param.${id}`) }));
  return { classes: CORE_CLASSES.map(label), extra: label(EXTRA), rules, rosters, essences, parameters };
}
