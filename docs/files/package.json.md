---
file: package.json
sha: 592fdf15b602f019
runs: tool
---
# package.json

The repo's commands and the packages they need.

## Does

`lint` runs ESLint, five checks of our own and the Atlas. `build` makes packs, styles and the Lobby's file. `test` runs everything.

## Holds

Nineteen scripts and eight packages, all for development.

## Connects

- run tools/check-layers.mjs, tools/check-writes.mjs, tools/check-public-names.mjs, tools/check-offers.mjs, tools/check-doc-refs.mjs, tools/atlas.mjs by `eslint module tools test && node tools/check-layers.mjs` : `lint`
- run tools/build-packs.mjs, tools/build-lobby-manifest.mjs, styles/src/fgt.scss, styles/src/classic/fgt.scss by `"build":` : `build`
- run tools/validate-content.mjs, tools/check-templates.mjs, tools/check-manifest.mjs, tools/smoke-world.mjs, tools/check-release.mjs, tools/release.mjs, tools/stage-to-yaml.mjs, tools/check-world.mjs by `"validate:content":` : one script each
