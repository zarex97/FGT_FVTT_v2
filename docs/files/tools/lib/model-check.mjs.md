---
file: tools/lib/model-check.mjs
sha: be973e783c85f82e
runs: tool, Node
---
# tools/lib/model-check.mjs

Builds each compiled document with Foundry's real classes and tells what was not kept.

## Does

An embedded Item that Foundry refused is told with the reason. The empty slots of a template are taken out first, but only of a template that stands alone.

## Holds

- `checkCompiled(entries)`, `partitionKnown(problems)`, `reportModelCheck(parts)`, `documentNameOf(compiled)`, `withoutKeys(value)`, `withoutTemplateSlots(value)`.

## Connects

- import tools/lib/foundry.mjs, tools/lib/known-drops.mjs : the classes, what is known
