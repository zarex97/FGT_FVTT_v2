/** One source file read for the Atlas: its strings, its symbols and its calls (docs/files/README.md). */
import { createHash } from "node:crypto";
import { extname } from "node:path";
import { parse } from "acorn";

const JS = [".mjs", ".js", ".cjs"];
/** Bundles of other people's code, or of files that stand here themselves. They are described, never parsed. */
const BIG = 1_000_000;

/** The fingerprint a doc carries. Line ends do not count: git writes them its own way on each system. */
export const fingerprint = (bytes) => createHash("sha256").update(bytes.includes(0) ? bytes : bytes.toString("utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 16);

export const isJs = (path) => JS.includes(extname(path));

/** Every node of a syntax tree, with the nodes above it, nearest last. The list is one and the same: copy it to keep it. */
export function visit(node, see, above = []) {
  see(node, above);
  above.push(node);
  for (const key in node) {
    const value = node[key];
    if (value === null || typeof value !== "object") continue;
    if (typeof value.type === "string") visit(value, see, above);
    else if (Array.isArray(value)) for (const one of value) if (one !== null && typeof one.type === "string") visit(one, see, above);
  }
  above.pop();
}

const keyOf = (key) => (key.type === "PrivateIdentifier" ? `#${key.name}` : key.name ?? String(key.value ?? "?"));

/** The name a node gives to what it holds, or null. */
function nameOf(node) {
  if (["FunctionDeclaration", "ClassDeclaration"].includes(node.type)) return node.id?.name ?? "default";
  if (node.type === "VariableDeclarator") return node.id.type === "Identifier" ? node.id.name : null;
  if (["MethodDefinition", "PropertyDefinition"].includes(node.type) && !node.computed) return keyOf(node.key);
  return null;
}

function jsSymbols(tree) {
  const out = [];
  visit(tree, (node, above) => {
    const name = nameOf(node);
    if (!name) return;
    const path = [...above.map(nameOf).filter(Boolean), name];
    out.push({ name: path.join("."), start: node.start, end: node.end });
  });
  return out;
}

function jsExports(tree) {
  const out = [];
  for (const node of tree.body) {
    if (node.type === "ExportDefaultDeclaration") out.push("default");
    if (node.type !== "ExportNamedDeclaration" || node.source) continue;
    for (const s of node.specifiers) out.push(s.exported.name ?? s.exported.value);
    const d = node.declaration;
    if (d?.id) out.push(d.id.name);
    for (const v of d?.declarations ?? []) {
      if (v.id.type === "Identifier") out.push(v.id.name);
      for (const p of v.id.properties ?? []) out.push(p.value?.name ?? p.argument.name);
    }
  }
  return out;
}

/** The end of the brace block that opens at or after `at`. */
function blockEnd(text, at) {
  let depth = 0;
  for (let i = text.indexOf("{", at); i >= 0 && i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return i + 1;
  }
  return text.length;
}

function textSymbols(text, ext) {
  const out = [];
  if (ext === ".ps1") for (const m of text.matchAll(/^function ([\w-]+)/gm)) out.push({ name: m[1], start: m.index, end: blockEnd(text, m.index) });
  if (ext === ".py") {
    for (const m of text.matchAll(/^(?:def|class) (\w+)/gm)) {
      const rest = /\n(?=[^\s#)])/.exec(text.slice(m.index + 1));
      out.push({ name: m[1], start: m.index, end: rest ? m.index + 1 + rest.index : text.length });
    }
  }
  return out;
}

export class Source {
  constructor(path, bytes) {
    this.path = path;
    this.ext = extname(path);
    this.binary = bytes.includes(0) || /\.(png|webp|jpg|woff2|wav|wasm|ico)$/.test(path);
    this.text = this.binary ? "" : bytes.toString("utf8").replace(/\r\n/g, "\n");
    this.lines = this.binary ? 0 : this.text.split("\n").length - (this.text.endsWith("\n") ? 1 : 0);
    this.sha = fingerprint(bytes);
    this.bundle = isJs(path) && this.text.length > BIG;
    this.comments = [];
    if (isJs(path) && !this.bundle) this.tree = this.#parse();
    this.symbols = this.tree ? jsSymbols(this.tree) : textSymbols(this.text, this.ext);
    this.exports = this.tree ? jsExports(this.tree) : [];
  }

  #parse() {
    const options = { ecmaVersion: "latest", allowHashBang: true, onComment: (_block, text, start) => this.comments.push({ text, start }) };
    try { return parse(this.text, { ...options, sourceType: "module" }); } catch (error) {
      this.comments = [];
      try { return parse(this.text, { ...options, sourceType: "script" }); } catch { throw new Error(`${this.path}: ${error.message}`); }
    }
  }

  lineOf(at) {
    if (!this.starts) {
      this.starts = [0];
      for (let i = this.text.indexOf("\n"); i >= 0; i = this.text.indexOf("\n", i + 1)) this.starts.push(i + 1);
    }
    let [low, high] = [0, this.starts.length - 1];
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (this.starts[mid] <= at) low = mid; else high = mid - 1;
    }
    return low + 1;
  }

  /**
   * The text a File Clause speaks of. `*` is the file; a symbol by its whole name or its last part; a text that begins a
   * call or a statement is all of it; a CSS selector is its rule; any other text found once is the object, or the line,
   * around it.
   */
  place(name) {
    if (name === "*") return this.text;
    const named = this.symbols.filter((s) => s.name === name);
    const found = named.length ? named : this.symbols.filter((s) => s.name.endsWith(`.${name}`));
    if (found.length > 1) throw new Error(`the place "${name}" is in ${found.length} symbols; write its whole name`);
    if (found.length) return this.text.slice(found[0].start, found[0].end);
    const at = this.text.indexOf(name);
    if (at < 0) throw new Error(`there is no place "${name}"`);
    if (this.text.indexOf(name, at + 1) >= 0) throw new Error(`the place "${name}" is found more than once`);
    if (this.tree) {
      let best = null, whole = null;
      visit(this.tree, (n) => {
        const begins = n.start === at && n.type === (name.includes("(") ? "CallExpression" : "ExpressionStatement");
        const holds = n.type === "ObjectExpression" && n.start <= at && n.end >= at + name.length;
        if (begins) whole = n;
        if (holds && (!best || n.end - n.start < best.end - best.start)) best = n;
      });
      best = whole ?? best;
      if (best) return this.text.slice(best.start, best.end);
    }
    if ([".css", ".less"].includes(this.ext)) return this.text.slice(at, blockEnd(this.text, at));
    const end = this.text.indexOf("\n", at + name.length);
    return this.text.slice(this.text.lastIndexOf("\n", at) + 1, end < 0 ? undefined : end);
  }
}
