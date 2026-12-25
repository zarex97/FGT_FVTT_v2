# 34 — Action bar, turn panel and pending decisions

## What it is

The **action bar** is one persistent panel showing the controlled unit's options: available actions (Move, Attack, etc.), clickable abilities (Skills and Noble Phantasms), toggleable modes, and field control buttons. It exists only when the player owns the selected token.

The **turn panel** is the action bar's right-hand segment, displaying the acting faction's budget state as pips, unmet compulsions (if any) that block End Turn, and the turn order with declared delays. Each slot of the order strip is named by its own faction, or by its combatant for the GM's slot (`turnOrderRows`); it once named every slot after the faction acting now (found live 2026-10-18; `test/unit/turn-order-strip.test.mjs`).

The **pending-decisions panel** is a separate floating list, showing every prompt awaiting this player's answer — Counters, Reactions, Luck Checks — ordered by soonest deadline first and linked to the chat cards that hold the buttons and their refusal reasons.

## Where it lives

| File | Role |
|---|---|
| `module/apps/hud/action-bar.mjs` | The persistent bar: renders controlled unit's actions and abilities. Singleton; debounced refresh on every hook in `BAR_REFRESH_HOOKS`, any Unit's token among them (#261). |
| `module/apps/hud/present.mjs` | Action bar's view-model: pure functions that build slot state and row layout without Foundry globals or documents. Testable in isolation. |
| `module/apps/hud/turn-panel.mjs` | Budget context builder and three handlers (End Turn, Delay, Pan To). Faction-scoped, while the bar is unit-scoped. |
| `module/apps/hud/pending-panel.mjs` | Scans chat log for pending prompts by message flag. Shows only rows the viewer owns or can answer via Command Spell. Scrolls to card on jump. |
| `module/apps/hud/pending-present.mjs` | Pending panel's view-model: decides what is shown, in what order (soonest deadline first), and ownership rules. Pure. |
| `module/apps/prompt.mjs` | Renders a prompt spec to a DialogV2. Keyed renderers for `luckCheck` and `choose`; callers hand a spec, receive the answer. |

## How it works

### The action bar

The bar's singleton opens when a controlled token is selected and the player owns it (`module/apps/hud/action-bar.mjs:72-96`). It debounces refresh across every hook in `BAR_REFRESH_HOOKS`: the selection, any Unit's actor and token (a move, an arrival, a departure), items, active effects, the Combat, the budget and the fields, so that a cascade of changes (selecting a unit can raise `controlToken`, `updateActor`, and `fgtBudgetChanged` at once) renders once, not three times. The tokens are there because a verdict reads other Units: a Master's place decides ZON, and the bar used to keep *"Outside the Master's ZON"* after the Master walked back into range until the token was reselected (#261, `test/unit/action-bar-refresh-261.test.mjs`).

Its context packs a single snapshot per render, threaded through every builder, so all state decisions see consistent data (`module/apps/hud/action-bar.mjs:129-131`). Portrait concealment checks the unit's identity state; the name shown respects Presence Concealment. Budget, affordances, cooldowns, and field deactivation eligibility are computed inline against the snapshot.

**Where it sits (#364).** The open sidebar is wider than the fifth of a window under 1560px beside the bar, so the bar gives way to it there (`_apps.scss`, `#ui-bottom`); at 1280px it had lain over End Turn. The bar mounts in Foundry's `#ui-bottom`, just above the hotbar (`ActionBar#_insertElement`), and fills the middle column. Core appends a frameless application to `<body>`, so the bar was once laid over the page with `position: fixed` at 1500px wide: it covered the players list, the hotbar and the chat input, and the turn panel's End Turn sat below the fold. Inside `#ui-bottom`, core's layout keeps it clear of the players list and the hotbar. Not of the chat box: that column grows toward the middle when the sidebar opens, and on a window under 1860px it always reaches the bar, over End Turn. So while the bar is up, the chat box sits above it there (`_apps.scss`, `body:has(.fgt-actionbar)`). It is drawn in the system's one look, night, as a plate (`DESIGN.md`, "Grail War Nocturne"), and forces core's dark variables with `themed theme-dark`. The bar takes the foot of the board, and so does the Home Base of the side that starts there: that player pressed a Unit and saw it vanish under its own bar. So when the bar opens over the Unit it is about, the board slides up until the Unit and one panel below it are clear, once per selection and never under a held button (`ActionBar##showUnit`, `present.mjs#slideClearOf`). Its three columns are who, what they can do, and the Turn. The rows and the turn panel scroll on their own, and End Turn stays pinned to the turn panel's foot.

Under the Classic look (`uiStyle`, Ch. 35) the bar is #365's: `_configureRenderParts` draws `templates/classic/hud/action-bar.hbs` (the plain resource readouts, no medal, gauges or effect strip), and `_initializeApplicationOptions` drops `themed theme-dark`, so it follows the interface's theme.

**Who (#364).** The medal is the face (an owner whose Unit has Foundry's silhouette sees its authored class crest, `portraitBlock`), ringed in the faction's colour (`faction(...).color`) over a turning summoning circle (`apps/ornament.mjs`). Under the name, the effect strip shows what is on the Unit now (`barEffects`, the sheet's own `groupEffects`): each effect's picture with its polarity diamond and the time it has left. An effect with no clock reads ∞; one whose clock runs out this Turn reads *"ends this Turn"* (#372, live: a Mermaid Token on its last Turn read ∞). Health, Agility, Luck and each pool are gauges; when one falls, the fill drops at once and a ghost of the loss drains after it (`ActionBar#animateGauges`, which remembers each Unit's last readings).

**Slots.** A ready slot's glyph is lit gold. A cooling slot carries `cooldown.pct` (`cooldownPct`: the turns still to run over the authored Cooldown, which is a ◈ expression such as `"4◈"`, not a number), and a conic shade closes over it. A Noble Phantasm's slot is larger and crimson and breathes when ready. A press is the bar's only motion of the player's own; a re-render draws fresh elements in their final state.

When armed for a Counter (Ch. 21), actions are recategorized: Normal Attack lights up and glows as available; every other action dims with a message. Abilities that are not Attacks dim; Riding Attack dims because it is a MOVE as well, and Counter is not a move opportunity (`module/apps/hud/action-bar.mjs:136-155`). The bar's refresh logic protects against losing the Counter prompt if the player clicks empty canvas — an armed bar stays armed until disarmed explicitly (`module/apps/hud/action-bar.mjs:88-90`).

### What each targeted action does

The registry marks three actions `targeted`. **Attack** opens the targeting session (Ch. 20). **Move** asks for no destination: dragging the token is the Move, `onPreMove` judges every step of it, and the button answers `dragToMove` ("Drag the token to Move it.") until a reachable-panel overlay exists. It used to raise `fgtEnterMovement`, a hook with a `callAll` and no listener anywhere, so the button did nothing and said nothing (#113). **Riding Attack** asks where the ride ends: `rideFrom` (`module/apps/hud/action-bar.mjs`) lists `ridingDestinations`, opens the canvas's destination picker (`pickDestination`, Ch. 36 mode F), and hands the panel to `performAction("ridingAttack", { destination })`, showing a refusal with `refusalText` as every other action does. Cancelling the picker spends nothing. `pickDestination` takes an optional `hint` for the line under its label; the Storm Border's surfacing passes its own (#191). An ability that IS a Riding Attack (`classifyAbility(...).ridesAsAttack`, Troias Tragōidia) goes through the same `rideFrom` from `FGTActorSheet.declareAttack`, with its `abilityId`, so its 13-panel reach and its `@ride` facts reach the resolution.

**Carry Master** is an immediate action, not a targeted one: it flips the Servant's `carriesMaster` (default on), which is the *"can"* in Passenger Seat's *"the Servant's Master can Move together with its Servant"*. The switch is read by the one carry, `passenger-seat.mjs#carryMasterAlong`, for a drag and for a Riding Attack alike (Ch. 5, #115): off, the Master stays where he stood and nothing is logged.

**No Unit selected, no bar, but never no Turn.** The turn panel is a third of the bar, so a player who had just joined saw nothing that said whose Turn it was. `hud/turn-line.mjs` draws one line where the bar would stand (*"It is your Turn. Turn 1 of 3 — Round 2"*), gold when it is theirs, and a notice says so once when the Turn comes to them. **An action the budget bills greys on the other side's Turn**, with *"It is the Turn of Red Faction."*, as Skills did: Move and Attack stayed lit and the press was refused. A Charm moves the Turn a Unit acts on, as the movement gate reads it. **An action whose context says `on` wears the mode's ring** (`fgt-slot--on`, `apps/hud/present.mjs#rowsFor`): Carry Master while it is on, and **Resurface** while a plan waits. Resurface (`rules/actions.mjs`) is offered to the owner of an open pocket dimension on anybody's Turn and bills nothing; it picks a centre and an orientation and sends them to the GM as `scheduleResurface` (Ch. 27). **An Attack ability greys with the Attack slot (#191):** an ability that is an Attack asks the same `afford("attack")` the actions row asks and is disabled with its sentence. Triton's Conch stayed lit after a Riding Attack, opened its targeting, offered *Attack*, and the declaration threw. **A defeated Unit is offered nothing.** `rules/actions.mjs` asks whether a Unit acts at all, and a defeated one does not: its body stays on the board a Tick before it is cleared, and the bar offered it Attack, Move and Facing, while `canUseAbility` refuses its every use (`defeated`, Ch. 17). Selecting a body shows no bar. **A greyed slot does not run (#192).** The template greys a slot with `fgt-slot--disabled` and leaves the `disabled` attribute off, so its tooltip still shows on hover; `onUseSlot` now refuses such a slot first, warning with that tooltip. Before, a click on any greyed slot ran anyway: a spent budget opened targeting, offered *Attack*, and was refused by the engine after the player had committed.

**An active mode's slot asks the mode's own rules** (#195 reading 14). A toggle that is on is switched off from its slot, so the slot asks `canToggleMode(..., {active: false})` (`endVerdict`) and shows its refusal as `FGT.Mode.<reason>`. It asked the use gate and greyed Tenmōkaikai *"The Master cannot pay the Health cost"* while it ran. A queued End reads *"… ends at the end of this Turn. Press to cancel."* A Riding Attack offers no Skill to ride along: no Mana Burst rides (ruled 2026-10-14, #206). An armed Counter still offers Attack Skills as Attacks.

**The Fields row also ends a platform** (#141). A platform is a Unit and never a field, so the row's loop over `board.fields` could not see the two that author `deactivation: { byOwner: true }` — the Quetzalcoatlus and the Golden Hind. The row now adds an `end:<platformId>` slot for each platform the controlled unit owns (`rules/platforms.mjs#deactivatablePlatforms`), greyed with the moment it opens while a lockout runs (*"cannot be ended yet — it opens in 2◈"*) and not hidden. Clicking it asks the GM through the typed `deactivatePlatform` operation, because ending a platform deletes its Level, Token and Actor, which a player may not; the GM re-checks the lockout (Ch. 27 *Deactivating a platform*).

### The view-model seam

`present.mjs` exists because the bar must render exactly what the rules decide, with no asymmetry between the bar and the sheet. Three pure functions build state without Foundry:

- **`portraitBlock`** returns which image and name the viewer is entitled to, applying Presence Concealment (`module/apps/hud/present.mjs:31-38`).
- **`slotFor`** builds one ability or action slot's state: cost, cooldown, ring (on/built), disabled flag, and reason why if it is disabled (`module/apps/hud/present.mjs:52-90`). A slot carries its refusal reason so the tooltip never lies; a prevented use names what prevents it (*"Prevented by Silence"*, #243).
- **`rowsFor`** groups abilities into rows (pinned, skills, noble phantasms, modes), omits empty rows, and lists action buttons (`module/apps/hud/present.mjs:107-128`). Pins are shortcuts that duplicate an ability into the pinned row; they never hide it. An ability with no art of its own (every authored ability carries Foundry's `icons/svg/item-bag.svg`) shows its kind's glyph instead (`abilityArt`, `GROUP_GLYPH`: a bolt for a Skill, a star for a Noble Phantasm, a switch for a Mode), so a row says which is which (#364).

Because these are pure, every slot state is testable with literals (`test/unit/action-bar-present.test.mjs`). The bar rendering becomes a dumb template spraying the result.

### The turn panel

`turnContext()` supplies faction-scoped state: the acting faction's name, round, tick, the budget rows from `engine/budget.mjs`, units in the faction with their move/attack flags, and the End Turn gate (`module/apps/hud/turn-panel.mjs:38-83`).

The End Turn button is gated on `budget.endTurnVerdict`, which checks unmet compulsions: Berserk, Decoy, and Hatred require action under specific conditions. A button disabled by unmet compulsion is disabled by gate, not by CSS, so it cannot be clicked — and the bar shows the compulsions immediately, even mid-turn, so a player can plan (`module/apps/hud/turn-panel.mjs:71`). See Chapter 19 for compulsion rules.

Three actions live here: `endTurn` (a word to the GM's client, [Ch. 25](25-turn-order-and-scheduler.md)), `onDelay` (proxies delay declaration), and `onPanTo` (camera). The panel is now the bar's right segment, not a separate window, but handles remain functions because the bar owns the rendering (`module/apps/hud/turn-panel.mjs:91-95`).

### Pending decisions

`PendingPanel` is a singleton that opens only when something waits on this viewer. It scans the chat log for messages flagged `{"fgt", "attack"}` and reads their `{"fgt", "process"}` state. For each one, it deserializes the combat state and extracts the pending prompt (`module/apps/hud/pending-panel.mjs:95-107`).

A rung held for a Command Spell (`engine/attack.mjs#awaitInterrupt`) has no prompt of its own. It is a row too, with the hold's clock (the card's `rungHeld` flag), for each viewer whose Master is offered a command there and has not passed (`engine/command-spells.mjs#mastersAsked`).

A row appears when: the viewer owns the unit being asked (most Reactions, Counters), the viewer is the GM (who answers for absent players per Ch. 23), or the viewer has Command Spells to spend into the rung — Ch. 33 lets a Master interrupt somebody else's prompt (`module/apps/hud/pending-present.mjs:42-69`).

Two kinds of row come from no card: a question on the GM's own screen, for the GM, and *"Waiting for Ana (offline)"* for
everybody, while a question that is on no card waits for an absent player ([Ch. 23](23-reactions.md)). They jump nowhere.
The panel is titled *Awaiting you* only when a row is the viewer's to answer, else *Waiting*: a GM's list is the whole
table's, and is theirs only for a Unit no player answers for (`player-wait.mjs#playerAnswersFor`). A teammate's
question waits for its own player. A jump opens the chat tab first.

Rows are sorted by soonest deadline first, so a player with three prompts and one expiring in 4 seconds finds it immediately. Each row links to the chat card; clicking it jumps and flashes the card. The buttons and their refusal reasons live on the card, not here — a second set of buttons would be a second place to keep in step, and the first thing to fall out of step is the reason a button is disabled (`module/apps/hud/pending-panel.mjs:218-229`).

The panel shows 8 rows, and everything beyond is a count `+N more` — a GM in a long match can have 100+ pending prompts, which would cover the canvas. The list is a call to ACTION, so it shows what is urgent and hides noise while scrolling stays available (`module/apps/hud/pending-panel.mjs:188`).

**A slot live on its Cooldown (#230).** A verdict carrying `overCooldown` (a `cooldownOverride` the gate accepted: Mana
Burst inside the ZON) keeps the slot lit with its clock shown, and the tooltip names the price: *"On its Cooldown (1◈):
usable, its Master pays 20 Health"*. A Switch ON of a free NP mode asks the same gate, so Invisible Air carries
`ignoresNPGate` (it is on from the summon).

## Invariants & edge cases

1. **One snapshot per render.** The bar threads a single `unitSnapshot(actor, token.document)` through every builder so all decisions see consistent data, even if Combat changes mid-preparation (`module/apps/hud/action-bar.mjs:129-131`).

2. **Master cost defaults dangerously.** `canUseAbility` defaults `master` to `null`, which reads as a Master with 0 Health and refuses every Master-cost ability. The bar must resolve it from the board, not trust the default (`module/apps/hud/action-bar.mjs:173-175`).

3. **A Counter arms for a player, not a rung.** The bar is armed FOR the player so they need not wait to select the token — the bar opens, the abilities that could answer glow. Once armed, closing the bar on a canvas click would lose the prompt they are being asked to answer (`module/apps/hud/action-bar.mjs:88-90`). A GM's bar arms only for a Unit no player answers for: arming it for every Counter selected each asked Unit in the GM Window (`module/apps/chat/cards.mjs#armCounterRung`).

4. **The pending panel shows only what this viewer can answer.** Ownership, GM status, and Command Spell access are the three gates. A row visible means this viewer has business with it — either they own it or they can spend into it (`module/apps/hud/pending-present.mjs:42-69`).

5. **The bar and every offer ask one use gate** (#244). The bar asks `canUseAbility`, and a negating effect is now the gate's own refusal (*"Negated by Poison"*): `useSkill` alone asked it, so the bar lit what the press refused. The engine's offers (a window, a reaction rung, a prompt) ask the same gate through `engine/press-gate.mjs#offerable`, with the context their press passes (Ch. 23).

6. **Prompts have no second set of buttons here.** The cards hold the buttons and their refusal reasons; a second UI would be a second place to keep in sync. A jump opens the card where the real buttons live (`module/apps/hud/pending-panel.mjs:207-213`).

## Traps and anti-patterns

**The action bar measured every Noble Phantasm against Round 1.** `canUseAbility` defaults the round number to 1, and `module/apps/hud/action-bar.mjs` was the one caller in the codebase that never passed it. Every other site — `actor-sheet/context.mjs`, three in `engine/attack.mjs`, `skill-use.mjs` — passes `combat.round` explicitly. The bar computed Chapter 7's Noble Phantasm gate against Round 1 for the entire match. A Servant's Noble Phantasm read "Ready from Round 6 (5 away)" while the combat WAS in Round 6 — the right gate, a distance that could never decrease, a button greyed permanently — while the sheet showed the same ability as available. Two surfaces, same ability, opposite answers. **Round should travel as ambient context alongside turn and clock state**, not as an argument at each call site. `round` now rides `gateContext()` in `module/engine/board.mjs:294` so the omission cannot recur. The explicit `round:` at the other callers is the same value and stays harmless (`module/engine/board.mjs:281-295`).

**The action bar held the wrong unit after a Counter.** `armForCounter` rebinds `bar.token` to whoever is being offered the Counter so targeting is offered immediately. `disarmCounter` cleared the rung without giving the token back — the bar went on showing that unit's whole kit regardless of what the player selected. Found with Kiritsugu selected and the defending Caster's abilities on his bar. **Disarming must restore the bar to the current SELECTION**, not leave it bound to whoever was asked. The fix runs in `disarmCounter` at `module/apps/hud/action-bar.mjs:423-438`.

**Compute a value for a sheet and render none of it.** `masterContext` built `multiServantTax` on every render of every Master's sheet and no template read it — `grep -rn multiServantTax templates/` returned nothing. The comment beside it described restoring *"the one warning a Master gets about the Ch. 32 tax"*, and that warning is `taxWarning`, a boolean that was already there. So the fix it recorded had not landed: the value loaded, computed, and reached nobody. It was misnamed as well — it holds `actedWeight`, a weighted count of Units, while `multiServantTax` is a Health amount everywhere else in the system. It is now `servantsActedWeight`, rendered beside the warning, and the threshold reads `MULTI_SERVANT_COST` rather than a second `25`. **A sheet value with no template reference is the same defect as an unread rule element, and `grep` over `templates/` is the check** (`module/apps/actor-sheet/context.mjs`, `templates/actor/overview.hbs`).

**The action bar refused every Noble Phantasm its Master pays for.** `gateContext()` has no unit, so it cannot carry a Master, and `canUseAbility` defaults it to `null` — which reads as a Master with 0 Health and refuses every Master-Health cost. The bar was the one caller that did not resolve the Master from the board. Drake's two Noble Phantasms were greyed "The Master cannot pay the Health cost" while her Master sat at 250 of 250 and the sheet offered them happily. It stayed hidden because Free Servants pay nothing, and most test boards carry them. **The Master must be resolved from the board, using the same path the sheet uses.** Fixed in `module/apps/hud/action-bar.mjs:173-175`, matching `actor-sheet/context.mjs`.

**A gate that reads a field its board never carries refuses nobody.** The Nameless Forest escape is
offered by an entry in the registry, and its eligibility rule asked `board.activeFactionId` — the
**scheduler context's** name for "whose Turn is it". `snapshotBoard` produces `actingFactionId` and
has never produced the other, so the read was `undefined`, the `&&` short-circuited, and the
"during its own Turn" gate passed for every Unit on every Turn. It went unseen because the unit
tests built their board by hand and supplied the scheduler's spelling, so the code and its tests
agreed with each other and not with the projection. Fixed in
[#28](https://github.com/zarex97/FGT_FVTT_v2/issues/28) by giving the board the field and reading
the Unit's own `actingFactionId ?? factionId`, which is Charm-aware the way `engine/budget.mjs`
already is. **A predicate that silently passes is indistinguishable from a rule nobody wrote —
check the field you are reading is one the projection actually emits.**

**A turn-state flag the schema does not declare is written into a void.** The same escape spends its
once-per-Turn attempt with `markTurn(unitId, {namelessForestAttempts: 1})`. The field was on no
schema, so Foundry dropped the write without error and the counter read `0` immediately after a
successful escape — measured live. The limit did not exist and a caught Unit could roll until it got
out. `turnStateAt` carries its own two comments warning about precisely this, because it copies a
FIXED key list. **A new turn-state field is three edits, not one: the schema, the projection, and
the reader — and the live world is the only place the first of them can be verified.**

## Open questions

- **Open: a slot's verdict goes stale when another Unit moves (#198, §46.4-KP).** The bar renders on control. Her
  Master walking back into her ZON left the Noble Phantasm slot refusing "Outside the Master's ZON" until she was
  reselected.


- **Confirmed live.** `pendingRowsFor` sorts on
  `(a.countdown?.ms ?? Infinity) - (b.countdown?.ms ?? Infinity)`
  (`module/apps/hud/pending-present.mjs:68`), and `Array.prototype.sort` has been stable by
  specification since ES2019. Exercised with five rows where four shared a deadline: the ordering came
  back `d a b c e` -- the soonest clock first, then the tied rows in exactly the order they were read
  off the messages. A separate run with unclocked rows returned `y x z`: the clocked row first, the
  two without a clock last and in their original order, which is what `?? Infinity` is for.

- **Resolved: it cannot re-enter, and the close is deliberate.** `disarmCounter` is documented as
  *idempotent*: it returns immediately when no rung is armed, clears `bar.counter`, then rebinds the
  bar to whatever the player currently has **selected** -- and only if they own it
  (`module/apps/hud/action-bar.mjs:424-437`). With nothing owned selected the bar closes rather than
  lingering on the defender. The rebinding is the whole point, and the comment records the bug that
  forced it: clearing the rung alone left `bar.token` pointing at the unit that had been offered the
  Counter, so *"the bar went on showing that Unit's abilities no matter who the player selected"* --
  found with one Servant selected and a defending Caster's entire kit on his bar.

### Dialog abilities and a changed ability list (#204)

An `opensDialog` ability on the bar opens its dialog through `FGTActorSheet.openAbilityDialog`, the sheet's door;
`useSkill` refuses one. The bar refreshes on `createItem` and `deleteItem`, so a re-picked copy shows at once.

### The first Round greys every Attack (#204 LJ)

`engine/budget.mjs#affordable` asks `attackForbiddenThisRound` before anything else, so in the first Round every
Attack slot, Spells and Noble Phantasms included, greys with *"no attacks are permitted during the first Round"*. The
Mark stays open. The Round is the War's `noAttackRound`, as the preflight reads it, never the world setting (#256,
§46.4-RT). The End Turn warnings read the whole board, so the other side's owed choice blocks this side's Turn; a Unit
the viewer does not own is named as every card names it, without its Skill (`end-turn.mjs#unmetFor`, §46.4-RU). A refused declaration's toast drops the engine's `FGT | ` prefix (`FGTActorSheet.declareAttack`).

### Every refusal has words (#206 LS)

A slot's reason is a key, worded through `FGT.Ability.Refused.*`, and a key with no entry prints raw: Uncrowned Arms
Mastership read *"oncePerRound"* after its switch. It reads *"Already used this Round"*, and a sealed mode
*"{name} is negated and cannot be switched"* (Ch. 24).
