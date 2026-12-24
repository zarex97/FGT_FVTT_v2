#!/usr/bin/env node
/**
 * @file Write `lobby-manifest.json`: the War Rules and the rosters, for a page that sets up a War with no `game`.
 * @see docs/31-war-setup-and-summoning.md
 *
 * Built output, like the packs: `npm run build` makes it and git does not hold it.
 */

import { readFile, writeFile } from "node:fs/promises";
import { loadSource } from "./lib/load.mjs";
import { compileCorpus } from "./lib/content.mjs";
import { lobbyManifest } from "./lib/lobby-manifest.mjs";

const { files, problems } = await loadSource("packs/_source");
if (problems.length > 0) {
  for (const p of problems) console.error(`  error    ${p}`);
  process.exit(1);
}
const { compiled } = compileCorpus(files);
const manifest = lobbyManifest(compiled, JSON.parse(await readFile("lang/en.json", "utf8")));
await writeFile("lobby-manifest.json", `${JSON.stringify(manifest, null, 1)}\n`);
console.log(`FGT | lobby-manifest.json: ${manifest.rules.length} rules, ${Object.values(manifest.rosters).flat().length} Servants.`);
