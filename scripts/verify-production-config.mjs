import fs from "node:fs";

const config = fs.readFileSync("wrangler.production.toml", "utf8");

if (!/name\s*=\s*"littlewins"/.test(config)) throw new Error("PRIMARY_WORKER_NAME_INVALID");
if (!/main\s*=\s*"\.open-next\/worker\.js"/.test(config)) throw new Error("PRIMARY_WORKER_ENTRYPOINT_INVALID");
if (!/\[\[d1_databases\]\]/.test(config)) throw new Error("PRIMARY_D1_BINDING_MISSING");
console.log("[littlewins] production config contract: PASS");
