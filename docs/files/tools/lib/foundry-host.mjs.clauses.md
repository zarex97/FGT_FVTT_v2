# File Clauses: tools/lib/foundry-host.mjs

- F1 @ `hostFrom` : Only that port is the Edition.
  - run `[{}, { FGT_PORT: "30000" }].map((e) => hostFrom(e).edition)` = `[true, false]`
- F2 @ `stopWorkshop` : It waits for the lock to go, not only the port.
  - has `!existsSync(lock) && !await serverStatus(host)`
