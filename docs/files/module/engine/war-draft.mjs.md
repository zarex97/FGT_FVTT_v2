---
file: module/engine/war-draft.mjs
sha: 16b691d1f63846ed
runs: client (the GM's)
---
# module/engine/war-draft.mjs

The draft of a War: what it starts from, drawing its slots, what is wrong with it, and building one with no window.

## Does

A new War starts from the world's defaults and keeps its own copy. A slot filled by hand is never drawn over. `buildFromDraft` refuses before it
writes anything, then builds, starts the War and lifts Foundry's pause. A failure while writing says so (`stage: "write"`), and part of a War may stand.

## Holds

- `TURNS_BY_WAR`, `openingDraft()`, `drawContainer(draft, container, catalogue, {force})`, `draftRefusals(draft, catalogue, essences)`.
- `buildFromDraft({rules, factions, picks, slots}, commit)` : `{ok, combatId}` or `{ok, stage, message}`.

## Connects

- import module/rules/war-setup.mjs, module/rules/factions.mjs, module/rules/master-essence.mjs, module/domain/war-rules.mjs : slots, sides, Essences, rules
- import module/engine/war.mjs, module/engine/summon.mjs, module/engine/master-essence.mjs, module/engine/war-setup.mjs : defaults, the catalogue, the build
