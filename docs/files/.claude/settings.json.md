---
file: .claude/settings.json
sha: 3cc0efb19903b045
runs: Claude Code
---
# .claude/settings.json

This repo's settings for Claude Code: no AI credit, the two hooks, two plugins.

## Does

It is read when a session starts here.

## Holds

`attribution`, `hooks`, `enabledPlugins`.

## Connects

- run .claude/hooks/surprise-count.mjs by `/.claude/hooks/surprise-count.mjs` : at the start
- run .claude/hooks/surprise-stop.mjs by `/.claude/hooks/surprise-stop.mjs` : at a turn's end
