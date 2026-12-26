---
file: module/apps/chat/cards.mjs
sha: 88a03eba7edff363
runs: client
---
# module/apps/chat/cards.mjs

The attack's card in the chat: it is made, drawn again for each reader, and its buttons are answered.

## Does

1. The message keeps a card that anybody may read. Each client draws its own over it: names, breakdown, effects, rolls and buttons are what that reader may see.
2. While the new drawing is made, the last one this client drew stands in, so the public one does not flash.
3. Its buttons ask the GM's client: a step of the ladder, a Command Spell, a pass, Continue. A Teleport asks where to land before it is paid.
4. When a Counter is offered to one's Unit, the action bar is armed, and again after a reload.
5. A Noble Phantasm's declaration plays its band. A Skill's card is filled by the same rules.

## Holds

- `renderAttackCard({state, attacker, ability, targets})` : makes the message. `updateAttackCard(message, state)`.
- `activateChatListeners()`, `resumeCounterArming()`.
- `promptOptions(prompt, state)`, `refuseCoveredEvade(options, covering)` : the buttons. `PROMPTS` : passed on.

## Connects

- path templates/chat/attack.hbs : the card
- hear @hook createChatMessage, @hook renderChatMessageHTML : a new card, a card drawn
- hear @hook updateActor, @hook createActor, @hook deleteActor, @hook createItem, @hook updateItem, @hook deleteItem : forgets whose names this reader may read
- ask @operation advanceProcess, @operation spendCommandSpell, @operation passCommandSpells, @operation closeDeclarationWindow : a button's press
- import module/engine/{await-timeout,board,combat-process,command-spells,intel,player-wait,public-ability,public-identity,war}.mjs : the state and what may be said
- import module/rules/{card-visibility,cover,effect-instance,explain,preview,registry,roll-log}.mjs : what each may see, the breakdown
- import module/apps/chat/{surface,cut-in}.mjs, module/apps/hud/action-bar.mjs, module/apps/ui-style.mjs : its look, the bar
- late-import module/engine/attack.mjs, module/engine/await-timeout.mjs, module/net/socket.mjs, module/apps/canvas/targeting-layer.mjs : the preview, deciding for one, the question, a landing
