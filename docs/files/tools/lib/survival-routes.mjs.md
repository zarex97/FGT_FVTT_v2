---
file: tools/lib/survival-routes.mjs
sha: 93b13831a3f0716c
runs: tool, Node
---
# tools/lib/survival-routes.mjs

Where each authored key goes after Foundry's data model: into the projection, or to a reader by name.

## Does

`survival.test.mjs` holds all content to it. A key with no route fails that test, so nothing can be lost in silence.

## Holds

- `UNIT_ROUTES`, `ABILITY_ROUTES`, `CONTRIBUTION_ROUTES`, `EFFECT_ROUTES`, `NESTED_ROUTES`, `TRANSFORMS`, `PROJECTIONS`.

## Connects

- path module/** : the readers it names
- path packs/_source/** : the sources an inner key was found in
- path templates/actor/details.hbs, tools/lib/content.mjs : two more readers
