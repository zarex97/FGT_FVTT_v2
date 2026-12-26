---
file: tools/smoke-world.mjs
sha: 4fce9345cb5f869f
runs: tool, Node
---
# tools/smoke-world.mjs

Opens a world in a browser and fails if it does not come up.

## Does

It takes a tab of its own, launches the world if it must, joins as a user and waits for `game.ready`. One thrown error ends it. Errors in the console count only with `--strict`.

## Holds

Nothing is exported. `PROBE` : how far the page is.

## Connects

- import tools/lib/foundry-host.mjs : the address
- ask @address 127.0.0.1:9222/json/new by `/json/new?about:blank` : a new tab
- ask @address 127.0.0.1:9222/json/close by `/json/close/` : closes it
