---
file: tools/export-survival.mjs
sha: 43d1bf3f591bc5d5
runs: tool, Node
---
# tools/export-survival.mjs

Writes the Routes of `survival-routes.mjs`, and the keys the content uses, as a fixture for the port to Godot.

## Does

A route by a function goes out as the function's name. Changes that are not committed stop it.

## Holds

Nothing is exported.

## Connects

- import tools/lib/{load,content,foundry,survival-routes}.mjs : reading, compiling, the models, the Routes
- run @program git by `execFileSync("git", ["status"` : are there changes
- run @program git by `execFileSync("git", ["rev-parse"` : which commit
- write @data <out>/routes.json by `writeFileSync(join(OUT, "routes.json")` : the fixture
