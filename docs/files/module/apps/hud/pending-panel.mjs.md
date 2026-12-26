---
file: module/apps/hud/pending-panel.mjs
sha: fc9f6ff912aa42fb
runs: client
---
# module/apps/hud/pending-panel.mjs

The list of what the game waits for, with a clock on each line.

## Does

It is there only while something waits. A line brings one to its card and answers nothing itself. At most eight lines are drawn, then a number. Names are public ones.

## Holds

- `PendingPanel` : `attach()`, `sync()`, `rows()`, `MAX_ROWS`.

## Connects

- path templates/hud/pending-panel.hbs : the page
- hear @hook createChatMessage, @hook updateChatMessage, @hook deleteChatMessage : a card changed
- hear @hook fgtWaitsChanged, @hook fgtGMQuestion : whom the GM waits for, what the GM is asked
- import module/apps/hud/pending-present.mjs, module/rules/await-policy.mjs : which lines, the clock
- import module/engine/{await-timeout,board,combat-process,command-spells,player-wait,public-identity}.mjs : the prompt behind a card
