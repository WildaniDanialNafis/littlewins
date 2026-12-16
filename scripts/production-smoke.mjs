import dns from "node:dns";
import { productionUrl } from "./production-auth-cli.mjs";

dns.setDefaultResultOrder?.("ipv4first");

const baseUrl = productionUrl();
const maxAttempts = Number(process.env.PRODUCTION_SMOKE_ATTEMPTS || 6);
const timeoutMs = Number(process.env.PRODUCTION_SMOKE_TIMEOUT_MS || 12000);
const initialDelayMs = Number(process.env.PRODUCTION_SMOKE_RETRY_DELAY_MS || 800);

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function isTransientNetworkError(error) {
  const code = error?.cause?.code || error?.code;
  const message = String(error?.cause?.message || error?.message || error || "");
  return new Set(["ETIMEDOUT", "ENETUNREACH", "EAI_AGAIN", "ECONNRESET", "ECONNREFUSED", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET"]).has(code)
    || /fetch failed|timeout|network|socket|unreach/i.test(message);
}
async function request(url, label) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, { method: "GET", headers: { accept: "application/json" }, signal: controller.signal, cache: "no-store" });
      clearTimeout(timeout);
      return response;
    } catch (error) {
      clearTimeout(timeout);
      lastError = error;
      if (!isTransientNetworkError(error) || attempt === maxAttempts) break;
      const delay = Math.min(initialDelayMs * (2 ** (attempt - 1)), 8000) + Math.floor(Math.random() * 250);
      console.warn(`[littlewins] ${label}: transient network failure on attempt ${attempt}/${maxAttempts}; retrying in ${delay}ms`);
      await sleep(delay);
    }
  }
  const error = new Error(`${label}: network unavailable after ${maxAttempts} attempts`);
  error.cause = lastError;
  throw error;
}

// INTENTIONAL: this post-deploy smoke is GET-only. It must not authenticate,
// create a session, touch rate-limit rows, or otherwise mutate production D1.
const health = await request(`${baseUrl}/api/health`, "production health");
if (!health.ok) {
  console.error(`[littlewins] PRODUCTION_HEALTH_FAILED:${health.status}`);
  console.error(await health.text());
  process.exit(1);
}
console.log("[littlewins] PRODUCTION_HEALTH: PASS (GET-only, DB read-only)");
