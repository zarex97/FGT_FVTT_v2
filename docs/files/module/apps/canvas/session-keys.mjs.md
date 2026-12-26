---
file: module/apps/canvas/session-keys.mjs
sha: 0c2fb9710a45e403
runs: client
---
# module/apps/canvas/session-keys.mjs

Takes a key press for an aiming session, so that Foundry does not act on it too.

## Does

Escape, Enter, Space, Tab and the arrows are taken. Any other key is told and left alone. While somebody types in a field it says nothing.

## Holds

- `sessionKey(event)` : the key, or null.

## Connects

None.
