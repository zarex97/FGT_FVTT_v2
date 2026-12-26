---
file: tools/stage-to-yaml.mjs
sha: a4cce929791bb0f3
runs: tool, Node
---
# tools/stage-to-yaml.mjs

Turns what the ability editor exported into source files of the packs.

## Does

It reads `packs/_staged`, writes the YAML into its folder of `packs/_source`, over a file of the same id, and deletes the staged one.

## Holds

- `shapeToYaml(shape)`, `destinationFor(shape)`.

## Connects

- import @npm yaml : writes YAML
- blind `readFileSync(join(staged, file), "utf8")` : one export
- blind `writeFileSync(out, shapeToYaml(shape), "utf8")` : the source file
