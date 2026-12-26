---
file: module/apps/choice-dialog.mjs
sha: 6d21001ffb3413b2
runs: client
---
# module/apps/choice-dialog.mjs

A window to pick some things out of a list.

## Does

It holds one to the number asked: not more, and not fewer than the least. Closing it is a "no". Links in a description are shown as their words.

## Holds

- `ChoiceDialog` : `pick(spec, opened)`, the ids or null. `plainLinks(text)`.

## Connects

- path templates/apps/choice-dialog.hbs : the page
