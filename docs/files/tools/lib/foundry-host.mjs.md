---
file: tools/lib/foundry-host.mjs
sha: e2b908dbdc39fd48
runs: tool, Node
---
# tools/lib/foundry-host.mjs

Which server the live tools speak to, and how the Workshop is started and stopped.

## Does

Port 30200 is the Workshop, which opens its one world by itself. Another port is an ordinary Foundry. The Workshop is stopped with a key from its own folder, and is only gone when its lock is.

## Holds

- `hostFrom(env)`, `HOST`, `serverStatus(host)`, `waitForWorld(world, options)`, `startWorkshop(world, options)`, `stopWorkshop(options)`.

## Connects

- env @env GRAIL_TACTICS_REPO : where grail-tactics is, else beside this repo
- ask @address localhost:30200/api/status by `/api/status` : is it up, with which world
- ask @address localhost:30200/workshop/stop by `/workshop/stop` : ends it
- run @program powershell by `spawn("powershell"` : `tools/workshop.ps1` of grail-tactics, hidden
- read @data workshop/workshop.key by `"workshop.key"` : the key to stop it
- blind `readFileSync(pidFile, "utf8")` : the process it started
- blind `readFileSync(log, "utf8")` : why it did not start
