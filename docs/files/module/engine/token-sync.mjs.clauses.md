# File Clauses: module/engine/token-sync.mjs

- F1 @ `placedTokensOf` : A token its scene no longer has is left out.
  - run ``((alive) => { const tokens = new Map(); const a = { id: "a", parent: { tokens } }, b = { id: "b", parent: { tokens } }; tokens.set("a", a); return [...placedTokensOf({ getDependentTokens: () => [a, b] })].map((t) => t.id); })()`` = `["a"]`
