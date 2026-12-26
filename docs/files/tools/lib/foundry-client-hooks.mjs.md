---
file: tools/lib/foundry-client-hooks.mjs
sha: 8707a6356185afcf
runs: tool, Node
---
# tools/lib/foundry-client-hooks.mjs

Lets plain Node load Foundry's dice.

## Does

It finds `@common/` in Foundry's copy and turns the dice's grammar into a script.

## Holds

- `initialize(data)`, `resolve(specifier, context, next)`, `load(url, context, next)`, `registerFoundryClientHooks(app)`.

## Connects

- blind `readFileSync(fileURLToPath(url), "utf8")` : the grammar
