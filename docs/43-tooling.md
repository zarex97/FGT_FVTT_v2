# 43 — Tooling: Builds, Checks, and Driving a Live World

## What it is

The system has no graphical build. Content is authored as YAML, compiled to LevelDB packs, and validated at build time. Code changes are tested against a real Foundry instance over the Chrome DevTools Protocol — a browser-driven simulator that shuts the world down, verifies Foundry starts correctly, and proves the packs load. Everything runs on the command line.

This chapter covers two halves. The first half is the **build pipeline**: YAML source → validation → pack compilation → release stamping. The second, which gets the most space, is the **live-world drivers**: a set of scripts that drive a real Foundry application from the command line to launch worlds, reload code, rebuild packs, and prove the system comes up correctly.

## Where it lives

| File | Role |
|---|---|
| `tools/validate-content.mjs` | Standalone content validation; runs in CI and before every pack build (`package.json:10`) |
| `tools/build-packs.mjs` | YAML source to LevelDB compendium packs; validation is a prerequisite (`tools/build-packs.mjs:19`) |
| `tools/stage-to-yaml.mjs` | Turns authored export JSON into pack source YAML (`tools/stage-to-yaml.mjs:1-3`) |
| `tools/check-manifest.mjs` | Manifest sanity checks: declared paths must exist; `socket` must be true (`tools/check-manifest.mjs:3-8`) |
| `tools/check-templates.mjs` | Template syntax checks over `templates/` (`tools/check-templates.mjs:1-4`) |
| `tools/check-layers.mjs` | Enforces the layer boundary; runs as part of `npm run lint` (`tools/check-layers.mjs:1-21`) |
| `tools/check-doc-refs.mjs` | Enforces that every `docs/…` reference in the source resolves, and that none point into `docs/plan-archive/`; also in `npm run lint` (`tools/check-doc-refs.mjs:26-33`) |
| `tools/check-release.mjs` | Pre-tag checks: version format, manifest version match, changelog section (`tools/check-release.mjs:1-13`) |
| `tools/release.mjs` | Stamps version and release URLs into `system.json` (`tools/release.mjs:1-9`) |
| `tools/release-notes.mjs` | Writes release notes for a version from changelog, commit log, or a placeholder (`tools/release-notes.mjs:1-20`) |
| `tools/fgt-world.mjs` | Drive Foundry app and world from command line: status, shutdown, launch, join, rebuild, app lifecycle, and browser control (`tools/fgt-world.mjs:1-30`) |
| `tools/fgt-eval.mjs` | Evaluate an expression inside the running Foundry tab over CDP (`tools/fgt-eval.mjs:1-16`) |
| `tools/fgt-reload.mjs` | Reload the Foundry tab and wait for `game.ready`; for code changes only (`tools/fgt-reload.mjs:1-12`) |
| `tools/check-world.mjs` | Holds the test world to a live one, and proves Foundry's two client-side Silent Drops live (`npm run check:world`) |
| `tools/lib/eslint-client-traps.mjs` | The `fgt/client-traps` lint rule: `update()` after `updateSource()`, `updateSource()` in a `preUpdate`, a `preCreate` edit to `data` |
| `tools/smoke-world.mjs` | Load a world in real Foundry, join, and fail if it does not come up; local gate, not CI (`tools/smoke-world.mjs:22-43`) |
| `tools/export-oracle.mjs`, `tools/oracle/` | Oracle cases for the Godot port: each call of a wrapped pure function a test makes, with its arguments and its return value (below) |
| `tools/extract-clauses.mjs` | A first draft of a Servant's Clause list from its Character Sheet — never the list itself, which step 1 of the per-Servant procedure builds by hand (`tools/extract-clauses.mjs:1-22`) |

## How it works

### The build pipeline

**Validation** reads YAML under `packs/_source/` and assets under `assets/`, reports errors and warnings, and aborts the build on any error (`tools/validate-content.mjs:1-32`). It is a prerequisite to every build.

**Pack compilation** is a three-step process (`tools/build-packs.mjs:26-79`):

