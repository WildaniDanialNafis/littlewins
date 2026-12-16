import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const root = process.cwd();
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const config = "wrangler.production.toml";

function run(args, options = {}) {
  return execFileSync(npx, args, { cwd: root, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], ...options });
}

function secretNames() {
  const output = run(["wrangler", "secret", "list", "--config", config]);
  try {
    const rows = JSON.parse(output);
    return new Set(rows.map((item) => item.name).filter(Boolean));
  } catch {
    return new Set((output.match(/AUTH_SECRET|PASSWORD_PEPPER/g) || []).filter(Boolean));
  }
}

export function createSecret() {
  return randomBytes(48).toString("base64url");
}

export function getProductionSecretState() {
  const names = secretNames();
  return {
    hasAuthSecret: names.has("AUTH_SECRET"),
    hasPasswordPepper: names.has("PASSWORD_PEPPER"),
  };
}

export function putProductionSecret(name, value) {
  run(["wrangler", "secret", "put", name, "--config", config], {
    input: `${value}\n`,
    stdio: ["pipe", "inherit", "inherit"],
  });
}
