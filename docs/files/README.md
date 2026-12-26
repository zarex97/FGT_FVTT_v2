# The Atlas of the System

What every file of this repo is, what it links to, and how. Written for an LLM to read, search and check. The words
**File Clause**, **Atlas** and **Twin** are in `CONTEXT.md`.

How to read a doc, a Twin and the map is one text for both repos: `docs/files/README.md` in `zarex97/grail-tactics`, where
the Atlas of our own edition of Foundry is. In short:

| You want | Read |
|---|---|
| what a file is and does | `docs/files/<path>.md` |
| facts about it you can check | `docs/files/<path>.clauses.md` |
| every link in and out of it | `node tools/atlas.mjs show <path>`, or `grep` the path in `MAP.tsv` |
| who reads a flag, setting, hook, socket operation | `grep "@flag process"`, `@setting`, `@hook`, `@operation` in `MAP.tsv` |
| files alike: tests, packs, sheets, art | `_set.md` in their folder |
| what has no doc yet, faults met while reading | `PENDING.txt`, `FINDINGS.md` |

`MAP.tsv` is large. Search it, never read it whole. Rows, with tabs: `F path part lines fingerprint doc role` and
`L from kind to lines names`.

- Kinds: `import`, `late-import` (`import()`), `reexport`, `type`, `path` (names the file), `partial`, `ask` and `serve` (a socket
  operation or route), `emit` and `hear` (a hook or event), `flag`, `setting`, `env`, `store`, `use` (a part of Foundry's
  `foundry` namespace), `say` (takes text from `lang/en.json`), and what a doc declares itself: `run`, `read`, `write`, `load`, `make`.
- An end that is no file begins with `@`. A doc need not speak of `type`, `use`, `say`, `flag`, `setting` and `get-global`.

A Twin's line is `` - F3 @ `place` : fact `` with its checks under it. `run`, `exports`, `json` and `link` prove the fact.
`has`, `lacks`, `before` and `count` prove only that the text it rests on still stands. `read` tells a reader what to look at.

## When a file changes

`npm run lint` fails and names the doc. Read the file again, mend the doc and the Twin, then
`node tools/atlas.mjs stamp <path>`, which also makes the map again. A new file: `node tools/atlas.mjs new <path>`.
A stamp says that both were read against the file. Never stamp to make the check pass.
