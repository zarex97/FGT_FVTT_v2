---
file: tools/export-godot.mjs
sha: 5d229551eb748a45
runs: tool, Node
---
# tools/export-godot.mjs

Writes the content and the rules' tables as JSON for the port to Godot, which is paused.

## Does

It refuses a tree with uncommitted changes, since the file `content.lock` names one commit. Two runs on one commit write the same bytes. It clears the folder it writes to.

## Holds

Nothing is exported. `RULE_TABLES`, `CONTENT_SCHEMA`.

## Connects

- import module/domain/{attributes,enums,revisions,tables,war-rules}.mjs : tables and words
- import module/rules/{auras,bounded-fields,budget,concealment,count,derived,difficulty,elements,environment,facets,granted,identity,items,master-guard,movement,np-gate,np-scale,ordering,platforms,setup-rolls-normal,skill-theft,snapshot,stance,terrain,unit-groups,windows,zon}.mjs : tables written as code
- import module/rules/authoring/{ability,elements,phases,requirements,timing}.mjs, module/rules/damage/{instances,pipeline}.mjs, module/rules/targeting/vocabulary.mjs : the closed words
- import tools/lib/{load,content,model-check,foundry,godot-schema}.mjs : reading, compiling, the models
- path lang/en.json : the words, as a table
- run @program git by `execFileSync("git", ["status"` : are there changes
- run @program git by `execFileSync("git", ["rev-parse"` : which commit
- write @data <out>/*.json by `writeFileSync(join(OUT, ...name.split("/"))` : one file for each kind
- write @data <out>/content.lock by `writeFileSync(join(OUT, "content.lock")` : the commit and a sum of each file
