/**
 * The links the code itself shows, read from every file at once: a route is only a link when one file serves it and
 * another asks for it. What this cannot read is a blind call, and the file's doc must speak for it (docs/files/README.md).
 */
import { posix } from "node:path";
import { OPEN_HOOKS, SERVED } from "./repo.mjs";
import { visit } from "./source.mjs";

const { dirname, join, normalize } = posix;

/** Where a repo file stands in the Build, and back. The Layer's imports of Upstream only resolve there. */
export class Places {
  constructor(files, adds = []) {
    this.files = new Set(files);
    this.folders = new Set();
    for (const f of files) for (let d = dirname(f); d !== "."; d = dirname(d)) this.folders.add(d);
    this.byBuild = new Map();
    for (const f of files) if (this.inBuild(f)) this.byBuild.set(this.inBuild(f), f);
    for (const { from, file } of adds) this.byBuild.set(file, `layer/${from}`);
  }

  inBuild(file) {
    for (const [from, to] of [["layer/server/", "grail/"], ["layer/public/", "public/"], ["upstream/", ""]]) if (file.startsWith(from)) return to + file.slice(from.length);
    return null;
  }

  repo(path) { return this.files.has(path) ? path : this.folders.has(path) ? `${path}/` : null; }

  build(path) {
    if (this.byBuild.has(path)) return this.byBuild.get(path);
    for (const [to, from] of [["grail", "layer/server"], ["public/grail", "layer/public/grail"]]) {
      if (path === to || path.startsWith(`${to}/`)) { const found = this.repo(from + path.slice(to.length)); if (found) return found; }
    }
    return this.repo(`upstream/${path}`);
  }

  /** What `path` is when it is written in `file` and read from that file's own folder. */
  beside(file, path) {
    const here = this.repo(normalize(join(dirname(file), path)));
    if (here) return here;
    const built = this.inBuild(file);
    if (!built) return null;
    // A browser stops at the site's root, however many ".." follow.
    if (built.startsWith("public/")) return this.build(`public${normalize(join("/", dirname(built.slice(7)), path))}`);
    return this.build(normalize(join(dirname(built), path)));
  }

