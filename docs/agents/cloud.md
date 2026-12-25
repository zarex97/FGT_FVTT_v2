# The third workplace: Claude Code cloud sessions

Beside the PC and the VPS (`docs/agents/vps.md`), a Claude Code cloud session can run Foundry live. Each
session is a fresh, throwaway container: both repos are cloned into `/home/user`, and nothing outside git
survives the session.

| | Cloud session (Linux container) |
|---|---|
| Repo | `/home/user/FGT_FVTT_v2`, symlinked as `/opt/fvtt/data/Data/systems/fgt` |
| Foundry | the Node build in `/home/user/foundryVTT_copy/app`, 14.364, on Node 24 (`/opt/node24`), port 30000, no Docker |
| Data | `/opt/fvtt/data`, log in `/opt/fvtt/foundry.log` |
| Foundry source for tests | `../foundryVTT_copy`, 14.364, so a branch verified on 14.371 fails its loader here |
| Browser | Playwright's headless Chromium, WebGL2 in SwiftShader |

## Setting it up

The environment's setup script is `tools/cloud/setup.sh`. Paste the whole file into the environment's
settings (cloud environment menu in the session's title bar -> Edit -> Setup script); new sessions run it.
It installs Node 24 at `/opt/node24` and three commands:

- `fvtt-up` installs packages if needed, runs `npm run build`, links the system, starts Foundry and
  activates the licence from the environment variable `foundry_license`. It never prints the key.
  Exit 2: the variable is missing. Exit 3: Foundry still asks for a licence after activation.
- `fvtt-down` stops Foundry and waits until the port is free.
- `fvtt-world pull|push [world]` moves a world (default `fgt2026`) through the private repo
  `zarex97/fgt-worlds`. See *Moving the world* below.

The setup script cannot read the environment's variables, so the licence is read by `fvtt-up`, in the
session. Set `foundry_license` among the environment's variables.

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
merge, as on the VPS: decide which side is authoritative, close the world on **both** sides, then copy.

In a session, `zarex97/fgt-worlds` must be among the session's repositories:

- `fvtt-world pull` clones `/home/user/fgt-worlds` or fetches its `main`, replaces `Data/worlds/fgt2026` with
  the archive on `origin/main`, and restarts Foundry if it is up, since setup lists a newly copied world only after
  a restart. It reads `origin/main` whatever is checked out: the harness clones the repo onto the session's own
  branch, with no upstream, and a bare `git pull` there refuses.
- `fvtt-world push` packs the world and its modules, commits and pushes **the checked-out branch**: in a
  session that is the session's branch, not `main`, so the PC sees it only once it is merged. It refuses an
  archive over 95 MB (GitHub's file limit is 100 MB; past it the repo needs Git LFS).

Both refuse while the world is running (`/api/status` names it): return it to setup, or `fvtt-down`.
`FGT_WORLDS`, `FGT_WORLDS_URL` and `FGT_WORLD_MODULES` override the clone, its remote and the modules.

On the PC, from Git Bash in a clone of `fgt-worlds`, with Foundry closed:

```bash
# PC -> session
tar -czf fgt2026.tgz -C "$LOCALAPPDATA/FoundryVTT/Data" worlds/fgt2026 modules/restored-keep-levels
git add fgt2026.tgz && git commit -m "fgt2026 from the PC" && git push

# session -> PC
git pull && rm -rf "$LOCALAPPDATA/FoundryVTT/Data/worlds/fgt2026" \
  && tar -xzf fgt2026.tgz -C "$LOCALAPPDATA/FoundryVTT/Data"
```

## One licence

The key runs one instance. Stop the PC's desktop app and the VPS's `foundry` unit before `fvtt-up`, and run
`fvtt-down` before you go back to either.

## Things that bite

- **Activation is two POSTs on one session** (`dist/server/views/license.mjs`): `licenseKey`, then the EULA
  signature, which calls Foundry's licence server. The key alone leaves the server on `/license`.
  The signature lands in `/opt/fvtt/data/Config/license.json` and lasts the session.
- **v14 creates a world at `POST /create`** with `{action: "createWorld", id, title, system}`. `/setup`
  refuses `createWorld`. Launch is still `POST /setup` with `{action: "launchWorld", world}`.
- **The container has no world `fgt2026`** until `fvtt-world pull` brings one, or create a throwaway world
  on `fgt`.
- **Playwright runs on Node 22.** Run scripts with `NODE_PATH=$(/opt/node22/bin/npm root -g)
  /opt/node22/bin/node`, and launch Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader
  --ignore-gpu-blocklist`. Core shows its "hardware acceleration" warning on every load; the canvas still
  renders.
- **A client that turned on "Log every hook to the console"** (`fgt.logHooks`) prints about 1,600 lines a load.
  It is off by default. Filter a capture to `error` and `pageerror`.
- **`tools/fgt-world.mjs` works here** with `FGT_CHROME_EXE=/opt/pw-browsers/chromium`: `chrome:start`,
  `status`, `launch`, `join` and `rebuild` (34 s) ran on the first cloud audit (#353). It knows a cloud session
  by `/usr/local/bin/fvtt-up`: `status` probes :30000 instead of `systemctl`, `app:*` refuse and name
  `fvtt-up` / `fvtt-down`, and Chromium gets `--no-sandbox`, which it needs as root.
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
