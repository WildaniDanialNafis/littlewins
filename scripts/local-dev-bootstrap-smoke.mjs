import { DEV_DEMO_PASSWORD } from "./dev-auth-config.mjs";
import { execFileSync, spawn } from "node:child_process";

const root = process.cwd();
const command = process.platform === "win32" ? "npx.cmd" : "npx";
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const isWindows = process.platform === "win32";
const sharedBaseUrl = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, "");
const port = "34567";
const baseUrl = sharedBaseUrl || `http://127.0.0.1:${port}`;
const passwordPepper = "littlewins-local-password-pepper-change-before-production";

function runWrangler(file) {
  execFileSync(command, ["wrangler", "d1", "execute", "littlewins-db", "--local", `--file=${file}`], {
    cwd: root,
    stdio: "ignore",
  });
}

if (process.env.LITTLEWINS_TEST_DB_READY !== "1") {
  runWrangler("db/schema.sql");
  runWrangler("db/seed.sql");
}

const child = sharedBaseUrl ? null : spawn(npmCommand, ["run", "dev", "--", "-p", port], {
  cwd: root,
  env: { ...process.env, PASSWORD_PEPPER: passwordPepper },
  stdio: "ignore",
  detached: !isWindows,
  windowsHide: true,
});

const waitForExit = (timeoutMs = 5000) => new Promise((resolve) => {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    resolve();
    return;
  }
  const timer = setTimeout(resolve, timeoutMs);
  child.once("exit", () => {
    clearTimeout(timer);
    resolve();
  });
});

const stopDevServer = async () => {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;

  if (isWindows) {
    try {
      execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        cwd: root,
        stdio: "ignore",
      });
    } catch {}
  } else {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      try {
        child.kill("SIGTERM");
      } catch {}
    }
  }

  await waitForExit(3000);

  if (child.exitCode === null && child.signalCode === null) {
    if (isWindows) {
      try {
        execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
          cwd: root,
          stdio: "ignore",
        });
      } catch {}
    } else {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        try {
          child.kill("SIGKILL");
        } catch {}
      }
    }
    await waitForExit(2000);
  }

  if (child.exitCode === null && child.signalCode === null) child.unref();
};

try {
  let ready = Boolean(sharedBaseUrl);
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (!sharedBaseUrl && (child.exitCode !== null || child.signalCode !== null)) break;
    try {
      const response = await fetch(`${baseUrl}/api/health`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  if (!ready) throw new Error(`DEV_SERVER_BOOT_FAILED:${child.exitCode ?? "unknown"}`);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "wildani", password: DEV_DEMO_PASSWORD }),
  });
  if (!loginResponse.ok) throw new Error(`DEV_LOGIN_FAILED:${loginResponse.status}:${await loginResponse.text()}`);

  const setCookie = typeof loginResponse.headers.getSetCookie === "function"
    ? loginResponse.headers.getSetCookie()
    : [loginResponse.headers.get("set-cookie")].filter(Boolean);
  const cookie = setCookie[0]?.split(";", 1)[0];
  if (!cookie) throw new Error("DEV_LOGIN_COOKIE_MISSING");

  const sessionResponse = await fetch(`${baseUrl}/api/auth/session`, { headers: { cookie } });
  if (!sessionResponse.ok) throw new Error(`DEV_SESSION_FAILED:${sessionResponse.status}:${await sessionResponse.text()}`);

  const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { cookie },
  });
  if (!logoutResponse.ok) throw new Error(`DEV_LOGOUT_FAILED:${logoutResponse.status}:${await logoutResponse.text()}`);

  console.log("[littlewins] local dev bootstrap + login/session/logout smoke: PASS");
} finally {
  await stopDevServer();
}
