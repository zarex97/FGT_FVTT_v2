---
file: tools/lib/lobby-manifest.mjs
sha: a5714a779c5d6877
runs: tool, Node
---
# tools/lib/lobby-manifest.mjs

Chooses what the Lobby needs of the War Rules, the Servants and the Master Essences.

## Does

It asks the same functions as the setup window, so both offer the same. The list of sides is left out, since the Lobby makes it from people. A text that is missing stops it.

## Holds

- `lobbyManifest(compiled, lang)`.

## Connects

- import module/domain/war-rules.mjs, module/rules/{environment,master-essence,war-setup}.mjs : rules, Regions, Essences, who fits
