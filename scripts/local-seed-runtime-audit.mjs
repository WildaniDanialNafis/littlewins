import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const files = [
  "app",
  "components",
  "features",
  "lib",
  "workers",
  "next.config.ts",
  "open-next.config.ts",
];

for (const entry of files) {
  const absolute = path.join(root, entry);
  if (!fs.existsSync(absolute)) continue;
  const stack = [absolute];
  while (stack.length) {
    const current = stack.pop();
    const stat = fs.statSync(current);
    if (stat.isDirectory()) {
      for (const child of fs.readdirSync(current)) stack.push(path.join(current, child));
      continue;
    }
    if (!/\.(ts|tsx|js|jsx|mjs)$/.test(current)) continue;
    const text = fs.readFileSync(current, "utf8");
    if (text.includes("db/seed.sql")) {
      throw new Error(`PRODUCTION_RUNTIME_SEED_REFERENCE:${path.relative(root, current)}`);
    }
  }
}

console.log("[littlewins] Local seed runtime audit: PASS");
