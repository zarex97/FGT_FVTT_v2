---
file: tools/lib/templates.mjs
sha: 9d8fcc6410e5b233
runs: tool, Node
---
# tools/lib/templates.mjs

Finds in a template a helper Foundry does not have, and a list helper that would be handed nothing.

## Does

It reads the text only. It knows the helpers by a list of its own, not from Foundry's copy.

## Holds

- `FOUNDRY_HELPERS`, `checkTemplate(path, source)`.

## Connects

None.
