# 35 — Sheets, the ability editor and the predicate builder

## What it is

The actor sheet and ability editor are **AppV2 applications built for testability**. The actor sheet displays a unit's state across four tabs; the ability editor lets a GM author abilities through dropdowns instead of raw JSON. Both separate impure (document-fetching) code from pure presentation logic, so the arithmetic can be tested without a world running.

The actor sheet is **one class for all six actor types** (`module/apps/actor-sheet/sheet.mjs:8`), with a single header and four tabs whose content differs by type and snapshot state. The tabs are identical everywhere; only the Overview tab renders different blocks per type.

The ability editor is an **ItemSheetV2 registered as the default sheet for three Item types** (`module/apps/sheet-choice.mjs:37`). A GM sees the editor; a player is handed the read-only display sheet, by the editor's own `render`, before it draws anything: a window cannot close itself inside its first render, and one that tried stood on every player's board with a dead Close button (2026-12-25). The editor writes nothing to the Item until Save, so rule-element forms never put half-typed content in the document.

## Where it lives

| File | Role |
|---|---|
| `module/apps/actor-sheet/sheet.mjs` | The actor sheet class, AppV2 mixin, action handlers |
| `module/apps/actor-sheet/context.mjs` | Impure context builders: fetch documents, board, combat, snapshot |
| `module/apps/actor-sheet/present.mjs` | Pure presentation: resource bars, parameter tiles, modifier descriptions, effect grouping |
| `module/apps/ability-editor/editor.mjs` | ItemSheetV2 base class, editor actions, draft management |
| `module/apps/ability-editor/present.mjs` | View-model: rail rows, form rows, element/requirement/timing rows |
| `module/apps/ability-editor/predicate-builder.mjs` | Bidirectional: predicate ↔ builder rows, reference paths and facets |
| `module/apps/sheet-choice.mjs` | GM/player split: who gets which sheet; Item type validation |
| `module/apps/image-edit.mjs` | AppV2 image-picker wiring (FilePicker on `img[data-edit]`) |
| `module/apps/enrich.mjs` | HTML enrichment: @UUID links, prose rendering (async, outside templates) |

## How it works

### How the actor sheet looks (#364)

