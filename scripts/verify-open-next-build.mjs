import fs from "node:fs";
import path from "node:path";
const file = path.resolve(".open-next/worker.js");
if (!fs.existsSync(file)) throw new Error(`OPEN_NEXT_ENTRYPOINT_MISSING:${file}`);
const stat = fs.statSync(file);
if (!stat.isFile() || stat.size < 1000) throw new Error(`OPEN_NEXT_ENTRYPOINT_INVALID:${file}`);
console.log("[littlewins] OpenNext entrypoint: PASS");