1. **Load.** Validation runs first and fails the build if there are problems (`tools/build-packs.mjs:28`).
2. **Compile.** Each source file is compiled to a JSON document, embedded abilities are resolved through the actor, and every reference marker in descriptions is resolved against a single reference index so links cannot point at documents outside the build (`tools/build-packs.mjs:38-60`).
3. **Write.** Compiled documents are grouped by destination pack, written to a staging directory as JSON, and compiled to LevelDB using the Foundry CLI (`tools/build-packs.mjs:63-75`).

**Manifest and template checks** run as part of `npm run lint` but are not show-stoppers: template errors are reported, manifest errors are reported, and both are fatal (`tools/check-templates.mjs:34-35`, `tools/check-manifest.mjs:46-48`). The layer boundary check is a hard gate — a new violation fails the build.

**Release stamping** is a two-step gate (`tools/check-release.mjs:1-13`, `tools/release.mjs:1-9`):

1. **`npm run check:release -- VERSION`** runs *before* the tag is made, while the commit can still be changed. It verifies the version is semver, the changelog has a section or falls back gracefully, and the manifest matches (`tools/check-release.mjs:17-76`).
2. **`npm run release:stamp -- VERSION owner/repo`** (run in CI after the tag) stamps the version and release URLs into `system.json`, so Foundry installs the exact build not the latest (`tools/release.mjs:1-36`).

### Live-world drivers

These scripts drive a real Foundry application over the Chrome DevTools Protocol. They exist because some of the document-touching layer can only be proved in a live world — the `client/` half of Foundry, which does not import in Node, and anything that only shows once a world has come up (`tools/smoke-world.mjs:1-21`). The data layer itself is no longer among them: unit tests run Foundry's real `common/` classes through `tools/lib/foundry.mjs` (Ch. 44, ADR-0006).

**Browser and application control** (`tools/fgt-world.mjs:52-353`) opens a CDP-enabled Chrome instance and manages the Foundry process:

- `chrome:start` launches Chrome with `--remote-debugging-port` and a profile directory, waits for the debugger to answer.
- `app:start`, `app:stop`, `app:restart` spawn/kill the Foundry executable and poll its port until it answers.

**Which server** (`tools/lib/foundry-host.mjs`) is one rule for every live driver: `FGT_PORT`, 30200 by default: Grail Tactics' Workshop, which opens its one world by itself and has no setup screen. There `app:start [WORLD]` runs `tools/workshop.ps1` of the clone at `GRAIL_TACTICS_REPO` (default `../grail-tactics`; on Linux the unit `grail-workshop`) and repeats its line when it refuses, `launch` waits until `/api/status` names the world, `shutdown` and `app:stop` POST `/workshop/stop` with the key in `GRAIL_HOME/workshop` and wait until the process has let go of its data, and `rebuild` is stop, `npm run build`, start, with no browser needed. `join`, `fgt-eval` and `fgt-reload` differ in the port alone. `FGT_PORT=30000` is an ordinary Foundry, which the VPS still runs, and the paragraphs below describe it.

**World control** (`tools/fgt-world.mjs:160-302`) communicates with the running page via CDP:

