# File Clauses: module/rules/authoring/requirements.mjs

- F1 @ `REQUIREMENT_IDS` : There are 33 and 14, though the comments say 24 and 13.
  - run `[REQUIREMENT_IDS.length, CS_REQUIREMENT_IDS.length]` = `[33, 14]`
- F2 @ `REQUIREMENT_DESCRIPTORS` : The zone's field has two names.
  - run ``[REQUIREMENT_DESCRIPTORS.inZone, CS_REQUIREMENT_DESCRIPTORS.inZone].map((d) => d.fields[0].key)`` = `["zoneId", "zone"]`
- F3 @ `CS_REQUIREMENT_IDS` : It is the list the Command Spells keep.
  - run `[...CS_REQUIREMENT_IDS].sort()` = `[...(await load("module/rules/command-spells.mjs")).REQUIREMENT_KINDS].sort()`
