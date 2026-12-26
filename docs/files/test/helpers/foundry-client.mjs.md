---
file: test/helpers/foundry-client.mjs
sha: 733dcaa03cddda97
runs: under vitest
---
# test/helpers/foundry-client.mjs

Foundry's own dice and `Hooks`, for the test world.

## Does

The dice are the real ones; each face comes from the test. Every world gets a fresh copy of `Hooks`, since it keeps its listeners in itself.

## Holds

- `loadDice()`, `diceConfig(dice, face)`, `freshHooks()`.

## Connects

- import tools/lib/foundry.mjs : where Foundry's copy is
- load @data upstream/client/dice/_module.mjs by `clientFile("dice", "_module.mjs")` : the dice
- load @data upstream/client/helpers/hooks.mjs by `clientFile("helpers", "hooks.mjs")` : the hooks
