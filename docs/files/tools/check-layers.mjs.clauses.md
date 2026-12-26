# File Clauses: tools/check-layers.mjs

- F1 @ `importedLayers` : A late import is not seen.
  - has `(?:import|export)[^'"]*from`
- F2 @ `*` : A breach that ended must leave the list.
  - has `no longer imports from module/`
