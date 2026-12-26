/**
 * The Atlas: a doc and a twin of File Clauses for every file, and one map of all files and links (docs/files/README.md).
 *
 *   node tools/atlas.mjs                   check everything: what `npm test` runs
 *   node tools/atlas.mjs show <path>       one file: its doc, what it links to and what links to it
 *   node tools/atlas.mjs new <path>        write an empty doc and twin, with the links the code shows
 *   node tools/atlas.mjs stamp <path>...   say that a doc and twin were read again against their file
 *   node tools/atlas.mjs map               write docs/files/MAP.tsv and PENDING.txt again, and take finished docs off STALE.txt
 *   node tools/atlas.mjs update            once after a Foundry update: list the docs of its files that no longer fit
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, matchesGlob, resolve } from "node:path";
import { checkPair, isGlobOf, QUIET, readDoc, readTwin } from "./lib/atlas/docs.mjs";
import { allLinks, Places, readFile } from "./lib/atlas/links.mjs";
import { BACKLOG, PARTS } from "./lib/atlas/repo.mjs";
import { Source } from "./lib/atlas/source.mjs";

const REPO = resolve(import.meta.dirname, "..");
const HOME = "docs/files";
const partOf = (path) => PARTS.find(([start]) => path.startsWith(start))[1];

/** Every file git holds, or is about to. */
// Another repo checked out inside this one is one entry that ends in "/": its files are not ours.
function listFiles(repo) {
  return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: repo, encoding: "utf8", maxBuffer: 1 << 26 })
    .split("\0").filter((f) => f && !f.endsWith("/") && existsSync(join(repo, f))).sort();
}

export function readAtlas(repo = REPO) {
  const listed = listFiles(repo), files = listed.filter((f) => !f.startsWith(`${HOME}/`));
  const sources = new Map(files.map((f) => [f, new Source(f, readFileSync(join(repo, f)))]));
  const patches = sources.has("patches/patches.json") ? JSON.parse(sources.get("patches/patches.json").text) : [];
  const places = new Places(files, patches.filter((p) => p.kind === "add"));
  const read = files.map((f) => readFile(sources.get(f), places));
  const seen = allLinks(read);
  const blind = new Map(read.map((r) => [r.path, r.blind]));

  const pairs = [];
  for (const at of listed.filter((f) => f.startsWith(`${HOME}/`)).map((f) => f.slice(HOME.length + 1))) {
    if (!at.endsWith(".md") || at.endsWith(".clauses.md") || at === "README.md" || at === "FINDINGS.md") continue;
    const doc = readDoc(readFileSync(join(repo, HOME, at), "utf8"));
    const other = join(repo, HOME, at.replace(/\.md$/, ".clauses.md"));
    const twin = existsSync(other) ? readTwin(readFileSync(other, "utf8")) : { clauses: [], wrong: ["there is no twin"] };
    pairs.push({ at: `${HOME}/${at}`, doc, twin, members: doc.sets ? files.filter((f) => isGlobOf(f, doc.sets)) : files.filter((f) => f === doc.file) });
  }
  const said = pairs.flatMap(({ doc, members }) => doc.links.filter((d) => d.by).map((d) => {
    const from = doc.sets ? doc.sets[0] : members[0];
    const source = sources.get(members.find((m) => sources.get(m).text.includes(d.by)));
    return { from, kind: d.kind, to: d.to, lines: source ? [source.lineOf(source.text.indexOf(d.by))] : [], what: "said" };
  }));
  const links = [...seen, ...said].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0) || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0) || (a.to < b.to ? -1 : a.to > b.to ? 1 : 0));
  const group = (list, key) => Map.groupBy(list, (l) => l[key]);
  const [from, to, seenFrom] = [group(links, "from"), group(links, "to"), group(seen, "from")];
  return {
    repo, files, sources, pairs, links,
    linksFrom: (f) => from.get(f) ?? [], linksTo: (f) => to.get(f) ?? [], seenFrom: (f) => seenFrom.get(f) ?? [],
    blindOf: (f) => blind.get(f) ?? [], full: (f) => join(repo, f),
    exists: (f) => (/[*]/.test(f) ? files.some((one) => matchesGlob(one, f)) : sources.has(f) || places.folders.has(f.replace(/\/$/, "")) || existsSync(join(repo, f))),
  };
}

const docsOf = ({ files, pairs }) => {
  const by = new Map(files.map((f) => [f, []]));
  for (const p of pairs) for (const m of p.members) by.get(m).push(p);
  return by;
};

