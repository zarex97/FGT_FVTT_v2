# File Clauses: module/engine/channel.mjs

- F1 @ `channelProgress` : The Turn it began in counts.
  - run ``[7, 9].map((tick) => channelProgress({ startedTick: 1, ticksRequired: 9 }, tick))`` = `[{ elapsed: 7, complete: false }, { elapsed: 9, complete: true }]`
