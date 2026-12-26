---
file: tools/oracle/record-lib.mjs
sha: fc8cdfbb354934d1
runs: tool, Node; under vitest
---
# tools/oracle/record-lib.mjs

Wraps a function so that each call and its answer are written down while a test runs.

## Does

A call that holds a function is counted and not written, unless its target allows it. At most 400 calls of one function are kept.

## Holds

- `recording(fn, impl, options)`.

## Connects

- import @npm vitest : `afterAll`, the test's name
- import module/rules/registry.mjs, tools/oracle/codec.mjs : the effects asked for, how a value is written
- env @env ORACLE_CAP, @env ORACLE_CONTENT_EFFECTS, @env ORACLE_OUT : how many, the port's effects, where to
- blind `readFileSync(path, "utf8")` : the port's effects
- blind `writeFileSync(join(out` : the calls of one test file
