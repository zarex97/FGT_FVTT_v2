# File Clauses: .github/workflows/ci.yml

- F1 @ `*` : Lint, content, tests and packs, in that order.
  - before `npm run lint` `npm run validate:content` `npm test` `npm run build:packs`
