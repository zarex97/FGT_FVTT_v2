# File Clauses: .github/workflows/release.yml

- F1 @ `*` : Nothing is published before the checks and the build.
  - before `npm test` `npm run build:packs` `node tools/release.mjs` `softprops/action-gh-release`
