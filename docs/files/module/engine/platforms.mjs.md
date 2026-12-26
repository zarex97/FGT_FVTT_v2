---
file: module/engine/platforms.mjs
sha: f75b11f488b5dbda
runs: client
---
# module/engine/platforms.mjs

Platforms such as the Hanging Gardens: getting on, falling or jumping off, and coming apart.

## Does

An enemy rolls to board, an ally does not, unless the platform asks for something else. One knocked past the edge makes an Agility Check, and its Servant
may catch it. When a platform comes apart each rider makes a check, the failures are hurt, all land on free panels, then level and token go. It may be
kept alive for a price. Each outcome is a card.

## Holds

- `boardPlatform(spec)`, `escapePlatform({unitId, platformId})`, `knockOff(spec)`, `jumpOff(spec)` : `{ok, reason, ...}`.
- `activatePlatform({platformId, initialUnitIds})`, `deactivatePlatform({platformId})`, `destroyPlatform({platformId, saves, reason, landings})`, `runLifespans(tick, {ended})`, `PLATFORM_SORT`.

## Connects

- emit @hook fgtPlatformActivated, @hook fgtPlatformDestroyed : it is there, it is gone
- import module/domain/{health,stamped-record,tick}.mjs, module/rules/{movement,platforms,relations,relationships}.mjs : who may, where one lands, how long
- import module/engine/{applier,ask,board,intents,overpower-save,public-identity,scene-levels,war}.mjs : asks, writes, the level
- late-import module/apps/choice-dialog.mjs : a window on this client
- late-import module/engine/{field-report,fields,queued-ends}.mjs, module/rules/{checks,platforms}.mjs : the closing card, whose Turn it is, the checks
