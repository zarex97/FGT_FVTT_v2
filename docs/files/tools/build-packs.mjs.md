---
file: tools/build-packs.mjs
sha: f6ebbdee56429e6b
runs: tool, Node
---
# tools/build-packs.mjs

Builds the compendium packs from the YAML sources.

## Does

It validates, compiles, holds each document against Foundry's real data models, and only then writes. A fault in any step ends it with nothing written. The world must be closed, since a running one holds the packs open.

## Holds

Nothing is exported.

## Connects

- import @npm @foundryvtt/foundryvtt-cli : `compilePack`
- import tools/lib/{load,content,model-check}.mjs : reading, checking, the models
- write @data .build/packs by `writeFile(join(stage` : each document as JSON, before it is packed
- write @data packs/<name> by `compilePack(stage, dest` : the databases Foundry opens
