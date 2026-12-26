# File Clauses: tools/lib/references.mjs

- F1 @ `rewriteReferences` : A mark becomes a link with the thing's name.
  - run `rewriteReferences("Apply @effect[burn].", new Map([["effect:burn", { uuid: "U", name: "Burn" }]]))` = `{ text: "Apply @UUID[U]{Burn}.", problems: [] }`