const HEAD = `# The map of every file and link. Made by "node tools/atlas.mjs map"; read docs/files/README.md. Tabs between fields.
# F	path	part	lines	fingerprint	doc	role
# L	from	kind	to	lines in "from"	names, or "said" when a doc declares it
`;
export function mapText(atlas) {
  const docs = docsOf(atlas);
  const rows = atlas.files.map((f) => {
    const s = atlas.sources.get(f), [pair] = docs.get(f);
    return ["F", f, partOf(f), s.lines, s.sha, pair?.at.slice(HOME.length + 1) ?? "-", pair && !pair.doc.sets ? pair.doc.role : "-"].join("\t");
  });
  return `${HEAD}${[...rows, ...atlas.links.map((l) => ["L", l.from, l.kind, l.to, l.lines.join(","), l.what || "-"].join("\t"))].join("\n")}\n`;
}

/** The files with no doc yet. A folder where nothing has one is one line. */
export function pendingText(atlas) {
  const docs = docsOf(atlas);
  const open = new Set(atlas.files.filter((f) => !docs.get(f).length));
  const done = atlas.files.filter((f) => !open.has(f));
  const lines = new Set();
  for (const f of open) {
    const parts = f.split("/");
    const at = parts.slice(0, -1).findIndex((_, i) => !done.some((d) => d.startsWith(`${parts.slice(0, i + 1).join("/")}/`)));
    lines.add(at < 0 ? f : `${parts.slice(0, at + 1).join("/")}/**`);
  }
  return `# Files with no doc yet. Made by "node tools/atlas.mjs map". This list only shrinks.\n${[...lines].map((l) => `${l}\n`).join("")}`;
}

/** The docs of another's files that may be wrong for now, after an update. `version` is the update they wait for. */
export function readStale(atlas) {
  const at = join(atlas.repo, HOME, "STALE.txt");
  const text = existsSync(at) ? readFileSync(at, "utf8").replace(/\r\n/g, "\n") : "";
  return { version: /^# Version (\S+):/.exec(text)?.[1] ?? null, docs: text.split("\n").filter((l) => l && !l.startsWith("#")) };
}
export const staleText = (version, docs) => `# Version ${version}: ${docs.length} docs to read again. Made by "node tools/atlas.mjs update"; it only shrinks.\n${docs.map((d) => `${d}\n`).join("")}`;
const mayWait = (pair) => !!BACKLOG && pair.members.length > 0 && pair.members.every((m) => partOf(m) === BACKLOG.part);

/** After an update: every doc of the other's files that no longer fits. Once for each version, so the list cannot grow. */
export async function staleAfterUpdate(atlas) {
  if (!BACKLOG) throw new Error("This repo holds no files of another's.");
  const { version } = JSON.parse(atlas.sources.get(BACKLOG.version).text), held = readStale(atlas);
  if (held.version === version) throw new Error(`The list for ${version} is made already. It only shrinks: mend the doc, then stamp it.`);
  if (held.docs.length) throw new Error(`${held.docs.length} docs still wait for ${held.version}. Finish them first.`);
  const docs = [];
  for (const pair of atlas.pairs) if (mayWait(pair) && (await checkPair(pair, atlas)).length) docs.push(pair.at);
  return staleText(version, docs);
}

/** The list without the docs that fit again. */
async function staleNow(atlas) {
  const held = readStale(atlas), docs = [];
  for (const at of held.docs) {
    const pair = atlas.pairs.find((p) => p.at === at);
    if (pair && mayWait(pair) && (await checkPair(pair, atlas)).length) docs.push(at);
  }
  return { ...held, docs };
}

export async function problems(atlas) {
  const wrong = [], stale = readStale(atlas), waits = new Set(stale.docs);
  for (const at of waits) {
    const pair = atlas.pairs.find((p) => p.at === at);
    if (!pair) wrong.push(`STALE.txt: there is no doc ${at}`);
    else if (!mayWait(pair)) wrong.push(`STALE.txt: ${at} may not wait: it is not a doc of the other's files`);
  }
  for (const [file, pairs] of docsOf(atlas)) if (pairs.length > 1) wrong.push(`${file}: it has ${pairs.length} docs: ${pairs.map((p) => p.at).join(", ")}`);
  for (const pair of atlas.pairs) {
    if (!pair.members.length) { wrong.push(`${pair.at}: it describes no file that is here`); continue; }
    if (pair.doc.file && pair.at !== `${HOME}/${pair.doc.file}.md`) wrong.push(`${pair.at}: it says it describes ${pair.doc.file}`);
    const said = await checkPair(pair, atlas);
    if (waits.has(pair.at) && mayWait(pair)) {
      if (!said.length) wrong.push(`STALE.txt: ${pair.at} fits again. Run: node tools/atlas.mjs map`);
    } else for (const w of said) wrong.push(`${pair.at}: ${w}`);
  }
  for (const [name, now] of [["MAP.tsv", mapText(atlas)], ["PENDING.txt", pendingText(atlas)]]) {
    const at = join(atlas.repo, HOME, name);
    const held = existsSync(at) ? readFileSync(at, "utf8").replace(/\r\n/g, "\n") : "";
    if (held === now) continue;
    const [a, b] = [new Set(held.split("\n")), new Set(now.split("\n"))];
    const off = [...[...b].filter((l) => !a.has(l)).map((l) => `  + ${l}`), ...[...a].filter((l) => !b.has(l)).map((l) => `  - ${l}`)];
    wrong.push(`${HOME}/${name} is not what the code shows. Run: node tools/atlas.mjs map\n${off.slice(0, 10).join("\n")}${off.length > 10 ? `\n  and ${off.length - 10} more` : ""}`);
  }
  return wrong;
}

const write = (repo, path, text) => { mkdirSync(dirname(join(repo, path)), { recursive: true }); writeFileSync(join(repo, path), text); };
const writeMap = async (atlas) => {
  const stale = await staleNow(atlas);
  if (stale.version) write(atlas.repo, `${HOME}/STALE.txt`, staleText(stale.version, stale.docs));
  write(atlas.repo, `${HOME}/MAP.tsv`, mapText(atlas)); write(atlas.repo, `${HOME}/PENDING.txt`, pendingText(atlas));
};

function show(atlas, path) {
  const s = atlas.sources.get(path);
  if (!s) throw new Error(`There is no file ${path}.`);
  const [pair] = docsOf(atlas).get(path);
  const row = (end) => (l) => `  ${l.kind} ${l[end]}${l.lines.length ? ` :${l.lines.join(",")}` : ""}${l.what ? ` (${l.what})` : ""}`;
  const about = (list, end) => list.filter((l) => !["get-global", "type", "use", "say"].includes(l.kind)).map(row(end));
  return [`${path}  ${s.lines} lines  ${s.sha}  ${pair?.at ?? "no doc yet"}`, "links to:", ...about(atlas.linksFrom(path), "to"), "linked from:", ...about(atlas.linksTo(path), "from")].join("\n");
}

function start(atlas, path) {
  const s = atlas.sources.get(path);
  if (!s) throw new Error(`There is no file ${path}.`);
  const at = `${HOME}/${path}.md`;
  if (existsSync(join(atlas.repo, at))) throw new Error(`${at} is there already.`);
  const links = atlas.seenFrom(path).filter((l) => !QUIET.has(l.kind)).map((l) => `- ${l.kind} ${l.to} : TODO ${l.what} :${l.lines.join(",")}`);
  const blind = atlas.blindOf(path).map((b) => `- blind \`${s.text.slice(b.start, b.end).split("\n")[0].slice(0, 80)}\` : TODO :${s.lineOf(b.start)}`);
  write(atlas.repo, at, `---\nfile: ${path}\nsha: ${s.sha}\nruns: TODO\n---\n# ${path}\n\nTODO\n\n## Does\n\nTODO\n\n## Holds\n\n${s.exports.map((e) => `- \`${e}\` : TODO`).join("\n") || "TODO"}\n\n## Connects\n\n${[...links, ...blind].join("\n") || "None."}\n`);
  write(atlas.repo, at.replace(/\.md$/, ".clauses.md"), `# File Clauses: ${path}\n`);
  return at;
}

