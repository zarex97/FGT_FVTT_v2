# File Clauses: module/engine/engine-ready.mjs

- F1 @ `markEngineReady` : Whoever waits goes on after it, and whoever comes later does not wait.
  - run ``await (async () => { const out = []; const p = whenEngineReady().then(() => out.push("late")); out.push("before"); markEngineReady(); await p; await whenEngineReady(); return out; })()`` = `["before", "late"]`
