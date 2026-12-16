import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import path from "node:path";

const root = process.cwd();
const isWindows = process.platform === "win32";
const bin = (name) => path.join(root, "node_modules", ".bin", isWindows ? `${name}.cmd` : name);
const node = process.execPath;
const timeoutMs = Number(process.env.CLOUDFLARE_PREVIEW_SMOKE_TIMEOUT_MS || 45000);
const outputLimit = 24_000;
let previewProcess = null;
let stdoutTail = "";
let stderrTail = "";

function appendTail(current, chunk) {
  return (current + chunk.toString()).slice(-outputLimit);
}
function run(command, args, label) {
  console.log(`[littlewins] ${label}`);
  const result = spawnSync(command, args, {
    cwd: root,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", WRANGLER_SEND_METRICS: "false" },
    stdio: "inherit",
    windowsHide: true,
    shell: false,
  });
  if (result.error) throw new Error(`${label}_SPAWN_FAILED:${result.error.message}`);
  if (result.status !== 0) throw new Error(`${label}_FAILED:exit=${result.status ?? 1}`);
}
function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : null;
      server.close((error) => error ? reject(error) : port ? resolve(port) : reject(new Error("PREVIEW_PORT_UNAVAILABLE")));
    });
  });
}
function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function killPreview() {
  if (!previewProcess || previewProcess.exitCode !== null) return;
  try {
    if (isWindows) previewProcess.kill("SIGTERM");
    else process.kill(-previewProcess.pid, "SIGTERM");
  } catch {
    try { previewProcess.kill("SIGTERM"); } catch {}
  }
}
async function probe(url, route, timeoutAt) {
  let lastError = null;
  while (Date.now() < timeoutAt) {
    if (previewProcess && (previewProcess.exitCode !== null || previewProcess.signalCode !== null)) {
      throw new Error(`PREVIEW_PROCESS_EXITED:${previewProcess.exitCode ?? previewProcess.signalCode}`);
    }
    try {
      const response = await fetch(`${url}${route}`, {
        redirect: "manual",
        signal: AbortSignal.timeout(4000),
      });
      const body = await response.text();
      if (response.status >= 500) {
        throw new Error(`PREVIEW_HTTP_5XX:${route}:${response.status}:${body.slice(0, 500)}`);
      }
      if (response.status !== 200) {
        throw new Error(`PREVIEW_UNEXPECTED_STATUS:${route}:${response.status}:${body.slice(0, 300)}`);
      }
      if (route === "/api/health") {
        let json;
        try { json = JSON.parse(body); }
        catch { throw new Error(`PREVIEW_HEALTH_INVALID_JSON:${body.slice(0, 300)}`); }
        if (json?.data?.database !== "ok" && json?.database !== "ok") {
          throw new Error(`PREVIEW_D1_HEALTH_NOT_OK:${body.slice(0, 500)}`);
        }
      }
      console.log(`[littlewins] Cloudflare preview smoke: PASS ${route} HTTP ${response.status}`);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (/PREVIEW_HTTP_5XX|PREVIEW_UNEXPECTED_STATUS|PREVIEW_HEALTH_INVALID_JSON|PREVIEW_D1_HEALTH_NOT_OK|PREVIEW_PROCESS_EXITED/.test(message)) throw error;
      lastError = error;
      await sleep(300);
    }
  }
  throw new Error(`PREVIEW_ROUTE_TIMEOUT:${route}:${lastError instanceof Error ? lastError.message : String(lastError ?? "unknown")}`);
}

try {
  run(node, ["scripts/cloudflare-runtime-compatibility-audit.mjs"], "Verify supported Cloudflare runtime versions");
  run(node, ["scripts/ensure-local-d1.mjs"], "Prepare local-only D1 schema and demo auth for preview");
  run(bin("opennextjs-cloudflare"), ["build"], "Build OpenNext Cloudflare Worker bundle");
  const port = await freePort();
  const url = `http://127.0.0.1:${port}`;
  console.log(`[littlewins] Starting isolated local Worker preview on ${url}`);
  previewProcess = spawn(bin("opennextjs-cloudflare"), ["preview", "--port", String(port)], {
    cwd: root,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", WRANGLER_SEND_METRICS: "false" },
    stdio: ["ignore", "pipe", "pipe"],
    shell: false,
    detached: !isWindows,
    windowsHide: true,
  });
  previewProcess.stdout.on("data", (chunk) => { stdoutTail = appendTail(stdoutTail, chunk); process.stdout.write(chunk); });
  previewProcess.stderr.on("data", (chunk) => { stderrTail = appendTail(stderrTail, chunk); process.stderr.write(chunk); });
  previewProcess.once("error", (error) => { stderrTail = appendTail(stderrTail, `\nPREVIEW_SPAWN_ERROR:${error.message}`); });

  const timeoutAt = Date.now() + timeoutMs;
  for (const route of ["/", "/login", "/api/health"]) await probe(url, route, timeoutAt);
  console.log("[littlewins] Cloudflare preview smoke: PASS — all critical routes responded in the OpenNext/Workers runtime; local D1 health is OK.");
} catch (error) {
  console.error(`[littlewins] Cloudflare preview smoke: FAIL — ${error instanceof Error ? error.message : String(error)}`);
  if (stdoutTail || stderrTail) {
    console.error("--- OpenNext preview stdout (tail) ---");
    console.error(stdoutTail);
    console.error("--- OpenNext preview stderr (tail) ---");
    console.error(stderrTail);
  }
  process.exitCode = 1;
} finally {
  killPreview();
  if (previewProcess) {
    await Promise.race([
      new Promise((resolve) => previewProcess.once("exit", resolve)),
      sleep(3000),
    ]);
  }
}
