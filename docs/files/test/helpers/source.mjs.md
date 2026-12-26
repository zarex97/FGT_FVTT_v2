---
file: test/helpers/source.mjs
sha: aec7a4bda870801b
runs: under vitest
---
# test/helpers/source.mjs

Cuts one function's text out of a script, for a test that reads code.

## Does

From its first line to the next function, whatever the line ends are.

## Holds

- `functionBody(src, header)`.

## Connects

None.
