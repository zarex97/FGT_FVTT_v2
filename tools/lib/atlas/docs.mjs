/** The written half of the Atlas: a doc and its twin of File Clauses, read and held against the code (docs/files/README.md). */
import { existsSync } from "node:fs";
import { matchesGlob } from "node:path";
import { pathToFileURL } from "node:url";
import { inspect, isDeepStrictEqual } from "node:util";
import { FIRST } from "./repo.mjs";

/** Kinds of link a doc may declare, for what the code does not show by itself. */
export const SAID = ["path", "run", "read", "write", "load", "make", "swap", "bundle", "serve", "ask", "emit", "hear", "set-global", "get-global"];
/** Links the map holds and a doc need not speak of. */
export const QUIET = new Set(["type", "get-global", "use", "say", "flag", "setting"]);

const SPAN = /(`+)(.+?)\1(?!`)/g;
/** The code spans of a line. A span in double backticks may hold a backtick, and loses one space at each end. */
const spans = (line) => [...line.matchAll(SPAN)].map(([, ticks, text]) => (ticks.length > 1 ? text.replace(/^ | $/g, "") : text));

const section = (text, name) => new RegExp(`^## ${name}\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m").exec(text)?.[1].trim() ?? null;

export function readDoc(text) {
  const [, head = "", body = ""] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text.replace(/\r\n/g, "\n")) ?? [];
  const field = (name) => new RegExp(`^${name}: (.+)$`, "m").exec(head)?.[1].trim() ?? null;
  const connects = section(body, "Connects");
  const wrong = [];
  const links = [], blind = [];
  for (const line of (connects ?? "").split("\n").filter((l) => l && !l.startsWith("None."))) {
    const [said] = spans(line);
    if (/^- blind `/.test(line)) {
      if (!said || !/` : \S/.test(line)) wrong.push(`a blind line needs its call in backticks and a reason: ${line}`);
      blind.push(said);
      continue;
    }
    const m = /^- ([\w-]+) (@\w+ [^`]+?|[^`@]+?)(?: by (`+.+?`+))? : \S/.exec(line);
    if (!m) { wrong.push(`cannot read the Connects line: ${line}`); continue; }
    for (const to of m[2].split(/, /)) links.push({ kind: m[1], to: to.trim(), by: m[3] ? spans(m[3])[0] : null });
  }
  for (const name of ["Does", "Holds"]) if (!section(body, name)) wrong.push(`there is no section "${name}"`);
  if (connects === null) wrong.push("there is no section \"Connects\"");
  if (/\bTODO\b/.test(body)) wrong.push("a TODO is left");
  return {
    file: field("file"), sets: field("set")?.split(/, /) ?? null, sha: field("sha"), runs: field("runs"),
    role: /^# .+\n+(.+)$/m.exec(body)?.[1] ?? "", holds: section(body, "Holds") ?? "", links, blind, wrong,
  };
}

/** The File Clauses of a twin: `- F1 @ \`place\` : claim`, and under each its checks. */
export function readTwin(text) {
  const clauses = [], wrong = [], seen = new Set();
  for (const line of text.replace(/\r\n/g, "\n").split("\n").slice(1).filter(Boolean)) {
    const head = /^- (F\d+) @ (`+.+?`+) : (\S.*)$/.exec(line);
    if (head) {
      if (seen.has(head[1])) wrong.push(`${head[1]} is used twice`);
      seen.add(head[1]);
      clauses.push({ id: head[1], place: spans(head[2])[0], claim: head[3], checks: [] });
      continue;
    }
    const check = /^ {2}- ([a-z]+) (.+)$/.exec(line);
    if (check && clauses.length) clauses.at(-1).checks.push({ kind: check[1], rest: check[2], args: spans(check[2]) });
    else wrong.push(`cannot read the line: ${line}`);
  }
  for (const c of clauses) if (!c.checks.length) wrong.push(`${c.id} has no check`);
  if (!clauses.length) wrong.push("it holds no File Clause");
  return { clauses, wrong };
}

const Async = (async () => {}).constructor;
const times = (text, part) => text.split(part).length - 1;

/** Each check answers null when it holds, or what is wrong. `at` is the text of the Clause's place. */
const CHECKS = {
  has: ({ args }, { at }) => args.filter((a) => !at.includes(a)).map((a) => `does not hold ${a}`)[0] ?? null,
  lacks: ({ args }, { at }) => args.filter((a) => at.includes(a)).map((a) => `holds ${a}`)[0] ?? null,
  before: ({ args }, { at }) => {
    const places = args.map((a) => at.indexOf(a));
    if (places.includes(-1)) return `does not hold ${args[places.indexOf(-1)]}`;
    return places.every((p, i) => i === 0 || p > places[i - 1]) ? null : `they stand in another order: ${places.join(", ")}`;
  },
  count: ({ args, rest }, { at }) => { const n = Number(/^\d+/.exec(rest)?.[0]); const found = times(at, args[0]); return found === n ? null : `found ${found}, not ${n}`; },
  exports: ({ args }, { source }) => (isDeepStrictEqual([...args].sort(), [...source.exports].sort()) ? null : `it exports ${source.exports.join(", ")}`),
  link: ({ args: [kind, to] }, { linksOf }) => (linksOf.some((l) => (kind === "*" || l.kind === kind) && (l.to === to || matchesGlob(l.to, to))) ? null : `the map has no link ${kind} ${to}`),
  asked: ({ args: [from, kind] }, { linksTo }) => (linksTo.some((l) => (kind === "*" || l.kind === kind) && (l.from === from || matchesGlob(l.from, from))) ? null : `the map has no link ${kind} from ${from}`),
  json: ({ args: [key, want] }, { source }) => {
    const found = key.split("/").reduce((on, k) => on?.[k], JSON.parse(source.text));
    return isDeepStrictEqual(found, JSON.parse(want)) ? null : `${key} is ${JSON.stringify(found)}`;
  },
  test: ({ args: [file, name] }, { sources }) => (sources.get(file)?.text.includes(name) ? null : `${file} has no test "${name}"`),
  run: async ({ args: [ask, want], rest }, { url, full }) => {
    for (const f of FIRST) if (existsSync(full(f))) await import(pathToFileURL(full(f)).href);
    const module = await import(url);
    const names = Object.keys(module).filter((k) => k !== "default");
    const load = (path) => import(pathToFileURL(full(path)).href);
    const value = (text) => new Async(...names, "module", "load", `return (${text})`)(...names.map((k) => module[k]), module, load);
    if (/` throws `/.test(rest)) {
      try { await value(ask); } catch (error) { return error.message.includes(want) ? null : `it throws "${error.message}"`; }
      return "it does not throw";
    }
    const [found, wanted] = [await value(ask), await value(want)];
    return isDeepStrictEqual(found, wanted) ? null : `it gives ${inspect(found, { breakLength: Infinity })}`;
  },
  /** For a reader: no script can hold it. The line says what to look at. */
  read: () => null,
};

export const isGlobOf = (path, globs) => globs.some((g) => matchesGlob(path, g));

/** What is wrong with one doc and its twin. `atlas` is what `readAtlas` made. */
export async function checkPair({ doc, twin, members }, atlas) {
  const wrong = [...doc.wrong.map((w) => `doc: ${w}`), ...twin.wrong.map((w) => `twin: ${w}`)];
  const own = members.map((m) => atlas.sources.get(m));
  const [first] = own;
  if (!doc.sets) {
    if (doc.sha !== first.sha) wrong.push(`stale: the file is ${first.sha}, the doc was written for ${doc.sha}. Read both again, then: node tools/atlas.mjs stamp ${doc.file}`);
    for (const name of first.exports) if (!doc.holds.includes(`\`${name}\``) && !doc.holds.includes(`\`${name}(`)) wrong.push(`doc: Holds does not name the export ${name}`);
    const links = atlas.seenFrom(doc.file);
    const speaks = (l) => doc.links.some((d) => !d.by && d.kind === l.kind && (d.to === l.to || matchesGlob(l.to, d.to)));
    for (const l of links) if (!QUIET.has(l.kind) && !speaks(l)) wrong.push(`doc: Connects does not speak of ${l.kind} ${l.to}`);
    /** Whether `proof`, somewhere in the file, stands on the call. A whole file may be one line, so lines say nothing. */
    const covers = (proof, b) => {
      for (let i = proof ? first.text.indexOf(proof) : -1; i >= 0 && i < b.end; i = first.text.indexOf(proof, i + 1)) if (i + proof.length > b.start) return true;
      return false;
    };
    for (const b of atlas.blindOf(doc.file)) {
      if (links.some((l) => l.kind !== "get-global" && l.ats.some((at) => at >= b.start && at < b.end))) continue;
      if (![...doc.blind, ...doc.links.map((d) => d.by)].some((t) => covers(t, b))) wrong.push(`doc: the call ${b.call} at line ${first.lineOf(b.start)} is spoken for by no link and no blind line`);
    }
    for (const t of doc.blind) if (t && !first.text.includes(t)) wrong.push(`doc: a blind line names a call that is not there: ${t}`);
  }
  for (const d of doc.links) {
    if (d.by) {
      if (!SAID.includes(d.kind)) wrong.push(`doc: "${d.kind}" is no kind to declare`);
      if (!own.some((s) => s.text.includes(d.by))) wrong.push(`doc: the proof of ${d.kind} ${d.to} is not in the file: ${d.by}`);
      if (!d.to.startsWith("@") && !atlas.exists(d.to)) wrong.push(`doc: ${d.to} is no file`);
    } else if (!members.some((m) => atlas.seenFrom(m).some((l) => l.kind === d.kind && (l.to === d.to || matchesGlob(l.to, d.to))))) wrong.push(`doc: the code shows no ${d.kind} ${d.to}`);
  }
  for (const c of twin.clauses) {
    for (const source of own) {
      const at = (() => { try { return source.place(c.place); } catch (error) { wrong.push(`${c.id}: ${error.message}${doc.sets ? ` in ${source.path}` : ""}`); return null; } })();
      if (at === null) continue;
      const told = { at, source, full: atlas.full, sources: atlas.sources, url: pathToFileURL(atlas.full(source.path)).href, linksOf: atlas.linksFrom(source.path), linksTo: atlas.linksTo(source.path) };
      for (const check of c.checks) {
        if (!CHECKS[check.kind]) { wrong.push(`${c.id}: there is no check "${check.kind}"`); continue; }
        if (check.kind !== "read" && !check.args.length && `${check.kind} ${check.rest}` !== "exports nothing") { wrong.push(`${c.id}: the check "${check.kind}" names nothing`); continue; }
        const said = await (async () => CHECKS[check.kind](check, told))().catch((error) => error.message);
        if (said) wrong.push(`${c.id} ${check.kind}: ${said}${doc.sets ? ` in ${source.path}` : ""}`);
      }
    }
  }
  return wrong;
}
