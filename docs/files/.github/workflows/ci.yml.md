---
file: .github/workflows/ci.yml
sha: 6ac4743e7f363d35
runs: GitHub, on every push
---
# .github/workflows/ci.yml

Runs the checks: lint, content, templates, tests, packs, styles, manifest.

## Does

Foundry's code comes from the private repo `grail-tactics`, four folders only, by a secret that can read.

## Holds

One job.

## Connects

- run package.json by `npm run lint` : its scripts
- run tools/check-manifest.mjs by `node tools/check-manifest.mjs` : last, since it needs the built styles
- load @repo zarex97/grail-tactics by `repository: zarex97/grail-tactics` : `upstream/common` and three parts of the client
