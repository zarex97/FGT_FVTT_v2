---
file: test/helpers/subject.mjs
sha: 1b487c35e5ae47c4
runs: under vitest
---
# test/helpers/subject.mjs

Makes a test's Units from the content, through the real steps.

## Does

A Unit is named from the content, or described as its source would be. It is compiled, kept by the data model, put in a test world and projected. A test may change what was written and what the world holds, never the projection.

## Holds

- `withSubjects(specs, fn, options)`, `prepareSubjects()`, `subject(spec, options)`.

## Connects

- import tools/lib/load.mjs, tools/lib/content.mjs, tools/lib/foundry.mjs : the content, compiled
- import test/helpers/world.mjs : the world
- late-import module/rules/registry.mjs, module/rules/snapshot.mjs : effects, the projection
