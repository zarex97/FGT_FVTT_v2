---
file: test/helpers/world.mjs
sha: 719241cf9983b7b2
runs: under vitest; `check-world.mjs`
---
# test/helpers/world.mjs

The test world: Foundry's real documents, with thin wrappers for what its client adds.

## Does

1. Each write goes through Foundry's own `updateSource`, and throws if anything was not kept as asked. Foundry would say nothing.
2. Dice, `Hooks` and settings' defaults are the real ones. A test sets faces, or a seed does.
3. Questions are shown to a user and answered from a script. One nobody expected, one shown to the wrong user, an answer or die left over, and an error in a listener all fail the test.
4. The engine's listeners are bound as at `ready`. It has two people, a GM and Player1, and one Combat.
5. It has no walls, no Regions unless given, and creates no Tokens.

## Holds

- `withWorld(spec, fn)`, `prepareWorld()`, `worldDefaults(spec)`, `keptByModel(documentName, data)`, `unmodelledActorTypes()`, `KNOWN_DROPS` : empty.

## Connects

- import tools/lib/foundry.mjs, test/helpers/foundry-client.mjs, test/helpers/client-api.mjs, module/domain/war-rules.mjs : Foundry, its dice, the windows, the War Rules
- late-import module/apps/prompt.mjs, module/net/socket.mjs, module/engine/listeners.mjs, module/engine/io.mjs, module/settings.mjs, module/rules/derived.mjs, module/rules/snapshot.mjs : the parts it runs for real
- hear @hook error : a listener that threw
- emit @hook preMoveToken, @hook moveToken, @hook combatRound, @hook combatTurnChange : what Foundry's client sends
- path docs/adr/0006-tests-and-build-run-real-foundry.md : named when a write is lost