function stamp(atlas, path) {
  const at = join(atlas.repo, HOME, `${path}.md`);
  writeFileSync(at, readFileSync(at, "utf8").replace(/^sha: .*$/m, `sha: ${atlas.sources.get(path).sha}`));
}

async function main([ask, ...paths]) {
  const atlas = readAtlas();
  if (ask === "show") return void console.log(paths.map((p) => show(atlas, p)).join("\n\n"));
  if (ask === "new") return void console.log(paths.map((p) => start(atlas, p)).join("\n"));
  if (ask === "stamp") for (const p of paths) stamp(atlas, p);
  if (ask === "update") {
    const text = await staleAfterUpdate(atlas);
    write(REPO, `${HOME}/STALE.txt`, text);
    return void console.log(text.split("\n")[0]);
  }
  if (["stamp", "map"].includes(ask)) return writeMap(readAtlas());
  if (ask) throw new Error(`Unknown: ${ask}. Say show, new, stamp, map or update, or nothing to check.`);
  const wrong = await problems(atlas);
  for (const w of wrong) console.error(w);
  const clauses = atlas.pairs.flatMap((p) => p.twin.clauses);
  const open = pendingText(atlas).split("\n").length - 2;
  for (const s of atlas.sources.values()) if (s.bundle) console.log(`not read for links, a bundle: ${s.path}`);
  console.log(`${atlas.files.length} files, ${atlas.links.length} links, ${atlas.pairs.length} docs, ${clauses.length} File Clauses, ${clauses.filter((c) => c.checks.every((k) => k.kind === "read")).length} for a reader only, ${open} pending lines, ${readStale(atlas).docs.length} stale docs that may wait, ${wrong.length} problems`);
  if (wrong.length) process.exitCode = 1;
}

if (import.meta.main) {
  try { await main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
