---
file: module/engine/copy.mjs
sha: d69504c40d801687
runs: client (the GM's)
---
# module/engine/copy.mjs

Skills copied from other Servants: Scáthach's and Chiron's.

## Does

How many, at which Rank and clock is read from the ability that grants it. The pick falls due when the War starts or the Servant joins; the GM
sees the list first, or under `clock` the player gets it whole. The player's list has tags. Picking again replaces the old copies.

## Holds

- `copyGrantSpec(grant)`, `copyGrantOf(actor)`, `offerCopies({copierId, prefer})`, `askCopies({copierId, offered, owed})`, `grantPicked(spec)`, `grantCopies({copierId, picks, grantedBy})`.
- `markCopyPicksDue({actorIds, open})`, `owedPicksHere(board)`, `attachCopyPick()`, `grantTaughtCopy({teacher, learner, copy})`.

## Connects

- hear @hook canvasReady, @hook createToken : a pick may be owed here
- import module/rules/copy.mjs : what may be copied
- import module/engine/{ask,board,player-wait,public-ability,public-identity,war}.mjs : asks, the Units, tags and names
- late-import module/apps/copy-dialog.mjs : the GM's list
