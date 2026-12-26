---
file: module/net/socket.mjs
sha: ae86acf2f4eb51be
runs: browser, every client
---
# module/net/socket.mjs

`FGTSocket`: asks the GM to do something, asks one user a question, and tells everybody an event, over Foundry's socket.

## Does

- **`request(op, payload)`** goes to the GM who looks at this client's War, found by the router `fgt.mjs` hands in. No GM, or
  none for this War, is an error with a code. When that GM is this client it runs at once, since nobody hears their own
  message. Otherwise it waits: a minute and four of the War's longest windows. A timeout says that the work may have been
  done all the same.
- **The GM's side** refuses a request for a War it no longer looks at, then asks the operation's `authorize`, tells the hook
  `fgtOperation`, runs it, and sends back the result or the error's code and line.
- **`ask(userId, spec)`** shows a window to one user and waits, two minutes unless told otherwise. When it gives up, the window
  is closed there too. `whilePresent` ends it with `USER_LEFT` when they disconnect.
- **`broadcast(event, payload)`** becomes the hook `fgt.<event>` on every other client. For show only.

A client cut off from the server closes its open windows; whoever asked asks again.

## Holds

- `FGTSocket` : also `initialize`, `setRouter({warFor, gmFor, ruleFor})`, `replyBudgetMs(war)`, `withdrawOwn(askId)`.
- `FGTError(code, message)` : codes `UNKNOWN_OP`, `NO_ACTIVE_GM`, `NO_WAR_GM`, `TIMEOUT`, `FORBIDDEN`, `USER_OFFLINE`, `USER_LEFT`.

A message on `system.fgt`: `{kind, id, …}`, with `kind` request, response, ask, withdraw or event.

## Connects

- import module/net/operations.mjs : the table
- late-import module/apps/prompt.mjs : shows and closes a question's window
- hear @hook userConnected : a user left
- emit @hook fgtOperation : the payload and who asked, before an operation runs
- emit @hook fgt.* by ``Hooks.callAll(`fgt.${msg.event}` `` : a broadcast event
- hear @event system.fgt by `game.socket.on(this.NS` : every message
- emit @event system.fgt by `game.socket.emit(this.NS, response)` : and the requests
