---
file: tools/lib/content.mjs
sha: 7dab5bde0a61c526
runs: tool, Node; no file is read here
---
# tools/lib/content.mjs

The rules the packs' sources must keep, and how a source becomes a Foundry document.

## Does

1. `validateAll` checks the form, the ids, and every closed word: rule elements, phases, windows, requirements, options, terrain, anchors, shapes, tables, effects, counts, damage keys. A key nothing reads is an error, and so is a word of the wrong list.
2. Art that is missing, an unlinked mention, and a Base Attack that disagrees with its Rank are warnings.
3. `compileDocument` gives an id made of the content id, embeds a Servant's abilities, fills a template's slots, turns `@effect[x]` marks into links, and sets the token.
4. All authored keys go through, but for a cooldown written as an object: there it copies a list of six keys and drops any other in silence.

## Holds

- `validateAll(files, assets)`, `compileCorpus(files, assets)`, `compileDocument(doc, dir, library, assets, references)`, `withFormKits(abilities, library)`.
- `resolveRef(entry, library, problems, where)`, `prune(node, …)`, `substitute(node, params)`, `documentId(contentId)`.
- `referenceIndex(files)`, `referenceNames(files)`, `ruleElements(doc)`, `phaseEffects(doc)`, `effectEntriesIn(node)`.
- `indexAssets(relativePaths)`, `assetFor(assets, dir, id)`, `unitImages(doc, dir, type, assets)`.
- `SCHEMA_VERSION`, `RULE_ELEMENT_KEYS`, `CS_REQUIREMENT_KINDS`, `PACKS`, `ASSET_ROOT`, `IMAGE_EXTENSIONS`.

## Connects

- import module/domain/{enums,rank,tables,tick}.mjs : Classes, Ranks, tables, clocks
- import module/rules/{ability-use,auras,count,derived,effect-flow,elements,items,options,ordering,periodic,removal,terrain,tiers,use-failure,windows}.mjs : the words each reader knows
- import module/rules/authoring/{ability,phases,predicates}.mjs, module/rules/damage/{instances,pipeline}.mjs, module/rules/targeting/vocabulary.mjs : the same
- import tools/lib/references.mjs : the marks
