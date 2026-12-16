import { readProductionCredentials, productionUrl } from "./production-auth-cli.mjs";

const credentials = await readProductionCredentials({ allowPrompt: true, requireCredentials: true });
const response = await fetch(`${productionUrl()}/api/auth/login`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(credentials),
});
if (!response.ok) {
  console.error(`[littlewins] PRODUCTION_LOGIN_FAILED:${response.status}`);
  console.error(await response.text());
  process.exit(1);
}
console.log("[littlewins] PRODUCTION_LOGIN: PASS");
