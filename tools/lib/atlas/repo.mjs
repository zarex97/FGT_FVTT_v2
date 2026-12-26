/** What differs between the repos that have an Atlas. The other files of this folder are the same in both. */

/** The name of the part a file belongs to, by how its path begins. */
export const PARTS = [["", "system"]];

/** Addresses the server answers with a file of this repo: what an address begins with, and what the file's path does. */
export const SERVED = [["systems/fgt/", ""], ["/systems/fgt/", ""]];

/** Whether a hook is a link when only one end is here. The System's hooks are mostly Foundry's. */
export const OPEN_HOOKS = true;

/** Loaded before any `run`: nothing here; the other repo loads Foundry's globals. */
export const FIRST = [];

/** Files another makes, whose docs may wait after an update. This repo holds none. */
export const BACKLOG = null;
