# Findings

Faults met while the Atlas was written, not fixed. The docs describe the code as it is. One line each: place, what is
wrong, what it does. The user chooses what to fix. A line leaves when its fix lands.

## Comments that stand in the wrong place

- `module/domain/tables.mjs` : the comment of `lookup` stands above `HOME_BASE_ESCAPE_MODIFIER`, under that constant's own.
- `module/domain/enums.mjs` : the comment "Contract states" stands above `REACTIONS`; `CONTRACT_STATES` has none.
- `module/net/operations.mjs` : the comments of `OPERATIONS`, `resolveAttack`, `closeDeclarationWindow`, `delayTurn` and
  `discoverRoll` each stand one entry above their own, over another's comment.
- `module/config.mjs` : "The published fixed-operator fraction table" stands over nothing; the table is gone.
- `module/data/misc.mjs`, `module/settings.mjs`, `module/engine/war.mjs` : name `rules/war-rules.mjs`, which is in `domain/`.

## A player's console can act as the GM

- `module/net/socket.mjs`, `#handleRequest` : takes who asks from the message (`msg.userId`). Foundry's server gives the true
  sender beside it, and `#onReceive` drops it. A player who writes the GM's id in the message passes every authorizer.
- `module/net/operations.mjs`, `createTargetRegion` : the authorizer asks only for the flag and grid shapes, and the GM then
  creates the Region as it was sent, `behaviors` and all. A behaviour that runs a script would run as the GM made it.

## Settings and switches that do nothing

- `module/settings.mjs` : `showDamagePreview` and `autoDeclineLuckBelow` are shown to every player and read by nothing.
  `test/unit/settings-are-read.test.mjs` misses them: it looks only for `s("…")`, and these are registered in full.
- `module/config.mjs` : `ruleElements` is described as the place where a module adds one, and nothing reads it. `effects`
  and `dice` say "Populated at `setup`" and never are. `gates` and `budgets` are read by nothing.
- `module/engine/budget.mjs`, `maxima` : reads the setting `budgetMaxima`, which nothing registers, so it is always empty.
- `module/net/operations.mjs`, `discoverRoll` : requested by nothing. Its test lists it as known dead.
