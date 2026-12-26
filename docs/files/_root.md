---
set: .gitattributes, .gitignore, .graphifyignore, .impeccable/config.json, .codegraph/.gitignore, jsconfig.json, package-lock.json, CHANGELOG.md, CLAUDE.md, CONTEXT.md, DESIGN.md, LICENSE, PRODUCT.md, README.md
runs: repo
---
# _root/

The repo's own files at its root.

## Does

- `README.md` : the start for a person. It links to `docs/plan-archive/`, which is gone. `CHANGELOG.md` : what changed, by version.
- `CONTEXT.md` : the glossary. Its words are the ones to use. `CLAUDE.md` : how an agent works here, with the lessons.
- `PRODUCT.md`, `DESIGN.md` : for whom the interface is, and its look.
- `.gitignore` : packs, styles and the Lobby's file are built, so git does not hold them.
- `.gitattributes`, `.graphifyignore`, `.codegraph/.gitignore`, `.impeccable/config.json` : settings of tools. `jsconfig.json` : types for the editor.

## Holds

Nothing that runs.

## Connects

None.
