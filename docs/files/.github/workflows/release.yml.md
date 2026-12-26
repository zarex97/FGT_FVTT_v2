---
file: .github/workflows/release.yml
sha: 8b690b84e9206bd2
runs: GitHub, on a tag `v…`
---
# .github/workflows/release.yml

Checks, builds, stamps and publishes a release with `system.json` and `fgt.zip`.

## Does

All checks run again first. The sources of packs and styles are left out of the zip.

## Holds

One job. It may also be started by hand with a version.

## Connects

- run package.json by `npm run lint` : its scripts
- run tools/release.mjs by `node tools/release.mjs` : stamps the version
- run tools/release-notes.mjs by `node tools/release-notes.mjs` : the notes
- run tools/check-manifest.mjs by `node tools/check-manifest.mjs` : after the stamp
- load @repo zarex97/grail-tactics by `repository: zarex97/grail-tactics` : Foundry's code for the tests
