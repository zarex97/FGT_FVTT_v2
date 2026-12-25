---
file: module/engine/player-wait.mjs
sha: a5e8d84624e77c71
runs: client
---
# module/engine/player-wait.mjs

Whose answer a question waits for, how long, and what everybody reads meanwhile.

## Does

Under `clock` a Unit's questions belong to the player who last acted with it, noted by the War's GM on the Combat. Waiting ends when they connect
or the time is up. Every client is told whom the GM waits for. What was decided for somebody away is said on a card, only to its owners when the Unit is hidden.

## Holds

- `answersByClock()`, `playerOf(actor)`, `awayPlayerOf(actor)`, `playerAnswersFor(actor)`, `awayCapMs()`.
- `untilBack(user, ms)`, `absencesWaited()`, `attachWaits()`, `sayTakenFor(actor, what)`, `gmQuestions()`, `whileAsking(question, work)`.

## Connects

- import module/engine/board.mjs, module/engine/war.mjs, module/engine/public-identity.mjs, module/rules/concealment.mjs : owners, the rule, names, is it hidden
- late-import module/net/socket.mjs : tells the others
- hear @hook fgtOperation, @hook updateToken : who acts with which Unit
- hear @hook fgt.offlineWaits, @hook userConnected : whom the GM waits for, who comes and goes
- emit @hook fgtWaitsChanged, @hook fgtGMQuestion : for the pending panel
