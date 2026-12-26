---
file: tools/cloud/setup.sh
sha: 1ee6cba368b80e13
runs: tool, bash; a Claude Code cloud session
---
# tools/cloud/setup.sh

Sets up a cloud session: Node 26, and the commands `fvtt-up`, `fvtt-down` and `fvtt-world`.

## Does

1. It is pasted into the environment's settings and runs before the session starts. It may run twice.
2. `fvtt-up` builds the System and grail-tactics and starts the Workshop on 30200. `--make` makes a world to throw away, and refuses the name `fgt2026`.
3. `fvtt-down` ends it and waits until the databases are closed.
4. `fvtt-world pull` and `push` take the world from the private repo `fgt-worlds` and back. The last push wins. A running world is refused.
5. It turns AI credit off for the session.

## Holds

Three commands, written to `/usr/local/bin`.

## Connects

- run @program node by `nohup node "$GRAIL_HOME/build/grail.mjs"` : the Workshop
- run @program git by `git -C "$CLONE" push` : the world's repo
- load @address nodejs.org/dist by `https://nodejs.org/dist/$NODE_VERSION` : Node
