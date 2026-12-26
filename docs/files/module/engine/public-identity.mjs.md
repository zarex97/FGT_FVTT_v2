---
file: module/engine/public-identity.mjs
sha: 460d96d51f0b72c3
runs: client
---
# module/engine/public-identity.mjs

What everybody sees of a Unit: its public name and picture.

## Does

One place for tokens, cards and lines. A hidden Servant shows its Class; a disguised one the Unit it copies. The viewer is never asked,
since a message and a token are one for all. `shownNameById` reads the world's actors and not the token's own.

## Holds

- `publicImageOf(actor)`, `publicIdentityOf(actor, board)` : `{name, img}`. `publicSpeakerFor(actor, board)` : a chat speaker with that name.
- `shownName(subject, board)` : of an actor or a board Unit. `shownNameById(id, board)`.

## Connects

- import module/rules/identity.mjs, module/rules/disguise.mjs, module/rules/snapshot.mjs : the name's rules
