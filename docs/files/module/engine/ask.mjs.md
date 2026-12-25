---
file: module/engine/ask.mjs
sha: ba4bfb204f202e10
runs: client (the GM's asks)
---
# module/engine/ask.mjs

Asks a question of the player whose Unit it is about.

## Does

Under the policy `ask` it goes to an owner who is here, else to this client. Under `clock` it goes to the Unit's own player alone, waits for them
while they are away up to the War's cap, and then takes "declined". An owed answer has no clock and is asked again. Null always means declined.

## Holds

- `askOwner(actor, spec, options)`, `chooseFor(actor, spec, options)` : the picked ids.

## Connects

- import module/engine/player-wait.mjs, module/engine/war.mjs : whose question it is, how long to wait
- late-import module/net/socket.mjs : asks over the network, or opens the window here
