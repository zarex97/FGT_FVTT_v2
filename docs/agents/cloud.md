# The second workplace: Claude Code cloud sessions

Beside the PC (the VPS of `docs/agents/vps.md` is no longer used), a Claude Code cloud session can run Foundry live. Each
session is a fresh, throwaway container: its repos are cloned into `/home/user`, and nothing outside git
survives the session.

| | Cloud session (Linux container) |
|---|---|
| Repo | `/home/user/FGT_FVTT_v2`, symlinked as `/opt/fvtt/workshop/Data/systems/fgt` |
| Foundry | Grail Tactics' Workshop, built from `/home/user/grail-tactics` (14.371) on Node 26 (`/opt/node26`), port 30200, no Docker |
| Data | `/opt/fvtt/workshop`, log in `/opt/fvtt/workshop.log` |
| Foundry source for tests | `../grail-tactics/upstream`, 14.371 |
| Browser | Playwright's headless Chromium, WebGL2 in SwiftShader |

## Setting it up

The environment's setup script is `tools/cloud/setup.sh`. Paste the whole file into the environment's
settings (cloud environment menu in the session's title bar -> Edit -> Setup script); new sessions run it.
It installs Node 26 at `/opt/node26` and three commands. `zarex97/grail-tactics` must be among the session's
repositories: it is private and holds the server. On 2026-12-25 it ran in
a throwaway Ubuntu: set up twice, `fgt2026` pulled, started, stopped and pushed. Not yet run in a real session.

An environment holds one script, and this one is shared with PF2e: paste this file followed by `build/cloud/setup-pf.sh`
of `isaacsHBPF2e`. The two do not touch. PF2e keeps the licensed Foundry 14.364 on port 30000 with Node 24, its data in
`/opt/fvtt/data` and its log in `/opt/fvtt/foundry.log`, so it still needs `foundryVTT_copy` and `foundry_license`.

- `fvtt-up [world]` runs `npm run build`, builds Grail Tactics, links the system and starts the Workshop on that
  world (default `fgt2026`). Exit 2: the clone or the world is missing, or another
  world is up. Exit 3: it did not come up.
- `fvtt-down` closes the world, stops the Workshop and waits until its process is gone.
- `fvtt-world pull|push [world]` moves a world (default `fgt2026`) through the private repo
  `zarex97/fgt-worlds`. See *Moving the world* below.

No licence key is used, and the tools' default port is the Workshop's. The PC's true `fgt2026` has been on Grail
Tactics since 2026-12-25, so the script may be pasted. The archive in `fgt-worlds` is older: push the PC's world first.

## No credit in a session's commits

A session does not read the PC's `~/.claude/settings.json`. So `setup.sh` writes `~/.claude/settings.json`
with the `attribution` key and `~/.claude/CLAUDE.md` with the rule inside the container, for every repository
the environment opens. A new repository needs nothing committed.

Probed on 2026-11-06 in `To-Do-App`, which has no `.claude/`: the session was handed no attribution lines,
and its commit carried no trailer and no session link. No session ran without the script, so that the file
is what removed them is inferred. A project thread and a session across several repositories were not probed.

This repository still commits the key in `.claude/settings.json`, for an environment without the script. An
environment holds its own copy of the script: when this file changes, paste it again. The script does not
cover the footer a session's system prompt asks for on GitHub comments and reviews.

That key does not choose the author: sessions here have committed as `Claude <noreply@anthropic.com>`.
Set the Git identity among the environment's variables, which reach every repository the environment opens:

```
GIT_AUTHOR_NAME=zarex97
GIT_AUTHOR_EMAIL=131675618+zarex97@users.noreply.github.com
GIT_COMMITTER_NAME=zarex97
GIT_COMMITTER_EMAIL=131675618+zarex97@users.noreply.github.com
```

In a session, `git var GIT_AUTHOR_IDENT` shows what the next commit will carry. See ADR-0007.

## Moving the world

A session cannot be reached from outside and the PC cannot be attached to one, so a world travels through
the private repo `zarex97/fgt-worlds`: one `<world>.tgz` per world, packed relative to Foundry's `Data`
folder, holding `worlds/<world>` and the modules it needs (`restored-keep-levels`). The world does not
merge: decide which side is authoritative, close the world on **both** sides, then copy.

In a session, `zarex97/fgt-worlds` must be among the session's repositories:

- `fvtt-world pull` clones `/home/user/fgt-worlds` or fetches its `main`, replaces `Data/worlds/fgt2026` with
  the archive on `origin/main`; `fvtt-up` then starts it. It reads `origin/main` whatever is checked out: the
  harness clones the repo onto the session's own
  branch, with no upstream, and a bare `git pull` there refuses.
- `fvtt-world push` packs the world and its modules, commits and pushes **the checked-out branch**: in a
  session that is the session's branch, not `main`, so the PC sees it only once it is merged. It refuses an
  archive over 95 MB (GitHub's file limit is 100 MB; past it the repo needs Git LFS).

Both refuse while the world is running (`/api/status` names it): `fvtt-down` first.
`FGT_WORLDS`, `FGT_WORLDS_URL` and `FGT_WORLD_MODULES` override the clone, its remote and the modules.

On the PC, from Git Bash in a clone of `fgt-worlds`, with the Workshop closed:

```bash
# PC -> session
tar -czf fgt2026.tgz -C "$LOCALAPPDATA/GrailTactics/workshop/Data" worlds/fgt2026 modules/restored-keep-levels
git add fgt2026.tgz && git commit -m "fgt2026 from the PC" && git push

# session -> PC
git pull && rm -rf "$LOCALAPPDATA/GrailTactics/workshop/Data/worlds/fgt2026" \
  && tar -xzf fgt2026.tgz -C "$LOCALAPPDATA/GrailTactics/workshop/Data"
```

## Things that bite

- **The container has no world `fgt2026`** until `fvtt-world pull` brings one. `fvtt-up --make scratch` makes a
  throwaway one; its passwords are in the log. It refuses to make a `fgt2026`, which a push could put over the
  true one.
- **Playwright runs on Node 22.** Run scripts with `NODE_PATH=$(/opt/node22/bin/npm root -g)
  /opt/node22/bin/node`, and launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader
  --ignore-gpu-blocklist`. Core shows its "hardware acceleration" warning on every load; the canvas still
  renders.
- **A client that turned on "Log every hook to the console"** (`fgt.logHooks`) prints about 1,600 lines a load.
  It is off by default. Filter a capture to `error` and `pageerror`.
- **`tools/fgt-world.mjs` works here** with `FGT_CHROME_EXE=/opt/pw-browsers/chromium`: `chrome:start`,
  `status`, `launch`, `join` and `rebuild` (34 s) ran on the first cloud audit (#353). It knows a cloud session
  by `/usr/local/bin/fvtt-up`: `status` probes the port instead of `systemctl`, `app:*` run
  `fvtt-up` / `fvtt-down` on port 30200 and refuse on another, and Chromium gets `--no-sandbox`, which it needs as root.
- **A player's page is a second browser**, never a second tab (both tabs would share one cookie): start one
  with `FGT_CDP_PORT=9223 FGT_CHROME_PROFILE=/tmp/chrome-player1 FGT_USER=Player1`, `chrome:start` then
  `join Player1`, and evaluate in it with `FGT_CDP_PORT=9223 node tools/fgt-eval.mjs`. Drive clicks with
  Playwright's `chromium.connectOverCDP` on either port; Playwright resolves only through `createRequire` on
  Node 22's global root (`NODE_PATH` does not reach an ES module).
- **A headless page renders at 1–3 FPS.** Screenshots can be stale: read the DOM and the chat, not the picture.
  Canvas clicks land; hover cards lag. Press `Escape` only inside a targeting session, or Foundry's menu opens
  over the bar.
- **Run the suite with Foundry down.** Beside a live Foundry and two headless browsers, 37 tests timed out on a
  tree that passed alone (#353): `fvtt-down`, close the browsers, then `npx vitest run --maxWorkers=4`.
- **Commit early.** The session's worker can restart under you; the working copy survived the one on #353, but
  only git is promised.
