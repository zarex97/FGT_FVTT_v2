---
file: module/apps/intel-window.mjs
sha: 05f6d2a124a79421
runs: client
---
# module/apps/intel-window.mjs

The Intel window: what a side knows of each Servant and Master that is not its own, and what it can buy.

## Does

1. The list has every Unit this side holds a Dossier on. A player sees their own side's; the GM picks one.
2. A page shows each Entry, open or with its price, and each Section with the abilities drawn from it. One that is gone from its bearer keeps the name the side learned.
3. Names and the picture are the public ones until the side knows who it is. An ability's text has its bearer's names taken out until then.
4. With the Information System off everything is open and nothing is sold.

## Holds

- `IntelWindow` : `open(unitId)`.
- `openDossierOnDoubleClick(token)` : did it take the click. `attachIntelControls()` : the button beside the board.

## Connects

- path templates/apps/intel.hbs : the page
- hear @hook updateActor, @hook updateJournalEntry, @hook createJournalEntry : draws again while it is open
- hear @hook getSceneControlButtons : its button
- import module/engine/{intel,intel-store,board,war,public-ability,public-identity}.mjs : the Notebook, the buying, names
- import module/rules/{intel,costs,public-ability,registry}.mjs : Entries, Sections, prices
- import module/domain/{base-attack,health,rank,tables}.mjs : the figures of a false view
