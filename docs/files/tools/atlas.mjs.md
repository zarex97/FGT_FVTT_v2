---
file: tools/atlas.mjs
sha: 54db777948b7b687
runs: tool, Node; in `npm run lint`
---
# tools/atlas.mjs

The Atlas's command: checks every doc and Twin, shows one file, starts a new doc, stamps one, writes the map.

## Does

The same file as in `zarex97/grail-tactics`, where its tests are. Without a word it checks and ends with 1 on a problem. `show`, `new`, `stamp` and `map` are the others. Change it there, and copy it here.

## Holds

- `readAtlas(repo)`, `problems(atlas)`, `mapText(atlas)`, `pendingText(atlas)`.

## Connects

- import tools/lib/atlas/{source,links,docs,repo}.mjs : its parts
- run @program git by `execFileSync("git", ["ls-files"` : which files there are
- write docs/files/MAP.tsv, docs/files/PENDING.txt by `writeFileSync(join(repo, path), text)` : the map
- blind `readFile(sources.get(f), places)` : no file read, but the function of `links.mjs`
- blind `readFileSync(join(repo, f))` : every file of the repo
- blind `readFileSync(join(repo, HOME, at), "utf8")` : every doc
- blind `readFileSync(other, "utf8")` : its Twin
- blind `readFileSync(at, "utf8")` : the map as it stands, or a doc to stamp
- blind `writeFileSync(at, readFileSync(at, "utf8")` : the stamp
