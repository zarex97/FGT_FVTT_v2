---
file: tools/validate-content.mjs
sha: 7a49d8fa7cd6ec25
runs: tool, Node
---
# tools/validate-content.mjs

Checks the content: first the sources, then each compiled document against Foundry's real data models.

## Does

A warning is printed and lets it pass. An error, or a key the model would drop, ends it with 1.

## Holds

Nothing is exported.

## Connects

- import tools/lib/{load,content,model-check}.mjs : reading, the rules, the models