**Grail War Nocturne.** Nothing is rounded: a corner is square or cut, or the whole shape is a circle (`test/unit/corners-are-cut.test.mjs`). The sheet is one look, night, whatever its theme setting: `_initializeApplicationOptions` replaces core's `theme-*` class with `themed theme-dark`. The window is a plate with cut corners and a metal edge; core's own header, drag, controls and resize stay (`plate($position: null)` keeps core's absolute placement, `docs/surprises/2026-11-01-plate-position-broke-window.md`). Opening a tab lets its sections rise in (`FGTActorSheet#changeTab` sets `fgt-entering` for a moment); a render never replays it. Each effect row on the Effects tab leads with the effect's picture and polarity diamond (`art` in `effectsContext`).

**Size, vitals and the first open (#364).** The window opens at 900x720 and then grows by what its panes overflow, the portrait column and the open tab, up to the screen less 16px a side (`apps/actor-sheet/fit.mjs`, `FGTActorSheet#_onFirstRender`, measured once the faces have loaded); it never shrinks below the default and is never resized again by a render. A Parameter's letter takes the width it needs (`field-sizing: content`, at least 3rem), so `A++` and `EX` are never cropped. Health, Agility and Luck are edited on the bar itself: the current and maximum figures printed on the track are the `system.<key>.value` and `.max` inputs, with no box beside it; an undamageable Unit shows *undamageable* and a maximum to type. Handlebars compiles a template the first time it runs, not when `getTemplate` loads it, so the first sheet a client opened paid about 0.3s compiling six parts and their partials; `FGTActorSheet.warmTemplates` runs each once on an empty context in the first idle moment after `ready`.

**The Classic look (#364).** A world may draw the interface as it stood before Nocturne: the world setting *Interface look* (`uiStyle`, `module/settings.mjs`) picks *Grail War Nocturne* (the default) or *Classic*, and the page reloads. `apps/ui-style.mjs` is the one reader (`uiStyle`, `isClassicUI`). At `init`, `applyUiStyle` replaces Foundry's `@import "systems/fgt/styles/fgt.css" layer(system);` in the head with `fgt-classic.css`, in place and in the same layer; if the import is not found it says so in the console and stays Nocturne, templates too. `fgt-classic.css` is compiled from `styles/src/classic/`, a frozen copy of #367's partials (the action bar of #365, the cards of #366, this FGO sheet), sharing only `_editor.scss`; `_bridge.scss` hides what the shared templates draw for Nocturne alone (the portrait's circle, effect art, the role banner, the cut-in). The two templates Nocturne rebuilt have Classic copies in `templates/classic/` (`CLASSIC_TEMPLATES`, swapped by `uiTemplate` and `uiParts`). Under Classic the sheet keeps its own theme and a tab changes still. `test/unit/ui-style-364.test.mjs` fails when a live template gains a hook (a `data-*` or a partial) its Classic copy lacks, or `styles/src/` gains a top-level block Classic neither styles nor lists as Nocturne's alone.

The sheet takes its structure from FGO's Servant screen and its palette from `DESIGN.md`. It opens at 900×720. A Servant, a Master, a civilian or a summon gets the **portrait card** down the left: the face, framed in the faction's colour, with the class and the name on its foot. The tabs run across the top of the right as big buttons, an icon and a word each, the active one filled gold. A platform or a structure has no card and keeps the header across the top. Under 760px the card's column stacks on top (`@container` on the sheet).

- **The card's face and name** come through the identity reader (`portraitCard`, `module/apps/actor-sheet/present.mjs`; `publicNameOf` in `headerContext`). An opponent with Limited view of a concealed Servant reads *"Caster"* and sees the class image, never the name. A Unit with no face of its own, which carries Foundry's `mystery-man.svg`, shows its authored `defaultImage`, or else the system's icon for its class (`CLASS_ICONS`). The action bar's `portraitBlock` reads the same fallback. The window title and the authored prose still print the true name to a Limited viewer (`docs/surprises/2026-11-01-limited-sheet-leaks-true-name.md`, open).
- **Parameters** are rows, each with the key, a bar of six segments from E to EX filled to the Rank in force (`rankSegments`), and the letter, which stays an input.
- **Abilities** are FGO's skill rows. On the left sit the group's number (*"Skill 1"*, *"Class 2"*, *"NP 1"*, keyed by the group and never by the item's own `kind`) and the Cooldown as authored. `cooldown.max` is a ◈ expression such as `"4◈"`, not a number. Then comes the tile: the ability's own art, or its kind's glyph in place of Foundry's item bag (`abilityArt`, shared with the bar). It is gold while the ability can be used and dashed while it cannot. The name, its Rank and the controls follow.

### The actor sheet

`buildContext` takes an actor and snapshot and returns everything the four tabs render (`module/apps/actor-sheet/context.mjs:149`). One snapshot per render, threaded through every builder, because `unitSnapshot` walks the canvas and effect list — doing that four times would quadruple the work for one answer (`module/apps/actor-sheet/context.mjs:140-143`). **Except for the cards' gate (#158):** `abilitiesContext` takes the caster from the board (`unitFrom(boardNow, actor)`, falling back to the snapshot), the way it already takes the Master and the way the action bar does, because a bare `unitSnapshot` carries none of the annotations only `snapshotBoard`'s passes write — `platformContentId`, `inHomeBase`, `fields`, `ownedFields`, `terrain` — so `self:onPlatform:<id>`, `self:inHomeBase`, `self:fieldActive:<id>` and `self:terrain:<type>` were never emitted and a card answered a requirement that reads one wrongly in both directions (while Quetzalcoatl rides, her three Spells read *conditions not met* and Xiuhcoatl read usable). The rest of `buildContext` stays on the one snapshot; only the gate needs the board.

**Header** carries every value that gates an action: the three depleting resources (Health, Agility, Luck), public identity (class/alignment/region), portrait and badges (defeated, concealed, modes locked). The faction's colour matches the token on canvas (`module/apps/actor-sheet/context.mjs:221`).

**Overview tab** shows what this unit may do now: Base Attack and Normal Attack (written rank + projected rank, and its stated delivery, a band's beside the band, #281), MOV, Detect range, Sustainability, stance buttons if applicable. An ability card shows its `{R}`, `{M}` or `{S}` as a tag beside its Rank when its damage block states one. All figures are projections where the snapshot differs from authored values — a Master's granted steps, a Region's rank bonus, a mode's effect (`module/apps/actor-sheet/context.mjs:345`).

**Abilities tab** groups abilities by type (Class Skill, Skill, Noble Phantasm) and shows each as a card with name, rank, cooldown, cost, description and a button whose class (toggle/button/text) reflects whether it is a mode, an attack or passive (`module/apps/actor-sheet/context.mjs:569`).

**Effects tab** lists every effect on the unit, grouped by source, with remaining turns and the modifiers each applies (`module/apps/actor-sheet/context.mjs:682`). Modifiers show their mathematical reason: "−50% Range (Interference)".

**Details tab** carries identity, prose (description, abilities), alignment, Region, reference sheets and image fields. Only the GM sees authored values (trueName, descriptions); players see public identity only.

**The sheet offers what the action bar offers** (#180). The Overview tab's Actions panel showed a Normal Attack button to Pale Rider, previewed a Legal attack, and the press was refused: his Riding grants `noNormalAttack`, which `rules/actions.mjs` reads to drop the bar's slot. The context's `canNormalAttack` reads the same grant, and the template hides the button. Test: `test/unit/sheet-no-normal-attack.test.mjs`.

**A passive's card shows no use state and no cost** (#180). Kagome Kagome, a Rank A Noble Phantasm always in effect, read "The Master cannot pay the Health cost … ✗ cannot be paid" on Pale Rider's sheet: the card asked `canUseAbility` about a use that cannot happen. For `use.kind === "passive"` the context passes neither `state` nor `cost`, and the template draws the state line only when there is one. Test: `test/unit/passive-card-no-cost.test.mjs`.

### Separation of concerns

`context.mjs` is impure: it reaches for documents, the board, combat, settings, and builds a snapshot. `present.mjs` is pure: given parameters, it returns presentation data with no side effects (`module/apps/actor-sheet/sheet.mjs:11`). This split means the sheet's arithmetic can be unit-tested without Foundry running, and changes to the board or combat behaviour stay visible without reading the template.

### The ability editor

`AbilityEditor` is an ItemSheetV2 that holds a working copy (`#draft`) until Save, so every keystroke is not written to the Item (`module/apps/ability-editor/editor.mjs:112-113`). It was not originally registered as a sheet class, which is why Items → Create Item → Ability opened the display sheet and new items had to be owned by a Servant before they could be authored (`module/apps/sheet-choice.mjs:7-12`).

The editor presents a **vertical rail** of sections (name, rank, cooldown, phases, elements, requirements) and renders one section at a time in the main panel (`module/apps/ability-editor/present.mjs:96`). Each section has a **state** — empty, partial, done — so a GM can scan the rail to see what is left (`module/apps/ability-editor/present.mjs:74-85`). The rail is built from `fieldGroupsFor`, which knows the authoring schema per Item type (`module/apps/ability-editor/present.mjs:96`).

**An `applyEffects` phase lists its Effect Entries as rows.** Each entry is a fieldset with one field per key Landing reads, drawn from `rules/authoring/phases.mjs#ENTRY_FIELDS`, which is built from `rules/effect-flow.mjs#ENTRY_KEYS` (Ch. 15, Ch. 17): magnitudes and `times` as text (a number or an `@` expression), durations as ◈ expressions, flags as checkboxes, `ignoresResistanceFrom` as a comma list, lists and maps (`bands`, `chanceModifiers`, `predicate`, `perStack`) as JSON. *Add an effect* and ✕ add and remove an entry; a wrapped entry (`{effect: {id}, duration}`) is shown and saved in its own shape. A blank field or an unticked box writes no key. The form offered six keys, and it drew the `effects` list as one text box: the box printed "[object Object]" and, because the form submits every input on any change, saved that string over the phase's whole list on the next keystroke. `test/unit/landing-one-door.test.mjs` pins the form's keys to `ENTRY_KEYS`. A `raw` field shows its list or map as JSON and saves it back as data; it printed "[object Object]" and saved that.

**The working copy is a copy.** The draft was `deepClone(item.system)`, and `deepClone` hands a DataModel back as the same object: every keystroke changed the ability in play before Save, closing the window kept the change, and Save diffed the model against itself, so a key cleared in the form stayed on the document. The draft is now a plain copy of `item._source.system`; found and fixed live (Wave B).

### The predicate builder

A predicate is authored as a dropdown tree, not JSON. `builderRows` renders a predicate as a sequence of form rows, one per statement, showing subject/facet/value selects. `toPredicate` reverses the process: builder rows → predicate JSON (`module/apps/ability-editor/predicate-builder.mjs:89-99`). The round-trip is the property that matters — a save must not silently rewrite a correct predicate.

Statements the builder cannot model (a module operator, an option no facet admits) become `raw` rows carrying their JSON, so nothing is dropped (`module/apps/ability-editor/predicate-builder.mjs:15-16`).

## Invariants & edge cases

1. **One snapshot per render.** `unitSnapshot` is expensive; each tab took its own before the rebuild. Now the whole context shares one snapshot, passed through every builder.

2. **The Overview tab shows projections, not authored values.** A sheet showing the authored MOV while the engine reads the modified one is a sheet that lies (`module/apps/actor-sheet/context.mjs:345`).

3. **A pure layer, deliberately.** `present.mjs` is Layer 4 but has no `game`, no `canvas`, no `ui`. Everything here is a testable question: "what percentage is this bar", "how many turns left", "why is this disabled" (`module/apps/actor-sheet/present.mjs:1-10`).

4. **A choice window prints words, not link codes** (#206). Its callers hand an ability's raw `description` as an option's `detail`, and a compiled description carries `@UUID[…]{Skill Seal}`; `apps/choice-dialog.mjs#plainLinks` reads each link as its label. Not live links: the detail sits inside the option's button. And an option is as tall as its text: Foundry gives a button one line, so the rows overlapped and a click on Suspend Skill took Reduce Cooldown (`styles/fgt.css`, `.fgt-choice__toggle`).

5. **`enrichHTML` is async; templates are not.** Enrichment happens in `_prepareContext` before render, never in a helper. Inline rolls `[[/r]]` are disabled — the engine resolves every die (`module/apps/enrich.mjs:24`).

6. **The predicate builder is an inverse.** Every predicate it renders, it must give back unchanged via round-trip test (`module/apps/ability-editor/predicate-builder.mjs:7-11`).

## Traps and anti-patterns

**Mode toggling as a bare write.** Mode toggling was implemented as a simple update with no validation, so when Mannanán's *God's Holder: Possession* needed entry gates (Health < 30%) and costs (drain Fragarach Tokens), there was nowhere to put them — only Mad Enhancement, Presence Concealment and Riding had ever paid anything to activate, so every rule lived as an isolated check (`module/apps/actor-sheet/sheet.mjs:135`). **Mode activation that may have costs must go through `useSkill`, not a bare write** (`module/apps/actor-sheet/sheet.mjs:169-173`). Modes with no phases skip the cost path entirely; modes with gates declare them as ordinary ability requirements.

**Image editing not wired in AppV2.** AppV1's `FormApplication` auto-wired `img[data-edit]` clicks into a FilePicker. AppV2 does not, so the actor sheet's portrait and ability sheet's icon could not be changed — both templates carried the AppV1 markup and nothing carried the handler (`module/apps/image-edit.mjs:5-10`). **Every AppV2 sheet that displays an editable image must import and call `editImage` on the clicked element** (`module/apps/image-edit.mjs:25`).

**Registering a sheet class for a non-existent Item type.** Registering `AbilityEditor` for a type that `system.json` does not declare breaks `init` silently — settings registration stopped running and the world came up with `fgt.schemaVersion` missing (`module/apps/sheet-choice.mjs:23-30`). **Use `EDITOR_TYPES` as the ground truth for which types the editor can author** — it is a list, checked at registration time, maintained against Foundry's actual type list.

**Creating a new sheet without registering it.** The ability editor opened from exactly two places — the pencil on an ability card and `fgt.api.dialogs.AbilityEditor` in the console — until it was registered as an ItemSheetV2. A GM creating a new ability had to own it to a Servant first (`module/apps/sheet-choice.mjs:7-12`). **Every sheet class that users should reach from the Items directory must be registered with `DocumentSheetConfig.registerSheet`**, and must extend `DocumentSheetV2`, not bare `ApplicationV2`.

## Open questions

- **Four tabs or fewer?** The Overview, Abilities, Effects and Details tabs are specific to the unit view. Platform and Structure types have no stance and limited effects; summons and civilians have fewer classes. The four-tab design is not a burden, but asking whether the Details tab could be merged into Overview for non-GM viewers, and whether the Abilities and Effects tabs could be search/filter rather than static, is open.

- **Still open, and it is specifically a concurrency question.** The routing itself is not in doubt:
  the editor declares `form: { handler: AbilityEditor.#onChange, submitOnChange: true,
  closeOnSubmit: false }` (`module/apps/ability-editor/editor.mjs:84`), and the file is explicit that
  *"`submitOnChange` submits EVERY input on any change"* -- so each keystroke-level change routes the
  whole form through the handler rather than writing the document directly. What is unverified is what
  happens when **two clients edit the same ability at once**: each submits a whole form built from its
  own view, so a last-write-wins collision is plausible. Settling it needs two editors open on one
  document, which is a deliberate conflict rather than an observation.

- **Predicate builder and raw fallback.** Anything the builder cannot render becomes a `raw` row. This preserves the data, but a player opening an ability with a raw row sees an error-box instead of a rendered form. Rendering paths for operators/facets that are not in the builder would move more predicates out of raw, but widening the builder to every possible facet scope (`expressionRefs` vs. snapshot refs, `board` vs. `self`) is a cost worth measuring.
