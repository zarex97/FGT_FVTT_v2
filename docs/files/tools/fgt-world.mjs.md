---
file: tools/fgt-world.mjs
sha: 41c9bc5c1209960c
runs: tool, Node
---
# tools/fgt-world.mjs

Starts and stops the server and its world, joins it as the GM, and builds the packs between.

## Does

1. On port 30200 it is the Workshop of grail-tactics; on another port an ordinary Foundry, driven through its setup page.
2. `rebuild` closes the world, builds, and opens it again.
3. Passwords are read from files the user wrote, and typed into the page.
4. In a cloud session it calls `fvtt-up` and `fvtt-down`.

## Holds

Commands `status`, `shutdown`, `launch`, `join`, `rebuild`, `app:start`, `app:stop`, `app:restart`, `chrome:start`, `up`.

## Connects

- import tools/lib/foundry-host.mjs : the port, the Workshop
- env @env FGT_CDP_PORT, @env FGT_CHROME_EXE, @env FGT_CHROME_PROFILE : the browser it drives
- env @env FGT_WORLD, @env FGT_USER : which world, who joins
- env @env FGT_FOUNDRY_EXE, @env FGT_ADMIN_PASSWORD_FILE, @env FGT_GM_PASSWORD_FILE : an ordinary Foundry, the password files
- blind `readFileSync(file, "utf8")` : a password file
- ask @address 127.0.0.1:9222/json/list by `/json/list` : the browser's pages
- ask @address 127.0.0.1:9222/json/version by `/json/version` : is the browser there
- ask @address localhost:30200 by `fetch(HOST.base` : does the server answer
- run @program Foundry by `spawn(FOUNDRY_EXE` : an ordinary Foundry
- run @program Chrome by `spawn(CHROME_EXE` : the browser
- run @program npm by `execFileAsync("npm"` : the build
- blind `fetch(`http://127.0.0.1:${PORT}/json/version`)` : the same question, asked again while it waits
- blind `fetch(HOST.base, { redirect: "manual" })` : the same
