# File Clauses: module/net/socket.mjs

- F1 @ `FGTSocket.request` : The GM's own client runs it without the socket.
  - before `if (gm.isSelf) return this.#execute(` `game.socket.emit(this.NS`
- F2 @ `FGTSocket.#execute` : Nothing runs before the right to ask was checked.
  - before `operation.authorize(payload, userId)` `if (!auth.allowed) throw` `operation.execute(payload, userId)`
- F3 @ `FGTSocket.#onReceive` : Exactly one client handles a request.
  - has `msg.targetUserId ? msg.targetUserId !== game.user.id : !game.users.activeGM?.isSelf`
- F4 @ `FGTSocket.#handleRequest` : Who asks is read from the message itself, not from the sender Foundry names beside it.
  - has `this.#execute(msg.op, msg.payload, msg.userId)`
  - lacks `senderId`
- F5 @ `FGTSocket.replyBudgetMs` : A request waits for the people the GM may be waiting for.
  - has `60_000 + (4 * Math.max(0, ...windows) + away) * 1000`
- F6 @ `FGTSocket.ask` : A question that timed out is closed on the other's screen.
  - before `kind: "withdraw"` `reject(new FGTError("TIMEOUT"`
