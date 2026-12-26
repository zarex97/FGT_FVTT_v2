---
file: tools/check-public-names.mjs
sha: 8dd1f03c3f73be4e
runs: tool, Node; in `npm run lint`
---
# tools/check-public-names.mjs

Fails when a line a player may read has a Unit's or an ability's real name.

## Does

It looks for `.name` on variables that hold Units or abilities, by their usual names, in `engine`, `apps` and `rules`. A safe one has a comment `fgt-name-ok:` with a reason; some files are let through whole. In `apps` it also asks each chat card for a speaker.

## Holds

- `unitNameReads(text)`, `abilityNameReads(text)`, `speakerlessCards(text)`, `NAME_READ`, `ABILITY_NAME_READ`.

## Connects

- blind `readFile(path, "utf8")` : every script of the three folders
