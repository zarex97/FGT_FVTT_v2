---
file: tools/lib/atlas/docs.mjs
sha: 9c1e6da20f04a76d
runs: tool, Node
---
# tools/lib/atlas/docs.mjs

Reads a doc and its Twin, and holds both against the code. The same file as in grail-tactics.

## Does

It checks the fingerprint, the exports named, every link and blind call, and runs each File Clause's checks.

## Holds

- `readDoc(text)`, `readTwin(text)`, `checkPair(pair, atlas)`, `isGlobOf(path, globs)`, `QUIET`, `SAID` : kinds a doc may be silent on, kinds it may declare.

## Connects

- path tools/atlas.mjs : named in the line for a stale doc
- blind `import(pathToFileURL(full(f)).href)` : each file of `FIRST`
- blind `import(url)` : the file under test, for the check `run`
- blind `import(pathToFileURL(full(path)).href)` : another file a `run` loads by `load`
- import tools/lib/atlas/repo.mjs : `FIRST`
