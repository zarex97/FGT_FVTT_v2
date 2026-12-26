---
file: test/helpers/client-namespace.mjs
sha: 32f981bea5da5779
runs: under vitest
---
# test/helpers/client-namespace.mjs

Puts the stand-ins in place for a module that extends a window class when it is loaded.

## Does

It calls `installClientApi`. More than once does no harm.

## Holds

- `installClientNamespace()`.

## Connects

- import test/helpers/client-api.mjs : the stand-ins
