# File Clauses: templates/hud/turn.hbs

- F1 @ `*` : Delay and End Turn are for the side whose Turn it is.
  - before `{{#if isMyTurn}}` `data-action="delay"` `data-action="endTurn"`