  /** What a module specifier means in `file`: a file, a package, a Node module or a file that is not here. */
  module(file, given) {
    // A test loads a second copy of a module by a query.
    const spec = given.replace(/\?.*$/, "");
    if (/^@(common|client|setup)\//.test(spec)) return this.repo(`upstream/${spec.slice(1)}`) ?? `@missing ${spec.slice(1)}`;
    if (/^\.\.?\//.test(spec)) return this.beside(file, spec) ?? `@missing ${normalize(join(dirname(file), spec))}`;
    if (spec.startsWith("node:")) return null;
    if (spec.startsWith("/")) return this.build(`public${spec}`) ?? `@missing ${spec}`;
    return `@npm ${spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/")}`;
  }

  /** The file a string names, or null. A bare name with no folder says too little, except where `bare` is allowed. */
  named(file, string, { bare = false } = {}) {
    const path = string.replace(/[?#].*$/, "").replaceAll("\\", "/").replace(/^(?:\.\/)+/, "");
    if (!/\.\w+$/.test(path) || /\s|:\/\//.test(path) || (!bare && !path.includes("/"))) return null;
    for (const [from, to] of SERVED) if (path.startsWith(from)) return this.repo(to + path.slice(from.length));
    const bareRoot = path.replace(/^\//, "");
    const found = (path.startsWith("/") ? null : this.beside(file, path)) ?? (bare ? null : this.repo(bareRoot)) ?? this.build(`public/${bareRoot}`) ?? this.build(bareRoot);
    return found?.endsWith("/") ? null : found;
  }
}

const FS = ["readFileSync", "readFile", "createReadStream", "writeFileSync", "writeFile", "appendFileSync", "appendFile", "createWriteStream", "cpSync", "copyFileSync", "copyFile", "renameSync", "rename"];
const RUN = ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"];
const BLIND = new Set([...FS, ...RUN, "sendFile", "fetch"]);
const BLIND_TEXT = { ".ps1": /\b(Start-Process|Invoke-RestMethod|Invoke-WebRequest)\b/, ".py": /\b(open|urlopen|read_text|read_bytes|write_text|write_bytes|subprocess\.\w+)\(/ };
const MADE = /^[^\s:]*\/[^\s:]*\*[^\s:]*\.(mjs|js|hbs|html|css|json|svg|webp|png|jpg|wav|ogg|yaml)$|^[^\s:]*\*[^\s:]*\/[^\s:]*\.(mjs|js|hbs|html|css|json|svg|webp|png|jpg|wav|ogg|yaml)$/;
const SERVES = ["get", "post", "use", "all", "page", "press"];
/** Events every program has. To pair them by name alone would link strangers. */
const COMMON = new Set(["error", "close", "end", "data", "finish", "message", "connect", "disconnect", "change", "exit", "connection", "open", "progress", "abort"]);

const calleeOf = (node) => (node.callee.type === "MemberExpression" ? node.callee.property.name : node.callee.name) ?? (node.callee.property ? `#${node.callee.property.name}` : null);
const literal = (node) => (node?.type === "Literal" && typeof node.value === "string" ? node.value
  : node?.type === "TemplateLiteral" && !node.expressions.length ? node.quasis[0].value.cooked : null);
const isMeta = (node, name) => node?.type === "MemberExpression" && node.object.type === "MetaProperty" && node.property.name === name;

/** The path an expression stands for, from the file's own folder, when it is made of texts and this file's place alone. */
function pathOf(node, consts, depth = 0) {
  if (!node || depth > 8) return null;
  if (isMeta(node, "dirname")) return ".";
  if (isMeta(node, "url")) return "./@self";
  const next = (n) => pathOf(n, consts, depth + 1);
  if (node.type === "Identifier") return consts.has(node.name) ? next(consts.get(node.name)) : null;
  if (node.type === "MemberExpression" && ["href", "pathname"].includes(node.property.name)) return next(node.object);
  if (node.type === "NewExpression" && node.callee.name === "URL" && isMeta(node.arguments[1], "url")) return literal(node.arguments[0]);
  if (node.type !== "CallExpression") return null;
  const name = calleeOf(node);
  if (["fileURLToPath", "pathToFileURL"].includes(name)) return next(node.arguments[0]);
  if (name === "dirname") { const p = next(node.arguments[0]); return p === null ? null : dirname(p); }
  if (!["join", "resolve"].includes(name)) return null;
  const parts = node.arguments.map((a, i) => (i === 0 ? next(a) : literal(a) ?? next(a)));
  return parts.length && parts.every((p) => p !== null) ? join(...parts) : null;
}

/** `foundry.utils.randomID` as its names, up to the first that is computed. */
function chainOf(node) {
  if (node?.type === "Identifier") return [node.name];
  if (node?.type === "ChainExpression") return chainOf(node.expression);
  if (node?.type !== "MemberExpression" || node.computed) return null;
  const before = chainOf(node.object);
  return before && [...before, node.property.name];
}

/** The names a loop goes through: `for (const hook of ["a", "b"])`, of a list written there or above in the same file. */
function loopedNames(name, above, consts) {
  const loop = above.findLast((n) => n.type === "ForOfStatement" && n.left.declarations?.[0]?.id.name === name);
  if (!loop) return [];
  const list = loop.right.type === "Identifier" ? consts.get(loop.right.name) : loop.right;
  const array = list?.type === "CallExpression" ? list.arguments[0] : list;
  return array?.type === "ArrayExpression" ? array.elements.map(literal).filter(Boolean) : [];
}

/** One file's own reading, before the files are held against each other. */
export function readFile(source, places) {
  const links = [], strings = [], blind = [], serves = [], events = [], globals = [], partials = [];
  const { path, ext, text } = source;
  const link = (kind, to, at, what = "") => { if (to && to !== path) links.push({ kind, to, at, what }); };
  const out = { path, source, links, strings, blind, serves, events, globals, partials };
  if (source.binary || source.bundle) return out;

  if (source.tree) {
    const consts = new Map(), declared = new Set(), taken = new Set(), used = new Map();
    const bind = (p) => {
      if (!p) return;
      if (p.type === "Identifier") declared.add(p.name);
      for (const q of p.properties ?? []) bind(q.value ?? q.argument);
      for (const q of p.elements ?? []) bind(q);
      if (p.type === "AssignmentPattern") bind(p.left);
      if (p.type === "RestElement") bind(p.argument);
    };
    visit(source.tree, (n) => {
      if (n.type === "VariableDeclarator") { bind(n.id); if (n.id.type === "Identifier" && n.init && !consts.has(n.id.name)) consts.set(n.id.name, n.init); }
      // The System's socket: a request by name, and the table that answers it.
      if (n.type === "VariableDeclarator" && n.id.name === "OPERATIONS") for (const p of (n.init.arguments?.[0] ?? n.init).properties ?? []) if (p.key) link("serve", `@operation ${p.key.name}`, p.start);
      if (n.type === "AssignmentPattern" && n.left.type === "Identifier" && !consts.has(n.left.name)) consts.set(n.left.name, n.right);
      for (const p of n.params ?? []) bind(p);
      if (n.type === "CatchClause") bind(n.param);
      if (/^(Function|Class)/.test(n.type) && n.id) declared.add(n.id.name);
      if (/^Import.*Specifier$/.test(n.type)) declared.add(n.local.name);
    });
    visit(source.tree, (n, above) => {
      const parent = above.at(-1);
      if (n.type === "ImportDeclaration") {
        taken.add(n.source);
        link("import", places.module(path, n.source.value), n.start, n.specifiers.map((s) => (s.type === "ImportSpecifier" ? s.imported.name ?? s.imported.value : s.type === "ImportDefaultSpecifier" ? "default" : "*")).join(" "));
      }
      if (["ExportNamedDeclaration", "ExportAllDeclaration"].includes(n.type) && n.source) {
        taken.add(n.source);
        link("reexport", places.module(path, n.source.value), n.start, n.specifiers ? n.specifiers.map((s) => s.exported.name).join(" ") : "*");
      }
      if (n.type === "ImportExpression") {
        const spec = literal(n.source);
        const to = spec ? places.module(path, spec) : null;
        if (spec) { taken.add(n.source); link("late-import", to, n.start); }
        else blind.push({ call: "import", start: n.start, end: n.end });
      }
      if (n.type === "CallExpression" || n.type === "NewExpression") {
        const name = calleeOf(n), first = literal(n.arguments[0]);
        const on = n.callee.object?.name ?? n.callee.object?.property?.name;
        const made = pathOf(n, consts);
        if (made !== null && !(parent && pathOf(parent, consts) !== null)) {
          const to = places.beside(path, made);
          if (to) link("path", to, n.start, parent?.type === "CallExpression" ? calleeOf(parent) ?? "" : "");
        }
        if (n.type === "CallExpression" && SERVES.includes(name) && /^\/[\w:-]/.test(first ?? "") && /^(layer\/server|upstream\/dist)\//.test(path)) {
          taken.add(n.arguments[0]);
          serves.push({ route: first, at: n.start, what: name });
        }
        const text1 = (a) => literal(a) ?? literal(consts.get(a?.name));
        if (["localStorage", "sessionStorage"].includes(on) && text1(n.arguments[0])) link("store", `@storage ${text1(n.arguments[0])}`, n.start, name);
        if (/^(get|set|unset)Flag$/.test(name) && first === "fgt" && text1(n.arguments[1])) link("flag", `@flag ${text1(n.arguments[1])}`, n.start, name);
        // A short name for registering: `const s = (key, data) => game.settings.register("fgt", key, …)`.
        const short = n.callee.type === "Identifier" && first ? consts.get(name) : null;
        if (short && /settings\.register\("fgt", key\b/.test(text.slice(short.start, short.end))) link("setting", `@setting ${first}`, n.start, "register");
        if (on === "settings" && ["get", "set", "register", "registerMenu"].includes(name) && first === "fgt" && text1(n.arguments[1])) link("setting", `@setting ${text1(n.arguments[1])}`, n.start, name);
        if (name === "request" && /^[a-z]\w+$/.test(first ?? "")) link("ask", `@operation ${first}`, n.start);
        if (name === "getRoute" && /^[a-z]+$/.test(first ?? "")) strings.push({ text: `/${first}`, start: n.start });
        if (on === "Hooks" && ["on", "once", "call", "callAll"].includes(name)) {
          for (const hook of first ? [first] : loopedNames(n.arguments[0]?.name, above, consts)) events.push({ kind: name.startsWith("call") ? "emit" : "hear", to: `@hook ${hook}`, start: n.start });
        }
        else if (first && ["emit", "dispatch", "on", "once"].includes(name) && !COMMON.has(first)) events.push({ kind: ["emit", "dispatch"].includes(name) ? "emit" : "hear", to: `@event ${first}`, start: n.start });
        if (BLIND.has(name) && !(name === "exec" && n.callee.type === "MemberExpression") || n.type === "NewExpression" && name === "Worker") blind.push({ call: name, start: n.start, end: n.end });
      }
      if (n.type === "PropertyDefinition" && n.key.name === "route" && literal(n.value)?.startsWith("/")) {
        taken.add(n.value);
        serves.push({ route: literal(n.value), at: n.start, what: "view" });
      }
      if (n.type === "MemberExpression" && !n.computed && n.object.property?.name === "fgt" && n.object.object?.property?.name === "flags") link("flag", `@flag ${n.property.name}`, n.start);
      if (n.type === "MemberExpression" && !(parent?.type === "MemberExpression" && parent.object === n)) {
        const chain = chainOf(n);
        if (chain?.[0] === "foundry" && chain.length > 2) link("use", `@foundry ${chain.join(".")}`, n.start);
      }
      if (n.type === "MemberExpression" && n.object.type === "MemberExpression" && n.object.object.name === "process" && n.object.property.name === "env" && !n.computed) link("env", `@env ${n.property.name}`, n.start);
      if (n.type === "VariableDeclarator" && n.id.type === "ObjectPattern" && text.slice(n.init?.start, n.init?.end) === "process.env") for (const p of n.id.properties) if (p.key) link("env", `@env ${p.key.name}`, p.start);
      if (n.type === "MemberExpression" && ["globalThis", "global", "window"].includes(n.object.name) && !n.computed) {
        const set = parent?.type === "AssignmentExpression" && parent.left === n;
        globals.push({ kind: set ? "set-global" : "get-global", name: n.property.name, start: n.start });
      }
      if (n.type === "VariableDeclarator" && n.id.type === "ObjectPattern" && ["globalThis", "global", "window"].includes(n.init?.name)) for (const p of n.id.properties) if (p.key) globals.push({ kind: "get-global", name: p.key.name, start: p.start });
      if (n.type === "Identifier" && !declared.has(n.name) && !used.has(n.name) && !(parent?.type === "MemberExpression" && parent.property === n && !parent.computed) && !(parent?.key === n && !parent.computed && !parent.shorthand)) used.set(n.name, n.start);
      // A template given a name, for others to call by: `"fgt-ability-card": "systems/fgt/templates/actor/ability-card.hbs"`.
      if (n.type === "Property" && literal(n.value)?.endsWith(".hbs") && (n.key.name ?? literal(n.key))) partials.push({ name: n.key.name ?? literal(n.key), file: places.named(path, literal(n.value)) });
      if (n.type === "Literal" && typeof n.value === "string") strings.push({ text: n.value, start: n.start, node: n });
      // A path with a hole in it: the code picks the file while it runs.
      if (n.type === "TemplateLiteral" && n.expressions.length && MADE.test(n.quasis.map((q) => q.value.cooked ?? "").join("*"))) blind.push({ call: "path in a template", start: n.start, end: n.end });
      if (n.type === "TemplateElement") strings.push({ text: n.value.cooked ?? "", start: n.start, part: true });
    });
    for (const [name, start] of used) globals.push({ kind: "get-global", name, start, bare: true });
    for (const c of source.comments) for (const m of c.text.matchAll(/(?:@import .*? from |import\()["']([^"']+)["']/gs)) link("type", places.module(path, m[1]), c.start);
    out.strings = strings.filter((s) => !taken.has(s.node));
  } else if ([".html", ".hbs"].includes(ext)) {
    for (const m of text.matchAll(/\b(?:src|href|action)\s*=\s*"([^"{]+)"/g)) strings.push({ text: m[1], start: m.index, bare: true });
    for (const m of text.matchAll(/\{\{#?>\s*"?([\w./-]+\.(?:hbs|html))/g)) link("partial", places.named(path, m[1]), m.index);
    for (const m of text.matchAll(/\{\{~?#?>\s*"?([\w-]+)(?=[\s}"])/g)) partials.push({ asked: m[1], start: m.index });
    const said = /(?:localize|formGroup|label=|hint=)[^}]*?["'](FGT\.[\w.]+)/.exec(text);
    if (said) link("say", places.repo("lang/en.json"), said.index);
    for (const m of text.matchAll(/"((?:templates|systems)\/[^"]+\.(?:hbs|html))"/g)) strings.push({ text: m[1], start: m.index });
  } else if ([".css", ".less", ".scss"].includes(ext)) {
    for (const m of text.matchAll(/^@(?:use|forward) "([\w./-]+)"/gm)) link("import", places.beside(path, m[1].replace(/([^/]+)$/, "_$1.scss")) ?? places.beside(path, `${m[1]}.scss`), m.index);
    for (const m of text.matchAll(/url\(\s*["']?([^"')]+)|@import\s+(?:\([^)]*\)\s*)?["']([^"']+)["']/g)) if (!/^data:/.test(m[1] ?? "")) strings.push({ text: m[1] ?? m[2], start: m.index, bare: true });
  } else if (path === "patches/patches.json") {
    for (const e of JSON.parse(text)) {
      const at = text.indexOf(`"id": "${e.id}"`);
      if (e.kind !== "add") link(`patch-${e.kind}`, places.repo(`upstream/${e.file}`) ?? `@missing upstream/${e.file}`, at, e.id);
      if (e.from) link("path", places.repo(`layer/${e.from}`), at, e.id);
      for (const [, w] of (e.replace ?? "").matchAll(/["']([^"'\s]+\.\w+)["']/g)) link("path", places.named(`upstream/${e.file}`, w, { bare: true }), at, e.id);
    }
  } else if (ext === ".json" && !path.endsWith("UPSTREAM.json") && !path.endsWith("package-lock.json")) {
    for (const m of text.matchAll(/"((?:[^"\\]|\\.)*)"(?!\s*:)/g)) strings.push({ text: m[1], start: m.index, words: true });
  } else if ([".ps1", ".py"].includes(ext)) {
    // A help text at the top and the comments speak of files too, and link nothing.
    for (const m of text.matchAll(/^\s*#.*$|"""[\s\S]*?"""|"((?:[^"\\`\n]|[\\`].)*)"|'([^'\n]*)'/gm)) if (m[1] ?? m[2]) strings.push({ text: m[1] ?? m[2], start: m.index, words: true });
    for (const m of text.matchAll(/\$env:(\w+)|os\.environ(?:\.get\()?\[?["'](\w+)/g)) link("env", `@env ${m[1] ?? m[2]}`, m.index);
    text.split("\n").forEach((line, i, all) => {
      const m = BLIND_TEXT[ext].exec(line);
      const start = all.slice(0, i).join("\n").length + (i ? 1 : 0);
      if (m && !/^\s*#/.test(line)) blind.push({ call: m[1], start, end: start + line.length });
    });
  }
  for (const s of out.strings) {
    for (const [, flag] of s.text.matchAll(/\bflags\.fgt\.(\w+)/g)) link("flag", `@flag ${flag}`, s.start);
    if (/^FGT\.\w/.test(s.text)) link("say", places.repo("lang/en.json"), s.start);
    const words = s.words || /\bnode tools\//.test(s.text) ? s.text.split(/[\s"'`]+/) : [s.text];
    // An address in a source stylesheet is read from where its compiled file stands: `styles/src/_fonts.scss` in `styles/`.
    const from = ext === ".scss" ? path.replace(/\/src\/.*$/, "/compiled.css") : path;
    for (const w of words) link("path", places.named(from, w.replace(/[.,;)]+$/, ""), s), s.start);
  }
  return out;
}

const ROUTE = /(?<![a-zA-Z._/-])\/[a-z][\w/-]*/g;
const sideOf = (path) => (/^(layer\/server|upstream\/dist|upstream\/main)/.test(path) ? "server" : /^(upstream\/common|tools|test)/.test(path) ? null : "browser");

/** Every link of every file, sorted, one per kind and pair of ends, with all its lines. */
export function allLinks(read) {
  const routes = new Set(read.flatMap((r) => r.serves.map((s) => s.route)).filter((r) => r.length > 1));
  const heard = new Set(), sent = new Set(), made = new Map();
  for (const r of read) {
    for (const e of r.events) (e.kind === "emit" ? sent : heard).add(e.to);
    for (const g of r.globals) if (g.kind === "set-global") made.set(`${sideOf(r.path)} ${g.name}`, true);
  }
  const called = new Map(read.flatMap((r) => r.partials).filter((p) => p.name).map((p) => [p.name, p.file]));
  const out = new Map();
  const add = ({ path: from, source }, { kind, to, at, what = "" }) => {
    const key = `${from}\t${kind}\t${to}`;
    const one = out.get(key) ?? { from, kind, to, lines: new Set(), ats: [], what: new Set() };
    one.lines.add(source.lineOf(at));
    one.ats.push(at);
    for (const w of what.split(" ")) if (w) one.what.add(w);
    out.set(key, one);
  };
  for (const r of read) {
    for (const l of r.links) add(r, l);
    for (const p of r.partials) if (called.get(p.asked)) add(r, { kind: "partial", to: called.get(p.asked), at: p.start });
    for (const s of r.serves) add(r, { kind: "serve", to: `@route ${s.route}`, at: s.at, what: s.what });
    for (const s of r.strings) for (const [found] of s.text.matchAll(ROUTE)) if (routes.has(found)) add(r, { kind: "ask", to: `@route ${found}`, at: s.start });
    for (const e of r.events) if ((heard.has(e.to) && sent.has(e.to)) || (OPEN_HOOKS && e.to.startsWith("@hook ")) || /^@event grail\./.test(e.to)) add(r, { kind: e.kind, to: e.to, at: e.start });
    const side = sideOf(r.path);
    if (side) for (const g of r.globals) if (made.has(`${side} ${g.name}`)) add(r, { kind: g.kind, to: `@global ${side}:${g.name}`, at: g.start });
  }
  return [...out.values()].map((l) => ({ ...l, lines: [...l.lines].sort((a, b) => a - b), what: [...l.what].join(" ") }));
}
