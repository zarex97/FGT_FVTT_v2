---
file: test/helpers/engine.mjs
sha: 11095be710856940
runs: under vitest
---
# test/helpers/engine.mjs

Loads the attack engine without a client.

## Does

It installs Foundry's data layer and the windows' stand-ins first, or the load throws.

## Holds

- `importAttack()`.

## Connects

- import tools/lib/foundry.mjs, test/helpers/client-api.mjs : what must be there first
- late-import module/engine/attack.mjs : the engine
