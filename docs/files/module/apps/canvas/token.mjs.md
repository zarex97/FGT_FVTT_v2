---
file: module/apps/canvas/token.mjs
sha: 9d8d653b0e5d2043
runs: client
---
# module/apps/canvas/token.mjs

The token on the board: who sees it, whose face and name it shows, its side's colour, where it looks.

## Does

1. A Concealed Unit is not drawn for others. A Bloodmark shows only from near. A Unit in Jack's Mist shows to her side.
2. A Disguise gives each viewer the face, name and colours they are meant to believe. The owner and the GM see the truth.
3. The name is the public one to those who do not know the Unit, and its bars are hidden until its END is bought.
4. A click goes only to a token on the Level in view.
5. A double-click on another's Unit opens its Dossier.
What fields and marks let one see is kept for a quarter of a second, since it is asked for every token at every draw.

## Holds

- `FGTToken` : `isInteractable`, `isVisible`, `getDispositionColor()`, `refreshSide()`, `refreshFacing()`.
- `followDisguises()`, `forgetMarkSight()`.

## Connects

- hear @hook createActiveEffect, @hook deleteActiveEffect : a Disguise goes on or off
- hear @hook fgtMarkSight : forgets what it kept
- import module/engine/{board,intel,public-identity}.mjs : the board, what the side knows, names
- import module/rules/{bloodmarks,concealment,disguise,identity}.mjs : who sees what
- late-import module/apps/intel-window.mjs : the Dossier
