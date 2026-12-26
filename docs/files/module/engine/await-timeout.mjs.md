---
file: module/engine/await-timeout.mjs
sha: 592982f2d630cd10
runs: client (the GM's clock)
---
# module/engine/await-timeout.mjs

The clock on a card that waits for an answer, and what is taken when it runs out.

## Does

The clock belongs to one prompt, not to its card, and is stored on the message. It stands still while the player is away, up to a cap. When it
runs out the free choice is taken and noted as a timeout. A prompt set to `hold` never runs out.

## Holds

- `policyForMessage(message, clock)`, `promptKey(state, prompt)`, `countdownFor(message, now)`, `armTimeout(message)`, `disarmTimeout(messageId)`.
- `applyExpiry(message, {away})`, `timeoutReaction(state, choice)`, `attachAwaitTimeouts()`.

## Connects

- hear @hook renderChatMessageHTML, @hook updateChatMessage, @hook deleteChatMessage : a card is drawn, moves on or goes
- hear @hook userConnected : a player went or came back
- import module/rules/await-policy.mjs, module/engine/combat-process.mjs : the default choice, the prompt
- import module/engine/{board,player-wait,war}.mjs : the Unit, who is away, how long
- late-import module/engine/attack.mjs : gives the answer
