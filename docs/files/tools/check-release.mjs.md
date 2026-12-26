---
file: tools/check-release.mjs
sha: 3ec13266e885bb09
runs: tool, Node
---
# tools/check-release.mjs

What must be so before a version is tagged.

## Does

The version must have the right form and stand in `system.json`. A changelog without its section is only noted.

## Holds

Nothing is exported.

## Connects

- read CHANGELOG.md by `readFile("CHANGELOG.md", "utf8")` : the section of the version
- read system.json by `readFile("system.json", "utf8")` : its version
