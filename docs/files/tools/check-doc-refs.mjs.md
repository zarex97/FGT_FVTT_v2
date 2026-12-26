---
file: tools/check-doc-refs.mjs
sha: 6a18ea2fcb1dbe86
runs: tool, Node; in `npm run lint`
---
# tools/check-doc-refs.mjs

Fails when the code names a chapter `docs/….md` that is not there.

## Does

It looks at `module`, `tools`, `test`, the packs' sources and two files of the root. It reads names of files in `docs/` itself, not in its folders.

## Holds

`REF` : what counts as a mention.

## Connects

- blind `readFile(file, "utf8")` : every file it looks at
