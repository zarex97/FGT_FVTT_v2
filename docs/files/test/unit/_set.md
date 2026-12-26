---
set: test/unit/*.test.mjs
runs: `npm test`
---
# test/unit/

The tests, one file for each rule, part or Servant.

## Does

They run in Node with Foundry's real data layer; none needs a browser. Run some with `npx vitest run test/unit/<name>.test.mjs`. While Foundry runs on the same PC use `--minWorkers=1 --maxWorkers=4`.

## Holds

| Name | Tests |
|---|---|
| a file of `module/rules` or `module/engine` (`costs`, `scheduler`, `zon`) | that part |
| a Servant (`karna`, `yan-qing-253-rulings`) | that sheet; the number is its audit's issue |
| `…-arena` | whole attacks played in the test world |
| `…-rulings` | what the user ruled |
| `…-live` | faults found on the board |
| `…-callsites`, `…-readers`, `…-one-reader` | guards that read the code: who calls what |
| `survival`, `field-ledger`, `rule-survival`, `known-drops`, `world-loud-prune` | guards against a key lost in silence |
| `authoring-*`, `content*`, `entry-keys-342`, `references` | the content's words and its build |
| `i18n`, `templates`, `styles`, `settings-are-read`, `module-graph` | the surfaces: words, pages, settings |
| `foundry-host`, `foundry-loader`, `lobby-manifest`, `release-notes`, `capabilities`, `sheet-kin`, `clauses` | the tools |

## Connects

None.
