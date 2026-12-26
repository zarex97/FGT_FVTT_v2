---
file: test/helpers/client-api.mjs
sha: 95b7010501f4e7a2
runs: under vitest
---
# test/helpers/client-api.mjs

Stand-ins for Foundry's windows, which do not run in Node.

## Does

Only the base classes are stood in; the `ChoiceDialog` a test meets is the real one. Drawing hands the window to the running world, with the user it was shown to. A template is not drawn, but its data is kept as a card.

## Holds

- `bindWorld(world)`, `asUser(userId, fn)`, `HOLD` : a player who has not answered yet, `installClientApi()`.

## Connects

None.
