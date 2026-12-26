---
file: tools/release-notes.mjs
sha: b03462d34547ada4
runs: tool, Node; the release workflow
---
# tools/release-notes.mjs

Writes a release's notes, and never fails.

## Does

It takes the version's part of the changelog, or the Unreleased part, or the commits since the last tag, or one line.

## Holds

Nothing is exported.

## Connects

- read CHANGELOG.md by `readFile("CHANGELOG.md", "utf8")` : the notes
- run @program git by `["describe", "--tags"` : the last tag
- run @program git by `["log", "--no-merges"` : the commits since
- blind `writeFile(out` : the file the caller names, else `RELEASE_NOTES.md`
