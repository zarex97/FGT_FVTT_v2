---
file: module/engine/budget.mjs
sha: b0a7f927e8d33536
runs: client
---
# module/engine/budget.mjs

Keeps what each Faction has left to do this Turn, and spends it.

## Does

It lies in a flag on the Combat, by Faction, and is emptied as that Faction's Turn starts. An Attack made outside one's own Turn costs nothing.
A Charmed Unit spends its charmer's. Between two Turns nothing may be spent. A player's client asks the GM's to write.

## Holds

- `budgetFor(combat, factionId)`, `affordable(combat, unit, action, {ignoring})` : `{ok, reason}`. `spend({combat, unit, action, ability, board})`, `reset(combat, factionId)`.
- `endTurnVerdict(combat, factionId, units)`, `rows(combat, factionId)` : for the bar. `FIRST_ROUND_REASON`, `OPENING_REASON`.

## Connects

- ask @operation setBudget : writes it on the GM's client
- emit @hook fgtBudgetChanged : the bar draws again
- import module/rules/budget.mjs, module/rules/environment.mjs : the arithmetic, the first Round's ban
- import module/engine/board.mjs, module/engine/war.mjs : the Round, the rules
- late-import module/net/socket.mjs : the question
