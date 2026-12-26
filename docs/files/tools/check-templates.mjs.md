---
file: tools/check-templates.mjs
sha: 495cb569a5f68178
runs: tool, Node
---
# tools/check-templates.mjs

Runs the checks of `lib/templates.mjs` over every template.

## Does

It ends with 1 on a fault. It is not in `npm run lint`; the workflow runs it by itself.

## Holds

Nothing is exported.

## Connects

- import tools/lib/templates.mjs : the checks
- blind `readFile(file, "utf8")` : every template
