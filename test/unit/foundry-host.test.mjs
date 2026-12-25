import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { hostFrom, startWorkshop, stopWorkshop, waitForWorld } from "../../tools/lib/foundry-host.mjs";

const page = (url) => ({ type: "page", url });

describe("which server the live tools talk to", () => {
  it("is the Workshop unless FGT_PORT names an ordinary Foundry", () => {
    expect(hostFrom({})).toMatchObject({ port: 30200, edition: true, base: "http://localhost:30200" });
    expect(hostFrom({ FGT_PORT: "30000" })).toMatchObject({ port: 30000, edition: false, base: "http://localhost:30000" });
    expect(() => hostFrom({ FGT_PORT: "grail" })).toThrow(/FGT_PORT must be a port number/);
  });

  it("knows its own pages, and the GM's from a player's", () => {
    const host = hostFrom({ FGT_PORT: "30200" });
    expect(host.isPage(page("http://127.0.0.1:30200/join"))).toBe(true);
    expect(host.isPage(page("http://localhost:30000/game"))).toBe(false);
    expect(host.isPage(page("https://example.org/?to=localhost:30200"))).toBe(false);
    expect(host.isPage({ type: "worker", url: "http://localhost:30200/game" })).toBe(false);
    expect(host.isGmPage(page("http://localhost:30200/game"))).toBe(true);
    expect(host.isGmPage(page("http://127.0.0.1:30200/game"))).toBe(false);
  });
});

/** A stand-in for the Workshop: its status, its stop route, and the lock its process holds a moment longer. */
async function workshop({ world = "fgt2026", key = "right" } = {}) {
  const home = mkdtempSync(join(tmpdir(), "fgt-host-"));
  const lock = join(home, "workshop", "Config", "options.json.lock");
  mkdirSync(lock, { recursive: true });
  writeFileSync(join(home, "workshop", "workshop.key"), "right\n");
  const seen = { stops: 0, lockGone: false };
  const server = createServer((request, response) => {
    if (request.url === "/api/status") return void response.end(JSON.stringify({ active: true, world }));
    let body = "";
    request.on("data", (d) => { body += d; }).on("end", () => {
      if (request.url !== "/workshop/stop" || JSON.parse(body).key !== key) return void response.writeHead(403).end("{}");
      seen.stops++;
      response.end("{}");
      server.close();
      server.closeAllConnections();
      setTimeout(() => { seen.lockGone = true; rmSync(lock, { recursive: true }); }, 700);
    });
  });
  await new Promise((ok) => server.listen(0, "localhost", ok));
  after.push(() => { server.close(); server.closeAllConnections(); rmSync(home, { recursive: true, force: true }); });
  return { seen, host: hostFrom({ FGT_PORT: String(server.address().port), GRAIL_HOME: home }) };
}
const after = [];
afterEach(() => { for (const undo of after.splice(0)) undo(); });

describe("the Workshop's start and stop", () => {
  it("stops with the key, and says so only when the process has let go of the data", async () => {
    const { host, seen } = await workshop();
    expect(await stopWorkshop({ host })).toBe(true);
    expect(seen).toEqual({ stops: 1, lockGone: true });
    expect(await stopWorkshop({ host })).toBe(false);
  });

  it("says a refused stop out loud", async () => {
    const { host } = await workshop({ key: "another" });
    await expect(stopWorkshop({ host })).rejects.toThrow("the Workshop refused the stop (403).");
  });

  it("starts nothing when the world is already up, and refuses another world", async () => {
    const { host } = await workshop();
    const run = () => { throw new Error("started a second one"); };
    await startWorkshop("fgt2026", { host, run });
    await expect(waitForWorld("scratch", { host })).rejects.toThrow('the server runs "fgt2026", not "scratch".');
  });
});
