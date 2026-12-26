---
file: tools/check-offers.mjs
sha: cf195369a4e88a6f
runs: tool, Node; in `npm run lint`
---
# tools/check-offers.mjs

Fails when a question to a player offers abilities that no gate was asked about.

## Does

It looks for `askOwner(` and `chooseFor(` in `engine` and `apps`, and follows the list they offer to where it was made. That must pass `offerable`, or carry a comment `fgt-offer-ok:` with a reason.

## Holds

- `abilityOffers(text)` : the faults of one file.

## Connects

- blind `readFile(path, "utf8")` : every script of the two folders
