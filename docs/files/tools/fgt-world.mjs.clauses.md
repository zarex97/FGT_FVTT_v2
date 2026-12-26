# File Clauses: tools/fgt-world.mjs

- F1 @ `shutdown` : The Workshop is ended whole; an ordinary Foundry is sent to its setup page.
  - before `if (HOST.edition) return appStop()` `JSON.stringify({ shutdown: true })`
- F2 @ `secretFrom` : With no file there is no password.
  - has `existsSync(file) ? readFileSync(file, "utf8").trim() : ""`
