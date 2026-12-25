# 44 — Testing Strategy

## What it is

The system tests at three layers. **Unit tests** exercise pure domain and rules functions in isolation, and — since `test/helpers/world.mjs` — the engine layer against a modelled world. **Golden tests** pin worked examples from documentation. **Smoke tests** load a real world in real Foundry and fail if it does not come up.

The boundary enforced in chapter 02 — that `domain/` and `rules/` import nothing but each other — creates a crucial property: these two layers are testable without Foundry at all. Tests invoke them directly with hand-crafted inputs and inspect outputs.

**The engine layer used to be the hole in that.** This chapter said for most of its life that *"the application layers are slow and tied to Foundry, so they get minimal automated testing"*, and the second half was treated as a consequence of the first. `module/engine/io.mjs` — 1429 lines, every unit-state write in the game — was executed by **none** of the suite: the fake the applier injects stands in for io itself, so the seam sits above the code that holds the bugs, and `test/unit/actor-fields.test.mjs` had to reach it by reading the file as *text*. `test/helpers/world.mjs` removes that constraint by modelling the world rather than by moving the seam. What has not changed is the prescription below: engine tests stay **sparse and wiring-focused**. The pyramid was never inverted by this — it stopped having a hole at the top.

## Where it lives

| File | Role |
|---|---|
| `vitest.config.mjs` | Test runner configuration; specifies Node environment and coverage targets |
| `package.json` (scripts) | `test`, `test:watch`, `test:unit`, `test:golden` invoke vitest; `check:smoke` invokes smoke-world.mjs |
| `test/unit/*.test.mjs` | 239 unit test files, testing individual rules and domain functions |
| `test/golden/*.test.mjs` | 2 golden test files (damage, Akhilleus Kosmos authoring), pinning documentation worked examples |
| `test/fixtures/` | Small fixture files used to seed test data |
| `tools/lib/foundry.mjs` | Loads Foundry's **real** `common/` data layer from `FOUNDRY_PATH` (default `../grail-tactics/upstream`, then `../foundryVTT_copy`) and registers this system's DataModels; fails the run when the copy is missing or is not the build `system.json` is verified on (ADR-0006) |
| `tools/lib/model-check.mjs` | The build's model check: every compiled document through the real DataModel, including the Items embedded in an Actor and the slots a bearer left unfilled (Ch. 40) |
| `test/unit/schema-validity.test.mjs` | Every field's default passes its own validation; a write lands only on the type that declares it |
| `test/unit/client-traps.test.mjs` | The `fgt/client-traps` lint rule, held to each client-side trap (Ch. 08) |
| `test/unit/field-ledger.test.mjs` | Every declared field has a reader and a writer, and nothing reads an undeclared `system` path |
| `test/helpers/subject.mjs` | Builds test subjects from authored content through the real compile, DataModel and projection |
| `test/unit/rule-survival.test.mjs` | No normalizer or executor drops a key authored inside a rule element |
| `test/unit/content-ticks.test.mjs` | Every authored `ticks`, `duration` and `defaultDuration` string parses. It read `ticks` alone, and EMIYA's Circuits' `duration: "thisRound"` threw in the Damage Step with the guard green (#208) |
| `test/unit/in-field-names.test.mjs` | Every `self:inField:` / `target:inField:` names the content id of an ability that opens a field. The Circuits named the slug, which no field has, and `validate:content` calls the shape well formed (#208) |
| `test/unit/survival.test.mjs` | Every Authored Key in the real corpus survives compile, DataModel and projection to a named route |
| `test/helpers/source.mjs` | `functionBody(src, header)`: a source scan reads one function, header to the next top-level function, line endings normalised; never a fixed window of characters, which a CRLF checkout cut short (2026-10-24) |
| `test/helpers/world.mjs` | A world faithful enough to run `engine/io.mjs` against — `withWorld({...}, fn)`, restoring globals in a `finally` |
| `test/helpers/client-namespace.mjs` | The base classes Foundry's *client* `foundry.applications.api` offers a module-scope `class extends`, so `engine/attack.mjs` (which reaches the HUD through the chat card) can be imported by a test; nothing is rendered (#124) |
| `tools/smoke-world.mjs` | Launches a real world via Chrome DevTools Protocol and fails if it does not reach `game.ready` |
| `tools/check-world.mjs` | Holds `test/helpers/world.mjs` against a live world, probe by probe (`npm run check:world`) |

## How it works

### The test pyramid

The system rests on unit tests at the base (239 test files covering domain and rules), golden tests in the middle (2 files pinning documentation), and smoke tests at the apex (real-world launch validation). This shape reflects a deliberate choice: the pure layers are testable and must be thoroughly tested; the application layers are slow, and their tests stay sparse and aimed at **wiring** — does this intent get created where it should, does this writer put the right thing in the document. That they were also *unreachable* was a separate problem, and is fixed.

### Unit tests on pure layers

`vitest.config.mjs:6` sets the environment to Node, because `domain/` and `rules/` have no Foundry globals. A test passes a plain object — a unit snapshot with only the fields a function reads — and asserts on the return value. Tests in `test/unit/` follow a naming convention: the test file mirrors the module being tested, so `module/rules/environment.mjs` is tested in `test/unit/environment.test.mjs`.

Fixtures are minimal and explicit. Board fixtures are constructed as plain objects with only the fields the function reads (`test/unit/environment.test.mjs:107`):

```javascript
const board = { zones: { baseA: { faction: "a", panels: [at(0, 0)] } }, units: [] };
```

Unit snapshots are similarly minimal:

```javascript
const resident = (over = {}) => ({
  id: "u", faction: "a", panel: at(0, 0),
  homeBase: { consecutiveRounds: 0, combatInBaseThisRound: false },
  effectInstances: [], ...over,
});
```

This sparseness makes tests fast and readable. A test that calls `endOfRoundHomeBase([resident()], board)` makes it obvious what the function reads and what it ignores (`test/unit/environment.test.mjs:114-130`).

**Engine layer testing** requires a mock because the real `io` would call `actor.update()`. `test/unit/applier.test.mjs:8-29` defines a `fakeIo` that records write calls in an array. Tests pass this fake to `applyIntents`, which routes all writes through it:

```javascript
const io = fakeIo();
await applyIntents([I.damage("a", 300), I.damage("a", 100)], { io, canWrite: ownsA });
const adjust = io.calls.filter(([n]) => n === "adjustHealth");
expect(adjust[0][2]).toBe(-400);
```

This allows the engine's orchestration logic — batching, ordering, authority routing — to be tested without Foundry. The applier's convergence hooks are guarded on `game` so tests can skip them (`module/engine/applier.mjs:120-122`). The fake is **derived from `worldIO()`'s real surface** rather than typed out; it had drifted to 17 of 35 methods, so any test emitting a `setStance` or `recordUse` intent died on `io.setStance is not a function`.

What that fake cannot tell you is what landed in the document, because it stands in for the thing that writes it. `test/helpers/world.mjs` is the other half: `withWorld({actors, tokens, combat, settings}, fn)` installs a modelled `game`/`canvas` over Foundry's **real** `foundry`/`CONST`/`CONFIG` (next section), backs every Actor, Item, ActiveEffect, Token and Combat with a real `Base*` document over this system's real DataModels, runs the prepare chain, and restores every global in a `finally`. It used to imitate the field classes, and the imitation let four Silent Drops through that Foundry does not: a write beneath a scalar field (`system.commandSpells.value`, 9105c33), undeclared keys inside an object written to a `SchemaField`, seeded keys nothing declares, and any path on an Item, Effect, Token or Combat. `test/unit/world-loud-prune.test.mjs` holds each of them.

**The loud prune.** Every write goes through Foundry's own `updateSource`, and each path written is then read back out of `_source`. Anything that did not land exactly as asked **throws**, naming the path, what was asked and what landed: a key pruned for want of a declaration, a `NumberField` that clamped or rounded, a value reset to its initial, an `ArrayField`/`SetField` write voided by one bad element. Seeds are held to the same check, so a test cannot build its world out of keys the schema would have dropped. Foundry does every one of these silently; throwing is less faithful and is the point. Its first run found a live one: `io.defeat` writes `overlayEffect` to the token, which v14's Token does not have, so the defeat skull had never appeared (#96, since fixed: the skull is an overlay ActiveEffect, the shape v14 draws, and the projection leaves a core status out of the Unit's F/GT effects). A drop found in production code and not yet fixed goes on the harness's `KNOWN_DROPS`, with its issue — the write is recorded and allowed to drop so other tests can run past it — and that list may only shrink.

**A model that is subtly wrong is worse than none**, because the tests written against it encode the wrongness. `npm run check:world` (`tools/check-world.mjs`) is the answer to that: it runs the same probe against the model and against a live world over CDP and reports where they disagree. Four probes are expected to *diverge*, all of them the loud prune: an undeclared write, a clamped `NumberField`, a `BooleanField` coerced from `1`, and a `SetField` of `DocumentIdField` given non-ids — Foundry is silent on each and the model throws. They are asserted by the check, so a deliberate difference cannot quietly become an accidental one, and a Foundry upgrade that stops being silent shows up as a mismatch. Local only, like `check:smoke`.

It earned itself on its second test. `countTowardsGrail` read `!combat.system?.grailMaterialized` on the line *after* the `await combat.update()` that set it, so the guard was `true && false` on every defeat and `Hooks.callAll("fgtGrailMaterialized")` had **never fired**. Nothing could have caught that without executing io.

Test coverage reports only domain and rules (`vitest.config.mjs:10`), because a line executed in unit tests might still receive nothing from the real world. A defect hidden by test isolation cannot be caught by measuring coverage — this is the trap documented below.

### Foundry's real data layer

Most of this project's worst defects were **Silent Drops** (`CONTEXT.md`): a key discarded with no error, so the Clause it carried simply did not happen and only a live board noticed. About a dozen were Foundry's own `SchemaField` pruning a key the schema did not declare, and no test could see them while every test ran against an imitation of the field classes.

`tools/lib/foundry.mjs` removes that. `loadFoundry()` imports `common/server.mjs` from a private copy of Foundry, `zarex97/grail-tactics` (its `upstream/`) or `zarex97/foundryVTT_copy` (its `app/`); either layout is read — `common/` is pure ESM and needs only a `logger` global — and after it `globalThis.foundry` is the real namespace. `installSystem()` then registers `module/data/**` exactly as `module/fgt.mjs` does at `init`, with the `game` and `CONFIG` a Document needs to construct, so `new foundry.documents.BaseActor({type: "servant"}, {strict: true})` builds a real document over the real `ServantData`. `test/unit/foundry-loader.test.mjs` proves it for every Actor and Item type: each constructs strictly, and each prunes a key its schema does not declare.

Three rules come with it, all from ADR-0006:

- **A missing copy fails the run; it never skips.** A guard that quietly does not run is a Silent Drop of its own. Clone the copy beside this repository or set `FOUNDRY_PATH`. CI checks out the layers it needs of `zarex97/grail-tactics` with the `FOUNDRY_SOURCE_TOKEN` secret, which must be able to read that repository.
- **The copy must be the verified build.** `locateFoundry` compares the copy's `major.build` (its `release` block) with `system.json`'s `compatibility.verified` before importing anything, since cleaning rules change between releases.
- **`common/` is real, and two corners of `client/`.** Most of the `client/` layer (DOM, PIXI) does not import in Node. Its dice (`client/dice/`) and its `Hooks` (`client/helpers/hooks.mjs`) do, once `@common/` resolves and the Roll grammar is compiled; `tools/lib/foundry-client-plugin.mjs` does both for vitest, and `tools/lib/foundry-client-hooks.mjs` as Node module hooks for a plain `node` run that builds the test world (`check:world`), both with the `peggy` this repository pins at the copy's version. The one client class `module/data` extends, `RegionBehaviorType`, is a bare `TypeDataModel` stand-in; the schemas built on it are still real. Client-side traps (the empty-diff skip before a write is sent, `_preCreate` edits that never reach the server) stay the job of lint and live probes.

Foundry v14 needs Node 24 (its own `engines`), so CI and `package.json` say so.

### The arena: chat, dice and questions

Twenty-five of the sixty-seven Surprises found on a live press lived inside a Combat Process or a Skill use, and no test could run one: a Process keeps its state in a chat message between rungs, rolls Foundry's dice, and stops to ask people things. `test/helpers/world.mjs` now models all three, by faking Foundry's surroundings rather than adding a seam inside the engine (the reason is in the file's header):

- **Chat.** `ChatMessage.create` builds a real `BaseChatMessage`; `setFlag`/`getFlag`/`unsetFlag` go through the loud prune like every other write, and `game.messages` is a collection. `renderTemplate` records the template and its data in `w.cards` instead of drawing.
- **Dice.** `Roll` is Foundry's own class. Each face comes from `w.dice`: set by the test (`w.dice.set("d100", 95)`, or `w.dice.every(1)` for a file whose premise is that every chance lands), otherwise from a seeded twister, so an unset die is the same on every run. Every roll is logged in `w.rolls`. A set die never rolled is a failure.
- **People.** The GM (`u1`, this client) and Player1 (`p1`). A question routed to Player1 crosses `game.socket` and is answered on "their" client; every window is logged in `w.asked` with who saw it, and answered from `w.answer({title, by, pick})`. A question the script did not expect, or one shown to the wrong person, fails the test when the world closes. `{title, by, hold: true}` is a player still reading: the dialog stays open (`w.held`) until something closes it, as a withdrawn ask does, and a window still open when the world closes fails the test (`withdrawn-prompt.test.mjs`, #345).

`test/helpers/process.mjs#playAttack` plays an attack as the table does: it declares it, then presses each card's buttons from the test's script (`react: {defenderId: ["nothing", "declined"]}`), every Process of a fan-out at once. `test/unit/arena-attack.test.mjs` is the smallest whole attack. `check:world` holds the new pieces to the live world too: a chat flag round-trip, a Roll's parse, and `updateActor` firing for a changed write and not for a no-op. A documented divergence passes only when the model failed for its documented reason. Two proofs replay bugs only a live press had found: `weak-point-asked-on-owner.test.mjs` (#199: the Heel question opened on the GM's screen; it fails with `offerWeakPoint` put back to `ChoiceDialog.pick`), and `kiritsugu-pre-shot-spell.test.mjs`, which the arena found on its first run — the question had no `kind`, so no client could draw it.

A test that stubs `globalThis.Roll` and then rolls inside a world is told so: the world rolls Foundry's dice, and a stub's "every chance lands on 1" would otherwise pass on the seed's luck.

### Document hooks in the test world

Five live-only Surprises lived in code a hook runs, and the test world's `Hooks.on` did nothing. Each world now installs a fresh copy of Foundry's own `Hooks` (`client/helpers/hooks.mjs`), fires the hooks Foundry's client backend fires on each write, and binds the engine's listener list (`module/engine/listeners.mjs`) — always on, the same list as the game:

- **When a hook fires.** Only for a write that landed and changed something: `changes` is the diff with the document's `_id`, the options are Foundry's defaults with the caller's own, and the parent is re-prepared first. A refused write and a no-op write fire nothing. Seeds fire nothing, as loading a world fires nothing.
- **Movement.** A token write that changes `x`, `y` or `elevation` is a movement: `preMoveToken` (a `false` keeps the token where it was), then `updateToken`, then `moveToken` with the path passed.
- **Waiting.** Foundry never awaits a listener. The world keeps each listener's promise and `w.settle()` waits until the world goes quiet — no tracked promise and no new write or hook for two turns of the event loop — which also outwaits work a listener starts and does not return. Every world settles before it closes.
- **Failures.** A listener that throws or rejects fails the test. Foundry would log it and carry on.
- **Opting out.** `skipListeners: ["movement"]` leaves an entry unbound, for a test about the hook itself. A test that skips one says why.

`test/unit/arena-hooks.test.mjs` holds the model to Foundry's order and arguments. `tenmokaikai-cooldown.test.mjs` replays #195: Tenmōkaikai switched off must start its 22-Turn cooldown, and it fails with `onModeEnded`'s `updateItem` listener removed. Turning the movement hooks on found a live Silent Drop on their first suite run: every move wrote `system.seenUnitIds` to each Master, whose schema does not keep it.

A whole Turn or Round boundary plays in the arena too: `w.combat.passTurn({to, newRound})` fires `combatRound` before the Round is written, then the write and `combatTurnChange`, as Foundry's `nextRound` does, and the system's scheduler runs the boundary from those hooks (`round-end-boundary.test.mjs`). A spec gives the Combat its factions (`factions: ["red", "blue"]`) and the scene its Regions (`regions: [{id, panels, behaviors}]`).

### The clock guard

`test/unit/clock-reads.test.mjs` counts the lines in `module/` that read the match's clock directly — its Round, `globalTurn`, `currentTick()`, `currentRound()` — outside `engine/board.mjs`, where `currentMoment()` is the one live reader. The count is pinned and may only go down: a new reader takes the Moment its caller names, and a change that removes reads lowers the pin to what the test reports. It also keeps "has this expired?" in one function, `domain/tick.mjs#expiryReached`. Ch. 04 has the reason.

### The one-door guard

`test/unit/landing-one-door.test.mjs` keeps every Effect on one path: only `engine/landing.mjs` calls `applyEffect`, the keys the door reads equal `ENTRY_KEYS`, and no content entry writes a key outside it. `entry-keys-342.test.mjs` authors a bogus key at each nesting an entry sits in and asserts the build's refusal names the path and the key; each case fails with the check removed. `landing-proofs.test.mjs` replays three fixes through the door (Kiritsugu's and Zabaniya's resistance exemption, Triton's Conch's ring chance, Zabaniya's Normal-Attack riders on an NP); each fails with its fix reverted. `landing-changes.test.mjs` plays the changes to play the door made, and `prevention-luck-check.test.mjs` the Prevention Luck Check on Player1's screen. `castSkill` (`test/helpers/process.mjs`) has its first users there.

### The dice guard

`test/unit/dice-through-roll.test.mjs` refuses `Math.random` in `module/` outside a short list of uses that are not dice, so every die reaches the card, the log and the scripted dice of the test world.

### The refusal-label guard

`test/unit/i18n.test.mjs` holds a string for every requirement kind and, since #323, for every reason the use gate
itself returns: it scans `rules/costs.mjs` and `rules/ability-use.mjs` for `reason: "…"` and asks `abilityState` for the
label each would show. Gilles's Gigantic Horror inside the Storm Border read "— forbidCreating" on Player1's bar.

### The survival test

`test/unit/survival.test.mjs` holds Hop 4 of Ch. 07's Route: that what the DataModel keeps, the rules can
see. It compiles the **real** corpus, builds each Unit through the real DataModel in the test world,
prepares it and projects it with the real `snapshotUnit`, and loads each Effect definition into the real
`EffectRegistry`. Every Authored Key must then have a **route** in the tables of `tools/lib/survival-routes.mjs` (a module, not the test, so `tools/export-survival.mjs` can write them for the Godot port's own survival test; a transform is named with `through`, so a port can implement the same one):

- **projected** (`at`) — the prepared value must be what the snapshot holds there, through a named
  transform (`range` splits into `range` and `maxTargets`; `agility` is the pool's `value`). A value that
  carries no Clause — `null`, `false`, `""`, empty — is not checked, since a default cannot be told from a
  drop.
- **read from the document** (`reader`) — the named file must still mention the key, so a reader that goes
  away takes the route with it.

An Ability crosses the projection **twice**, and each record has its own table: `ABILITY_ROUTES` holds
the board's `abilities` record, and `CONTRIBUTION_ROUTES` holds the record the rule collector is handed
(`snapshot.mjs#abilityRecordOf`). `contentId` was routed through the first only, and the second dropped
it -- so a flat bonus carried `sourceContentId: null` and no `supersedes` ever fired (#126).

A projected route's target must itself have a reader outside the file that produces it. Reaching the
snapshot or the registry is not the end of the Route: `periodic` reached the registry definition and was
read by nobody there, while the scheduler ticked from its own table, and a test that stopped at the
projection called that survival (#105, since fixed: `rules/periodic.mjs` reads it).
- **unread** — a key found with no reader at all, owned by an issue. The count may only shrink.
  (The rule-element test's own list, `KNOWN_RULE_DROPS`, reached zero with #102 and #103.)

A key with no route fails, naming the file and the last Hop it reached. Its first run found two: Raikou's
copies' Normal Attack `elementFraction` was dropped by the projection (fixed — it now travels beside
`element`), and Tenmōkaikai's `deactivation` window has no reader at all (#101). Reintroducing the
`requiresHistory` omission in `collectAbilities` turns it red, naming The Queen's Glass Game.

### Test subjects are built, not written

A fixture written in the shape a reader expects can only confirm that reader, and at least eight Silent
Drops hid behind one — an Aura's post-executor shape hand-written *with* the `check` the executor dropped
(4c2df37), `unremovable` injected into an effect instance the projection never filled (#80). **New tests
build their subjects with `test/helpers/subject.mjs`.** `withSubjects(specs, fn)` takes Units from the
real corpus by content id, or a small description in the same YAML shape as `packs/_source`, and runs
them through the real compile, the real DataModel (via `keptByModel`, then the test world's loud prune),
the real prepare chain, `snapshotUnit` and `snapshotBoard`, with the registry loaded from the real effect
definitions. A test may change what was **authored** (`with`), the **state** the world holds (`state`,
`effects` as real ActiveEffects) and **where** a Unit stands (`panel`); it may never edit the projection,
because the projection is what is under test. `subject(spec)` is the one-Unit form. `{ tokens: true }` stands
a token on the panel of every Unit that has one, so an engine function that reads `currentBoard()` finds the
board; `combat` and `worldSettings` seed the world's own Combat and `fgt` settings (`settings` is what the
board snapshot is built from). The world model carries `canvas.grid.getOffset` and `canvas.scene.grid.size`
for it, which is what let `test/unit/riding-attack-order.test.mjs` run `performRidingAttack` for real (#114).

`test/unit/home-base-cure.test.mjs` and the Affection of the Holy Grail aura block in
`test/unit/kiritsugu.test.mjs` were the first two moved, and each goes red on the defect it was written
for. Existing hand-built subjects move when their test is next touched, not in a sweep:
`test/unit/hand-built-subjects.test.mjs` counts unit literals assigning a projection-only key
(`effectInstances`, `auras`, `checkModifiers` and the rest), prints the count, and fails if it rises.

### The rule-element survival test

`test/unit/rule-survival.test.mjs` extends the survival idea one Route further, into the keys
**inside** rule elements. Every element in the real corpus — on Units, Abilities, Effects and bounded
fields' interiors — goes through the real `collectContributions` (ordering, predicate, normalization,
executor), and every phase through `effectSpecsOf`, wrapped in a Proxy that records every authored path
anything reads. A leaf nobody read, and that did not travel into the output inside an object carried
whole, fails. The context supplies one stack of everything, so a per-stock clause reads its whole
`perStack`. Class Skill templates are skipped because their embedded copies carry the real values.
Exemptions are per element type with a reason; drops found in shipped content are `KNOWN_RULE_DROPS`,
owned by #102 and #103, may only shrink, and fail as stale once fixed. An element type whose executor
cannot run without a world is printed and fails the count, rather than being skipped. Reintroducing
`r.effect ?? r` in `effectSpecsOf`, or dropping the Aura's `check`, turns it red naming the key.

### Known drops, and why each list only shrinks

Every Silent Drop guard landed on a corpus that already had drops in it. Fixing each on sight would have
meant rewriting Clauses without auditing them against their Character Sheets, so each guard landed with a
list of what it found, every entry owned by an issue:

| List | Guard | Issues |
|---|---|---|
| `KNOWN_DROPS` in `test/helpers/world.mjs` | the loud prune | empty (#96 fixed) |
| `KNOWN_BUILD_DROPS` in `tools/lib/known-drops.mjs` | the model check | empty (#97–#100 fixed) |
| `unread` routes in `test/unit/survival.test.mjs` | the survival test | #101 (#105 fixed) |
| `KNOWN_RULE_DROPS` in `test/unit/rule-survival.test.mjs` | the rule-element survival test | empty (#102, #103 fixed) |
| `KNOWN` in `test/unit/field-ledger.test.mjs` | the field ledger | empty (#98, #104 fixed) |

Each list has a ceiling that fails if it rises, and each entry fails as **stale** once the drop stops
happening, so a fix has to take its entry with it. A new entry is a filed issue and a reason the drop
cannot be fixed now — never a way to make a guard pass.

### Golden tests

Golden tests serve as acceptance fixtures: if a documented worked example stops producing its documented output, either the documentation or the code is wrong. `test/golden/damage.test.mjs:1-6` states:

*"The two worked examples in docs/13-damage-pipeline.md Ch. 22 and Ch. 22 are the acceptance fixtures: if these two numbers change, either the documentation or the implementation is wrong and the diff says which."*

Each golden test supplies a complete snapshot by hand, calls the function, and asserts the result. For example, when Penthesilea attacks Heracles with specific modifiers, the damage is 409 (`test/golden/damage.test.mjs:47-69`). If someone changes the damage formula and that number shifts to 408 or 410, the test fails. The developer must then update the documentation to match, or revert the code change.

Golden tests are few (2 files) because they are expensive to write — every field in the snapshot must be correct and every expected value must match the documentation. They are most valuable for complex, deterministic calculations like damage, where the pipeline is documented with worked examples.

### Smoke tests

Smoke tests load a real world in real Foundry using Chrome DevTools Protocol, open it in a live browser, join it as a user, and wait for `game.ready`. They do not assert anything; they only verify the world comes up (`tools/smoke-world.mjs:90-100`). The purpose is catching defects that vitest cannot reach: schema mismatches in `EffectData`, hooks that throw on `setupGame`, and initialization code that assumes documents exist.

The test is invoked like so: `npm run check:smoke -- --world=fgt2026 --user=Gamemaster`. It needs two things the CI runners cannot provide (`tools/smoke-world.mjs:23-27`):

1. Foundry running and serving the world (default `http://localhost:30200`, or the port in `FGT_PORT`).
2. Chrome started with a debugging port: `chrome.exe --remote-debugging-port=9222`.

Smoke tests run locally before release, alongside `npm run check:release`. An uncaught exception anywhere in the launch sequence fails the run and prints its stack. This is the entire contract: **did the world come up?**

The contrast with unit tests is stark. Lint passes. All 629 tests pass. The content validator passes. But if a schema change breaks the world, nothing in vitest would catch it—only a smoke test, because only a smoke test loads a world.

**The test world runs a type's derived pass** (#247). `world.mjs#prepare` ran `prepareBaseData` and never `system.prepareDerivedData`, which Foundry runs before the document's own (`client-document.mjs#prepareData`, step 7); a Master's Base Attack ignored its penalty in every test. It runs now. **The test world links every token**, so a read of a summon's world statblock instead of its token's actor passes in every test; a source guard holds the engine to `unitActor` until the world models an unlinked token.

## Invariants & edge cases

1. **Domain and rules layers are testable without Foundry.** They import nothing but each other, and they take no Foundry globals or documents. Tests hand them plain objects and assert on return values (`vitest.config.mjs:6-9`).

2. **A fakeIo allows engine functions to run without the world.** `applyIntents` stays exercisable by unit tests with an injected `io` and no Foundry globals, because the convergence hooks are guarded on `game` (`module/engine/applier.mjs:120-122`).

3. **Golden tests serve as acceptance fixtures.** If the worked example's output changes, the documentation or implementation must change. The test cannot pass if they disagree (`test/golden/damage.test.mjs:1-6`).

4. **Smoke tests are a local gate, not CI.** They require a running Foundry and cannot be automated in the GitHub runners (`tools/smoke-world.mjs:23-27`).

5. **Coverage reports only domain and rules.** Code executed in a unit test is not evidence of correctness; it may never be called from the real world (`vitest.config.mjs:10`).

## Traps and anti-patterns

**A test that reads source text reads it as checked out.** Git on Windows checks files out with CRLF, and `readdirSync` paths there use `\`. A scan that splits on `"\n"`, strips comments with `/\/\/.*$/`, or matches `"engine/board.mjs"` then sees `\r` at every line end and never matches a path, so it fails on the PC and passes on the VPS. Split on `/\r?\n/`, replace `\r\n` before a multi-line regex, and turn `\` into `/` before matching a path: `unit-view.test.mjs` and `raikou-195.test.mjs` do (`docs/surprises/2026-10-12-source-scan-test-fails-on-windows.md`).

**Unit test isolation hides missing wiring.** A function can be thoroughly unit-tested, with high coverage and every scenario passing in isolation, while nothing in the engine supplies the inputs the test injects by hand. The test proves the function is correct *given that input*, but never proves the input arrives from anywhere. This defect hides so completely that coverage tools show no gaps.

**The pattern of the trap:** A rules function reads a field (say, `x`). A unit test creates a fixture with that field set to a specific value, calls the function, and asserts the output. The test passes. But in the real engine, nothing ever writes `x` to the object. A linter cannot catch this, because `x` is a valid field. Coverage cannot catch it, because the test executed the line that reads `x`. Smoke tests might not catch it, if the match never triggers the condition that would need `x` to be non-default.

**Concrete example: GitHub issue #19.** `endOfRoundHomeBase` reads `u.homeBase.combatInBaseThisRound` to decide whether to apply Home Base effect E1 (100 Health + 1 Agility restore). The Home Base rule states: a unit in its base at round end regenerates, *unless it fought in the base this round* (`module/rules/environment.mjs:248-252`).

The unit test at `test/unit/environment.test.mjs:121-125` reads:

```javascript
it("excludes a unit that fought inside its own base this Round", () => {
  const u = resident({ homeBase: { consecutiveRounds: 0, combatInBaseThisRound: true } });
  expect(endOfRoundHomeBase([u], board).some((i) => i.kind === "heal")).toBe(false);
});
```

The test passes. The function correctly returns no heal when the flag is true.

But `combatInBaseThisRound` is never written anywhere in the engine layer. Not in any intent construction, not in any IO call, not in any scheduler sequence. The field exists only in the test's hand-crafted fixture. In a real match, `combatInBaseThisRound` is always false (the default), so E1 fires unconditionally, violating the rule. The test is green. Coverage is high. The defect is live.

**Verification:** `grep -rn 'combatInBaseThisRound' module/ test/` returns only reads in `module/rules/environment.mjs:246-249`, test setup in `test/unit/environment.test.mjs`, and nowhere in `module/engine/` with an assignment operator. The field is read and tested but never written.

**Why it is still live:** The problem is not laziness — it is architectural. The engine should track when a unit fights in its base (perhaps in the attack flow, or in the applier when damage is applied), and set the flag in an intent or IO call. But this tracking does not exist. Meanwhile, the test passes, and a developer might reasonably assume the rule is implemented.

**The mirror image: a field with writers and no readers.** The same blindness runs the other way, and it is harder to spot because everything about it looks like it works. `turnState.mayMoveAgain` was declared on the schema, projected by `turnStateAt`, recomputed by the movement hook after every move, cleared by the Riding Attack path and blanked at the turn boundary — three writers, all correct, all live. Nothing read it, ever. Riding's second segment was decided elsewhere the whole time (`module/rules/movement.mjs:63,94`). A reader with no writer silently does nothing; a writer with no reader silently costs a document write and reads as a feature. Neither the schema, the projection nor coverage can tell you which you have; only asking the question can. `turnState.servantsActed` was a third variant — a **read** of a field no schema declared and nothing wrote, so the Master sheet's multi-Servant-tax badge was permanently `0` and the one warning a Master gets about the Ch. 32 tax never appeared.

**The antidote:** Coverage tools measure lines executed, not contracts satisfied. If a rules function reads a field, integration tests or smoke tests that exercise the real world are the only gate that can catch the fact that nothing is supplying it. Unit tests that inject the value by hand prove correctness *given the input*, not that the input ever arrives. *Domain layer tests should be dense with edge cases. Engine layer tests should be sparse, but focused on wiring—does this intent get created where it should?*

**The field ledger** now asks that question for every field at once. `test/unit/field-ledger.test.mjs`
reads the field list from the real schemas and greps `module/`, `templates/` and `packs/_source` for a
reader and a writer of each: a declared field nobody reads, a declared field nothing writes or authors,
and a `system.X` read of a name no schema declares all fail, apart from known entries owned by an issue
(#104, #98) that may only shrink and fail when stale. Grep, not a graph, because the claim is an absence
(`docs/agents/code-search.md`); it errs toward passing on a field named like a common word, and prints
how many `system.` paths are built dynamically and cannot be resolved. Its first run found a Grail whose
destruction nothing records, a detection watcher listening to two actor fields that do not exist, and
six declared fields with neither reader nor writer.

## Open questions

- **Closed, in two stages, and the second stage is the interesting one.**
  [#19](https://github.com/zarex97/FGT_FVTT_v2/issues/19) stood on a complete symbol search: nothing
  anywhere wrote `combatInBaseThisRound`, so Ch. 29's E1 regeneration fired unconditionally while the
  test asserting the exclusion passed on a hand-built fixture. It has a writer now —
  `module/engine/attack.mjs:2404` marks every unit that fought inside its own base, round-stamped
  rather than tick-stamped because the check reads it at the END of the Round.

  That was not the end of it. The field was then **revived** out of stale records for as long as it had
  a writer, because `io.recordUse` re-stamped the Round while writing only `abilitiesUsed`, so a `true`
  from Round 3 read as current in Round 5 the moment the Unit used any ability at all. E1 went from
  never being withheld to being withheld from Units that had not fought. Both halves are fixed and both
  were measured live ([Ch. 18](18-items.md)). **The lesson is that "the field now has a writer" is not
  the same as "the rule now works"** — it is the point at which the field becomes capable of being
  wrong, and the first time anything downstream of it can be tested at all.

- **Why are only two golden tests documented?** The damage pipeline has worked examples in Ch. 22 and Ch. 22 that are validated by tests. Other chapters with worked examples are not similarly pinned. The scope of golden testing is underdefined.

- **Should unit tests inject `game`?** The convergence hooks guard on `game` to allow engine tests to run (`module/engine/applier.mjs:120-122`). But tests never create a mock `game` object; they rely on it being undefined. This works because the check is `if (game && callback)`, but it is fragile — a future change that removes the guard would silence no warning in tests.

### Scáthach's arena (#204)

`test/unit/scathach-gate-arena.test.mjs` plays Gate of Skye and Gáe Bolg in the test world: no Evade, no Lucky Evasion
or escape, Substitution passed through, the failed and the passed shove, Alpi's one charge, and Gáe Bolg's two
branches. `targeting-limits-read.test.mjs` names any `targeting.limits` key no module code reads.

### Karna's rulings and arena (#206)

`test/unit/karna-206-rulings.test.mjs` holds the eleven readings: the MAG share against Magic Resistance, the Fire
share's Total cut, the own-Turn Skills and the Seals, Mana Burst as a Normal Attack, the opening choice, Fated Rivals
against a stand-in Arjuna authored inline, and the gated Riding. `karna-206-arena.test.mjs` plays what only a
Process shows: a negated hit's riders, Brahmastra's branch per target, Vasavi's 50% Burn filed. An area test that
asserted only an empty `units` passed on an area that reached nobody; it asserts the rival's reason now
(*passes for the wrong reason*). Two rulings after the press (§46.4-MB, MC): the arena plays Brahmastra on Heracles
with Evade forbidden and Block open, and on Medea whose Trofa evades nothing; `riding-attack-order.test.mjs` refuses
Raikou's Mana Burst on a ride by name; the rulings file stamps all four Mana Bursts as Normal Attacks. Each was
mutation-checked. `DIRECT_CLOCK_READS` fell to 106 with the ride offer's removal.
