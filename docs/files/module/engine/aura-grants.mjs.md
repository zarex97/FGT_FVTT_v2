---
file: module/engine/aura-grants.mjs
sha: b7315fb1b7d4085b
runs: client (the War's GM)
---
# module/engine/aura-grants.mjs

Keeps an effect that an aura grants on the Units it reaches, and takes it from the rest.

## Does

Any token, item, Turn or side that changes asks for a sync, 250 ms later and once for many. A change heard while one runs asks for one more.
One card says who gained and who lost.

## Holds

- `syncAuraGrants()` : `{added, removed}`. `scheduleAuraGrants()`. `AuraGrants` : `attach()`.

## Connects

- import module/rules/aura-grants.mjs, module/rules/registry.mjs, module/rules/effect-flow.mjs : who should hold it, and the entry
- import module/engine/landing.mjs, module/engine/intents.mjs : lands it as any effect lands
- import module/engine/board.mjs, module/engine/war.mjs : the board, and only the War's GM
- late-import module/engine/applier.mjs, module/engine/public-identity.mjs : writes, and the names on the card
- hear @hook combatStart, @hook updateCombat : the War begins, a Turn changes
- hear @hook createToken, @hook updateToken, @hook deleteToken : a Unit comes, moves or goes
- hear @hook updateActor, @hook createItem, @hook deleteItem : a defeat, a new side, an Item
