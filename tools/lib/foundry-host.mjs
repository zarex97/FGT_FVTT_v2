/**
 * @file Where the live tools find their server, and how the Edition's Workshop is started and stopped.
 *
 * The one reader of the port. 30200, the default since the switch of 2026-12-25, is Grail Tactics' Workshop (`zarex97/grail-tactics`, docs/plan/12-workshop.md): it
 * opens its one world by itself, has no setup screen, and is stopped by a POST with a key. Any other port is an
 * ordinary Foundry, started and shut down as before.
 */
/* global AbortSignal */
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";

const EDITION_PORT = 30200;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * @param {Record<string, string|undefined>} env
 * @returns {{port: number, edition: boolean, base: string, workshop: string, isPage: Function, isGmPage: Function}}
 */
export function hostFrom(env) {
  const port = Number(env.FGT_PORT || EDITION_PORT);
  if (!Number.isInteger(port) || port < 1) throw new Error(`FGT_PORT must be a port number, not "${env.FGT_PORT}".`);
  const home = env.GRAIL_HOME
    ?? (process.platform === "win32" ? join(env.LOCALAPPDATA ?? "", "GrailTactics") : join(homedir(), "grail"));
  const at = (target) => { try { return new URL(target.url); } catch { return null; } };
  return {
    port,
    edition: port === EDITION_PORT,
    base: `http://localhost:${port}`,
    workshop: join(home, "workshop"),
    /** Is this CDP target a page of the server? */
    isPage: (target) => target.type === "page" && at(target)?.port === String(port),
    /** The GM's game page: a player's tab is `127.0.0.1` in the two-tab kit. */
    isGmPage: (target) => { const url = at(target); return url?.host === `localhost:${port}` && url.pathname === "/game"; },
  };
}

export const HOST = hostFrom(process.env);

/**
 * What the server says of itself, or null when nothing answers.
 * @returns {Promise<{active: boolean, world?: string}|null>}
 */
export const serverStatus = (host = HOST) =>
  fetch(`${host.base}/api/status`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()).catch(() => null);

/**
 * Wait until the server names `world`.
 * @returns {Promise<boolean>}
 */
export async function waitForWorld(world, { host = HOST, seconds = 60 } = {}) {
  for (const end = Date.now() + seconds * 1000; ; await sleep(500)) {
    const status = await serverStatus(host);
    if (status?.active && status.world === world) return true;
    if (status?.active && status.world) throw new Error(`the server runs "${status.world}", not "${world}".`);
    if (Date.now() > end) return false;
  }
}

/**
 * Start the Workshop on `world`, outliving this process, and wait for it.
 * @returns {Promise<void>}
 */
export async function startWorkshop(world, { host = HOST, run = spawnWorkshop } = {}) {
  if (!await serverStatus(host)) await run(world, host);
  // The first start on a newer Foundry moves the whole world forward.
  if (!await waitForWorld(world, { host, seconds: 600 })) {
    throw new Error(`the Workshop did not open "${world}"; see ${join(host.workshop, "Logs", "workshop-server.log.err")}`);
  }
}

async function spawnWorkshop(world, host) {
  const repo = process.env.GRAIL_TACTICS_REPO ?? resolve(import.meta.dirname, "..", "..", "..", "grail-tactics");
  const script = join(repo, "tools", "workshop.ps1");
  if (!existsSync(script)) throw new Error(`no ${script}; set GRAIL_TACTICS_REPO to your clone of grail-tactics.`);
  const log = join(tmpdir(), "fgt-workshop.log");
  // Through Start-Process, which gives it a hidden console: a detached child of this process has none, and
  // PowerShell ends at once without one.
  const quoted = (text) => `'${text.replaceAll("'", "''")}'`;
  const line = `-NoProfile -ExecutionPolicy Bypass -File "${script}" -World ${world}`;
  const pidFile = join(tmpdir(), "fgt-workshop.pid");
  rmSync(pidFile, { force: true });
  // The id comes through a file and no stream is shared: the Workshop would hold a pipe open for as long as it runs.
  await new Promise((ok, no) => {
    spawn("powershell", ["-NoProfile", "-Command",
      `(Start-Process powershell -PassThru -WindowStyle Hidden -RedirectStandardOutput ${quoted(log)} -ArgumentList ${quoted(line)}).Id | Out-File -Encoding ascii ${quoted(pidFile)}`],
    { stdio: "ignore", windowsHide: true }).once("error", no).once("exit", ok);
  });
  const pid = Number(readFileSync(pidFile, "utf8"));
  // The script refuses a stale Build, among others: its line is the reason.
  while (!await serverStatus(host)) {
    if (!isAlive(pid)) throw new Error(readFileSync(log, "utf8").trim() || "the Workshop did not start.");
    await sleep(500);
  }
}

function isAlive(pid) {
  try { return process.kill(pid, 0); } catch { return false; }
}

/**
 * Close the Workshop's world and end its process, which frees the packs' LevelDB.
 * @returns {Promise<boolean>} false when none was running
 */
export async function stopWorkshop({ host = HOST, seconds = 60 } = {}) {
  if (!await serverStatus(host)) return false;
  const key = readFileSync(join(host.workshop, "workshop.key"), "utf8").trim();
  const answer = await fetch(`${host.base}/workshop/stop`, {
    method: "POST",
    headers: { "content-type": "application/json", "sec-fetch-site": "same-origin" },
    body: JSON.stringify({ key }),
  });
  if (!answer.ok) throw new Error(`the Workshop refused the stop (${answer.status}).`);
  // The port goes first; the lock on the data path goes with the process, when every database is closed.
  const lock = join(host.workshop, "Config", "options.json.lock");
  for (const end = Date.now() + seconds * 1000; ; await sleep(300)) {
    if (!existsSync(lock) && !await serverStatus(host)) return true;
    if (Date.now() > end) throw new Error(`the Workshop was asked to stop ${seconds} seconds ago and still runs.`);
  }
}