- `status` reports the app, browser, pages, current world, and whether the game is ready.
- `shutdown` sends a POST to `/setup` with `{shutdown: true}` (the route is read from `Game#shutDown` in Foundry's own source), waits for the page to navigate to `/setup` or `/join`, then sleeps 2s for the LevelDB files to be released (`tools/fgt-world.mjs:184-205`).
- `launch WORLD` navigates to `/setup`, finds the world tile, clicks its play control (the same action a person would take), and waits for the page to reach `/join` or `/game` (`tools/fgt-world.mjs:213-253`). It is clicking the UI rather than using a private socket API because the UI route is the only one that stays supported.
- `join USER` fills the join form on `/join`, submits it, waits for `/game`, then polls `game.ready` for 60s (`tools/fgt-world.mjs:264-302`).
- `rebuild WORLD` chains `shutdown` → `npm run build:packs` → `launch` → `join`, printing only lines matching `packed|Built|error` (`tools/fgt-world.mjs:377-387`).

**Expression evaluation** (`tools/fgt-eval.mjs:1-97`) attaches to the running page, evaluates an expression over CDP, and prints the result as JSON. It detects piped input (a multi-statement script) and treats it as a body rather than an expression (`tools/fgt-eval.mjs:71-73`). Useful for exercising the document-touching layers without clicking the UI. With a player's tab open too (the two-tab kit, Player1 on `127.0.0.1`), it attaches to the GM's `localhost` `/game` page first (`tools/lib/cdp.mjs#foundryTarget`): an eval that landed on the player's page ran as Player1 and was refused the GM's writes.

**Page reload** (`tools/fgt-reload.mjs:1-64`) reloads the GM's page with cache bypass and polls `game.ready` for up to 60s. The GM's page is `lib/cdp.mjs#foundryTarget`'s pick, the `localhost` tab, as `fgt-eval` uses: with Player1's tab open beside it, a first-`/game` pick reloaded Player1 and left the GM, who writes, on the old code. Module sources are loaded once at page load, so every edit to `module/` is invisible to the live world until the page comes back (`tools/fgt-reload.mjs:5-12`).

### Sheet Kin

`tools/sheet-kin.mjs` finds each Clause's **Kin**: the Clauses on other sheets that state the same rule in the same or similar words. It reads the 469 sheets exported from the roster's Drive folders on 2026-10-21 into `char_orig_sheets/by-class/<Class>/`, with each file's Drive id in `manifest.json`. A Clause is normalized first, with numbers, Ranks, ◈ fractions and the bearer's first name masked. Two Clauses are Kin when their word pairs overlap at the threshold, 0.5 by default (`tools/lib/kin.mjs`). Grouping is leader-based, so a chain of near neighbours never fuses two unlike rules. At 0.5, 70% of the 19,083 Clauses sit in a group that spans two or more sheets. A sheet is built when a Servant file
names it (`kin.mjs#builtServantNames`); the name was read with its CRLF `\r` until 2026-10-23, and 13 built Servants
read as unbuilt. A Servant named apart from its sheet maps through `BUILT_ALIASES`: "U-Olga Marie" is the Beast
sheet "President", not the Pretender sheet of that name (#328).

It serves the survey that grows the Character model (`docs/model/`, `.claude/skills/survey-class`). A group given a verdict in `docs/model/ledger.json` is counted and not listed again, so each Class's survey reads less than the last. `kin` serves a new Servant's design: each Clause beside its Kin, and the built Servants among them.

```
node tools/sheet-kin.mjs survey Saber --out survey.md   # a Class's open groups and its residue
node tools/sheet-kin.mjs kin "Saber/Gawain"             # one sheet's Clauses beside their Kin
node tools/sheet-kin.mjs stats                          # corpus counts at three thresholds
```

The repo's 48 `Copia de` sheets are older snapshots: 43 differ from their Drive export, some in rules (`docs/surprises/2026-10-21-repo-sheets-differ-from-drive.md`).

### The capability lookup

`tools/capability.mjs` answers *does the engine already run this?* from the code, not from prose. Three of the survey's issues (#284, #287, #290) claimed gaps the engine already ran, because the answer came from the model's own words and a grep for one word (`docs/surprises/2026-10-21-survey-issues-claimed-built-gaps.md`).

`tools/lib/capabilities.mjs` builds one index:
- **The authoring vocabulary.** Elements, Phases, Requirements, Command Spell requirements, Timing Windows and ability fields, from `module/rules/authoring/`. Targeting anchors, shapes, choosers and relations. Option families, from `module/rules/facets.mjs`. Effect entry keys, handler actions, Actor fields, Effect definitions, Class Skills and Command Spells.
- **Each key's authors.** Every file in `packs/_source/` that authors it. A key the content authors without a descriptor still counts, such as a phase's own keys, `cooldown.countFrom`, or `linkedGroup.unitWeight`.
- **Each key's tests.** The `test/unit/` files that name it.
- **The model.** Each `keys:` line in `docs/model/*.md`, and the ledger's Shape labels, resolved to keys.

```
node tools/capability.mjs RankShift                       # keys matching a term, their authors and tests
node tools/capability.mjs --shape Item.wear               # a model field and the keys that run it, or its gap
node tools/capability.mjs --sheet docs/superpowers/specs/2026-10-19-yan-qing-clauses.md
```

`--sheet` annotates a Clause list **written by hand**, and never splits a sheet itself. Each Clause is matched first to its own sheet's wording, within its Ability. That wording's Kin then give:
- the ledger verdict;
- the keys, or the model's `none (#NNN)` gap;
- a precedent: the ability file of another built Servant that authors a Kin.

A built Servant is linked to its sheet by its `# Conversion source:` line. `test/unit/capabilities.test.mjs` holds four things:
- every model field carries a `keys:` line that resolves;
- every built Servant names an existing sheet;
- the #284 and #290 traps are found;
- the ledger's unmapped labels never grow.

### The Clause extractor

`tools/extract-clauses.mjs` reads a Character Sheet from `char_orig_sheets/` and emits a **first draft** of the Clause task list a Servant's audit issue carries — one line per Clause, grouped under its Ability, every Clause starting at `Untouched` ([Ch. 46 §46.1](46-roster-re-audit.md)). It was written to be the list, because transcribing Clauses by hand looked like the audit programme's mechanical bulk.

**It is not the list, and an audit issue is built by hand.** Both sheets held against its output were wrong in ways a reader trusts by accident: Semiramis' 114 Clauses became 104, and Quetzalcoatl's 56 became 113. It drops a preamble line that is not a statblock field in silence, files prose that introduces a list as a rule, splits a summon's statblock into one Clause per line, files a Unit's rules under whichever Ability was open, files a paragraph three Spells share under the last of them, and bundles sentences whose halves fail independently (#73). The twenty-four generated audit issues were deleted unworked on 2026-09-30; each is now opened when its audit starts, from a hand-built list, under the roster tracker: #112 for wave 1, its Class's tracker under #264 since 2026-10-21.

```
node tools/extract-clauses.mjs Asterios          # the draft, on stdout
node tools/extract-clauses.mjs --all --count     # how large each Servant's audit is
node tools/extract-clauses.mjs Dioscuri --json   # the parse, for another tool to read
```

The parsing lives in `tools/lib/clauses.mjs` and is pure, so it is tested against the whole corpus rather than against a fixture (`test/unit/clauses.test.mjs`).

**Its failure mode is the one the audit programme exists to find**, so it was built to be loud rather than tidy: anything the grammar cannot place is meant to be emitted as a Clause *and* reported on stderr with the line it came from. It does not yet manage that for every line — #73's preamble lines go in silence — which is one more reason its output is a draft. A short list that looked complete would manufacture, twenty-six times over, exactly the silent omission an audit is supposed to catch. What it reports is real work, not noise — a rule stated with neither a number nor a timing marker, a numbered list that restarts inside one Ability, two Clauses whose refs would collide, and the Clause a human has to name because the sheet states it in an Ability's opening line rather than as a numbered item.

**A ref is assembled from three parts, once**: the Unit tag on a sheet describing more than one Unit, the Ability's abbreviation, and the suffix. Asterios reads `ME.1`; Castor's half of the linked pair reads `CA.TGDC.p1`, because an unscoped sheet with four Units on it emits four Clauses called `SB` and a finding citing one of them names four Units. It is assembled when the Clause is made rather than patched afterwards, so that every warning quoting a ref names one that appears in the output — a warning pointing at a ref nobody can find sends the auditor looking for nothing.

**The one ref it cannot derive is looked up, not invented.** A rule stated on an Ability's *opening* line — Asterios' Mad Enhancement lockout, his Labyrinth's geometry — has no mechanical name, so the tool emits it as `.pre` and asks. `tools/lib/clause-names.json` holds the answers, keyed by Character Sheet: **31 across the audit programme's whole scope**, in a deliberately small vocabulary (`lock`, `dur`, `scope`, `geom`, `gate`, `buffs`). It is a file rather than a value typed into a GitHub issue because a ref is how a finding cites a Clause — §46.4-AT cites `ME.lock` — so the issue's refs have to be reproducible from the sheet. With it, Asterios' output *is* the thirty-Clause list his audit was run against, ref for ref, and a test holds it there.

**World conformance** (`tools/check-world.mjs`, `npm run check:world`) runs the same probes in the test world (`test/helpers/world.mjs`) and in the live one and reports where they disagree. Four probes are the loud prune's documented divergences — Foundry silently clamps, coerces, voids or discards a write that the model throws on — and three are live-only probes of Foundry's **client** layer, which no Node test can run: `update()` after `updateSource()` sends nothing, a `preCreate` edit to `data` never reaches the server, and the same edit through `updateSource()` does. Each creates a throwaway actor, reads back what the *server* holds, and deletes it. They prove the `fgt/client-traps` lint rule still guards real behaviour on the pinned Foundry build (#94, Ch. 08). Local only.

**Smoke test** (`tools/smoke-world.mjs:1-43`) is a local gate that proves the world actually comes up. It opens its own tab (to avoid yanking a world out from under someone reading it), launches the world, joins as a user, and fails if `game.ready` never becomes true or if an uncaught exception fires during the sequence (`tools/smoke-world.mjs:85-305`). The `--strict` flag also fails on `console.error` output from the system (`tools/smoke-world.mjs:64`, `tools/smoke-world.mjs:286-289`). It is *not* part of CI — GitHub's runners have no Foundry to point it at — but must be run locally before tagging.

### The oracle export

The Godot port rewrites the rules in GDScript and holds each function to this engine: a **case** is one call, its arguments, its dice and what it returned, and the Godot replay demands the same answer. `node tools/export-oracle.mjs --out <fixtures> --content-lock <content.lock>` runs a test file under vitest with `tools/oracle/vitest.oracle.config.mjs`, whose setup file wraps the functions a case is cut at and records every call (`tools/oracle/record-setup.mjs`); the expectation is what the function returned, never what an assertion says. Values JSON cannot hold are tagged by `tools/oracle/codec.mjs` (Set, Map, Infinity, NaN, Rank), and a function in a value is an error. The export refuses a `content.lock` exported from another commit, so the cases and the content always agree. It cuts the two golden files, every `computeDamage` call of `test/golden/damage.test.mjs` and the authoring descriptors the shipped Akhilleus Kosmos needs, and one target per pure module in `tools/oracle/targets.mjs` (its functions, the Godot name of each, the tests that call them, a per-function cap): `tools/oracle/record-lib.mjs` skips a repeated call and stops encoding a function past its cap. Domain sweeps add every Rank pair, every `(di, dj, R)` to R = 12, every table at every Rank and every tick literal at four Round lengths. The codec keeps an object's keys in insertion order, and cases are written compact; about 2,660 cases.

## Invariants & edge cases

1. **LevelDB is held open for the lifetime of the world.** Closing the browser tab does nothing; the Foundry server holds the file handles open. `shutdown` is the only route to release them, and it must wait 2s after the page navigates for the release to complete (`tools/fgt-world.mjs:202-204`).

2. **The world shutdowns requires GM authority.** `Game#shutDown` refuses anyone else, so every driver script joins as the Gamemaster user by default (`tools/fgt-world.mjs:256-261`). A player cannot shut the world down.

3. **`game.ready` lags the navigation.** Every caller of `join` needs a usable world, so it polls `game.ready` rather than returning as soon as `/game` loads (`tools/fgt-world.mjs:293-301`, `tools/fgt-reload.mjs:33-60`).

4. **A page stuck on `/join` with no form is a cold server.** If `/join` loads but the form is missing and `document.readyState === "complete"`, Foundry served the "There is currently no active game session" page, not a session it cannot join. The probe detects this and navigates to `/setup` to start the world (`tools/smoke-world.mjs:172-175`).

5. **A disabled user in the join form is already connected.** Foundry disables a user that is already connected elsewhere in the network. The smoke test names this clearly rather than reporting "the world is broken" (`tools/smoke-world.mjs:257-263`).

## Traps and anti-patterns

**Building packs while the world is running.** `npm run build:packs` fails with `EBUSY: resource busy` when the LevelDB is open. Every content change asks the author to close Foundry, wait, rebuild, relaunch, rejoin, which is tedious and easy to half-finish — a build that failed mid-session leaves the packs as they were, and the next test reports the *old* content as the new content. `fgt-world.mjs rebuild` automates the whole cycle: it shuts the world down (releasing the LevelDB), runs the build, launches the world again, and joins. Nothing else can do this, because a rebuild from the repl would need to fork a process and manage its output. **Shut the world down before `npm run build:packs` and use `fgt-world.mjs rebuild` to do it atomically** (`tools/fgt-world.mjs:377-387`).

**Using `fgt-reload.mjs` for pack changes.** `fgt-reload.mjs` reloads the page with cache bypass. Module sources are cached at page load and reload picks them up, but packs are in LevelDB and a page reload sees the same stale version unless the server lets them go. Only a world shutdown releases the files (`tools/fgt-reload.mjs:5-12`). **Use `fgt-world.mjs rebuild` for pack changes, `fgt-reload.mjs` only for code changes** (`tools/fgt-world.mjs:26`).

**Cross-linking code to documentation without checking the links.** The codebase cites chapters
heavily — 552 `docs/…` references across `module/`, `tools/` and `test/` — which is how a reader
gets from a function to the chapter explaining its shape. Nothing verified them, so when the
chapter set was renumbered every one went stale at once, and four had been dangling for far
longer, naming chapters that never existed in either set. Exactly four were caught, by a unit
test that happens to assert authoring descriptors resolve. **A reference that nothing checks is a
reference that will rot** — `tools/check-doc-refs.mjs` now fails the build on a dangling link or
one pointing into the archive.

## Open questions

- **Shutdown with other users connected.** `Game#shutDown` has a check for other users and opens a confirmation dialog. The script replaces the dialog with an automatic yes. Has this been tested on a multi-user server, where a shutdown might disconnect other players unexpectedly? (`tools/fgt-world.mjs:189-200`.)
- **Partly confirmed: the lock itself is real and observable.** With the world running, every pack
  directory holds a `LOCK` that cannot be opened read-write from another process -- verified live, and
  the reason a rebuild must wait. What the 2-second figure asserts is the *release latency* after
  navigating away, and that is a timing claim about Windows LevelDB which only a
  shutdown-and-immediately-rebuild cycle can measure. The safe half is settled; the number is not.
- **Still open, and it is a tuning question rather than a correctness one.** The 500 ms interval and
  60 s ceiling are read off the source. Whether 60 s is generous or tight depends on world size and
  machine, and the only way to know is to run the smoke test against the largest world available and
  watch where `game.ready` actually lands.

## The Atlas

`docs/files/` holds a doc and a Twin of File Clauses for each file, and `MAP.tsv`, every file and every link between them:
imports, templates, hooks, socket operations, flags, settings. `node tools/atlas.mjs` checks all of it and runs in
`npm run lint`. It fails when a file changed and its doc was not read again, when a File Clause no longer holds, and when
the map is not what the code shows. `node tools/atlas.mjs show <path>` prints one file's links both ways.

It is being written folder by folder; `docs/files/PENDING.txt` lists what has no doc yet. How to read and keep it:
`docs/files/README.md`. The five scripts under `tools/atlas.mjs` and `tools/lib/atlas/` are the same as in
`zarex97/grail-tactics`, but for `repo.mjs`.
`node tools/atlas.mjs update` is for that repo, which holds Foundry's files; here it refuses.
