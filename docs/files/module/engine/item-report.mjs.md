---
file: module/engine/item-report.mjs
sha: b9f7fab852bd6883
runs: client (the War's GM)
---
# module/engine/item-report.mjs

Says on a card that an Item was picked up, or refused.

## Does

It takes a log entry. Any entry but `itemPickedUp` and `itemRefused` gives no card.

## Holds

- `itemLine(entry, nameOfUnit, t)` : the HTML, or null. `postItemLine(entry)` : posts it, under public names.

## Connects

- import module/engine/war.mjs : only the War's GM posts
- late-import module/engine/public-identity.mjs, module/engine/board.mjs : the Unit's public name
