---
file: .claude/hooks/surprise-count.mjs
sha: b93d5629c80628a9
runs: Claude Code, at a session's start
---
# .claude/hooks/surprise-count.mjs

Says how many Surprises wait for a review, when there are five or more.

## Does

One line, put into the session's first words.

## Holds

Nothing is exported.

## Connects

- import .claude/hooks/surprise-lib.mjs : the count
- env @env CLAUDE_PROJECT_DIR : the repo's folder
