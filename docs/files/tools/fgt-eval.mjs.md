---
file: tools/fgt-eval.mjs
sha: cc52a934c6c8119f
runs: tool, Node
---
# tools/fgt-eval.mjs

Runs one expression in the open world and prints the answer.

## Does

The text comes as an argument or on the input. With `return` in it, it is taken for a body.

## Holds

Nothing is exported.

## Connects

- import tools/lib/cdp.mjs : the browser
