# File Clauses: module/apps/hud/turn-panel.mjs

- F1 @ `onEndTurn` : What is still owed stops it, though the button was pressed.
  - before `if (!verdict.ok)` `await combat.nextTurn()`
- F2 @ `turnContext` : Only a GM with a War gets the door to its rules.
  - has `Boolean(game.user?.isGM && combat)`
