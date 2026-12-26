# File Clauses: tools/check-public-names.mjs

- F1 @ `unitNameReads` : A name read raw is found, unless it is marked; one under another variable is not seen.
  - run `["say(actor.name)", "say(actor.name) // fgt-name-ok: the GM's", "say(someone.name)"].map((l) => unitNameReads(l).length)` = `[1, 0, 0]`
