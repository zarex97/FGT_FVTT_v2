---
file: .claude/hooks/surprise-stop.mjs
sha: 01a39655ed56ef1f
runs: Claude Code, when a turn ends
---
# .claude/hooks/surprise-stop.mjs

Asks once for a Surprise record when a turn had a failure and wrote none.

## Does

It reads the turn's part of the transcript. A failed command, or a test runner's own words for a failure, counts. It never asks twice in a turn.

## Holds

`FAILURE` : what a failure looks like.

## Connects

- blind `readFileSync(0, "utf8")` : what Claude Code hands it
- blind `readFileSync(input.transcript_path, "utf8")` : the transcript
