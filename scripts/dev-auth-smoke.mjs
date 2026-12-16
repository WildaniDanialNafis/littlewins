import { DEV_DEMO_PASSWORD } from "./dev-auth-config.mjs";
import { spawn } from "node:child_process";

const port = 43127;
const baseUrl = `http://127.0.0.1:${port}`;
const cookies = new Map();

function updateCookies(headers) {
  const values = headers.getSetCookie?.() ?? [];
  for (const value of values) {
    const pair = value.split(";", 1)[0];
    const [name, ...rest] = pair.split("=");
    if (name) cookies.set(name, rest.join("="));
  }
}

function cookieHeader() {
  return [...cookies.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function request(path, init = {}) {
  const headers = new Headers(init.headers);
  const cookie = cookieHeader();
  if (cookie) headers.set("cookie", cookie);
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers });
  updateCookies(response.headers);
  const payload = await response.json().catch(() => null);
  return { response, payload };
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const child = spawn("npm", ["run", "dev", "--", "--port", String(port)], {
  stdio: "ignore",
  detached: process.platform !== "win32",
  env: { ...process.env, NODE_ENV: "development" },
});


try {
  let ready = false;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/health`, { cache: "no-store" });
      if (response.ok) { ready = true; break; }
    } catch {}
    await wait(500);
  }
  if (!ready) throw new Error(`DEV_SERVER_NOT_READY:${child.exitCode ?? "unknown"}`);

  const login = await request("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "wildani", password: DEV_DEMO_PASSWORD }),
  });
  if (login.response.status !== 200 || !login.payload?.data?.role || login.payload.data.role !== "admin") {
    throw new Error(`DEV_LOGIN_FAILED:${login.response.status}:${JSON.stringify(login.payload)}`);
  }

  const session = await request("/api/auth/session", { cache: "no-store" });
  if (session.response.status !== 200 || session.payload?.data?.username !== "wildani") {
    throw new Error(`DEV_SESSION_FAILED:${session.response.status}:${JSON.stringify(session.payload)}`);
  }

  const logout = await request("/api/auth/logout", { method: "POST" });
  if (logout.response.status !== 200) throw new Error(`DEV_LOGOUT_FAILED:${logout.response.status}`);

  console.log("[littlewins] development login/session/logout smoke: PASS");
} finally {
  try {
    if (child.exitCode === null && child.signalCode === null) {
      if (process.platform === "win32") {
        const { execFileSync } = await import("node:child_process");
        execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      } else {
        try { process.kill(-child.pid, "SIGTERM"); } catch { child.kill("SIGTERM"); }
      }
    }
    await wait(500);
    if (child.exitCode === null && child.signalCode === null) {
      if (process.platform === "win32") {
        const { execFileSync } = await import("node:child_process");
        execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      } else {
        try { process.kill(-child.pid, "SIGKILL"); } catch { child.kill("SIGKILL"); }
      }
    }
  } catch {}
}
