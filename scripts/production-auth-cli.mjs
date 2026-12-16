import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

export function productionUrl() {
  return (process.env.PRODUCTION_URL || "https://littlewins.novahilaryzhafiq.workers.dev").replace(/\/$/, "");
}

export async function readProductionCredentials({ allowPrompt = true, requireCredentials = true } = {}) {
  let username = (process.env.PRODUCTION_USERNAME || "").trim().toLowerCase();
  let password = process.env.PRODUCTION_PASSWORD || "";

  if (username && password) return { username, password };
  if (!allowPrompt || !process.stdin.isTTY || !process.stdout.isTTY) {
    if (requireCredentials) throw new Error("PRODUCTION_CREDENTIALS_MISSING:SET_PRODUCTION_USERNAME_AND_PRODUCTION_PASSWORD");
    return null;
  }

  const rl = createInterface({ input, output });
  try {
    if (!username) username = (await rl.question("Production admin username: ")).trim().toLowerCase();
    if (!password) password = await rl.question("Production admin password: ", { mask: "*" });
  } finally {
    rl.close();
  }

  if (!username || !password) throw new Error("PRODUCTION_CREDENTIALS_EMPTY");
  return { username, password };
}
