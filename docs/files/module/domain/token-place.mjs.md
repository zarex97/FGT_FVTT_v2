---
file: module/domain/token-place.mjs
sha: 496f8530aad93020
runs: everywhere; pure (layer domain)
---
# module/domain/token-place.mjs

Where a token stands as it was saved, not where its picture is while it walks.

## Does

While a token walks Foundry writes each drawn frame's place onto the document, and a window nobody looks at draws no frames.
So a GM Window read a Unit where it was not. `_source` holds the saved place.

## Holds

- `storedPlace(doc)` : `x`, `y`, `elevation`, `width`, `height`, `depth`, `shape`, `level` as saved; the document's own when nothing is.

## Connects

None.
