---
file: tools/check-layers.mjs
sha: 635f190991c9dc5c
runs: tool, Node; in `npm run lint`
---
# tools/check-layers.mjs

Fails when a layer imports from one it may not: domain, rules, engine, apps.

## Does

Three known breaches are listed with a reason, and one that is gone must leave the list. It sees `import … from` only, not `import()`. A folder that is no layer (`content`, `migration`) is not checked, in either direction.

## Holds

- `layerOf(absolute)`, `importedLayers(absolute, source)`.

## Connects

- import eslint.config.mjs : `ALLOWED` and `LAYERS`
- path module/documents/combat.mjs, module/engine/attack.mjs, module/net/operations.mjs : the known breaches
- blind `readFile(file, "utf8")` : every script of `module/`
