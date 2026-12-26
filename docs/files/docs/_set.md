---
set: docs/*.md
runs: documentation
---
# docs/

The chapters of the design, `00` to `46`, the appendices `A` to `E`, and the list of Master Essences.

## Does

`00-index.md` lists them. The code points to a chapter by `@see docs/…`, and `check-doc-refs.mjs` holds those names. A change to the code changes its chapter in the same commit.

## Holds

`07` where each key goes, `40` the content's build, `43` the tools, `44` the tests, `45` the built Servants, `46` the audits.

## Connects

None.
