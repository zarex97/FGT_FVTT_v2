---
file: tools/lib/cdp.mjs
sha: eef6892acd00aa55
runs: tool, Node
---
# tools/lib/cdp.mjs

Runs a script in the page where the world is open.

## Does

It picks the GM's page first, then any page of the game. A text with `return` is a body; any other is one expression.

## Holds

- `foundryTarget()`, `evaluate(expression, {timeout})`.

## Connects

- import tools/lib/foundry-host.mjs : which pages are the server's
- env @env FGT_CDP_PORT : the browser's port, 9222 without it
- ask @address 127.0.0.1:9222/json/list by `/json/list` : its pages
