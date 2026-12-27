// Runs the built website on port 3000, and lets the app's tests turn it off and on
// to act out losing the internet: GET :4999/stop and :4999/start.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
let site = null;

async function start() {
  if (site) return;
  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3000"], { cwd: root, stdio: "inherit" });
  for (let i = 0; i < 100; i++) {
    if (await fetch("http://localhost:3000/offline.html").then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("The website did not start");
}
async function stop() {
  if (!site) return;
  const gone = new Promise((r) => site.once("exit", r));
  // No waiting for open connections: a lost internet connection doesn't either.
  site.kill("SIGKILL");
  await gone;
  site = null;
}

await start();
createServer(async (req, res) => {
  console.log(new Date().toISOString().slice(11, 23), req.url);
  res.on("close", () => console.log(new Date().toISOString().slice(11, 23), req.url, "done"));
  const work = { "/start": start, "/stop": stop }[req.url];
  try { await work?.(); res.writeHead(work ? 200 : 404); } catch (error) { console.error(error); res.writeHead(500); }
  res.end();
}).listen(4999, () => console.log("Website running; switch on 4999"));
process.on("SIGTERM", () => { site?.kill(); process.exit(); });
