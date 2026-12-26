---
file: module/apps/chat/surface.mjs
sha: fc2f9929acfcf653
runs: client
---
# module/apps/chat/surface.mjs

Marks a message as one of the system's cards, and says whose card it is to the reader.

## Does

A line the engine wrote as plain paragraphs is a card too; what a player typed is not. An attack on a Unit its attacker could not see is closed to those who may not know.

## Holds

- `markSystemCard(html, {night, message})` : was it one. `unseenCard(facts)`, `viewerRole({isGM, ownsActor, ownsTarget})`.

## Connects

None.
