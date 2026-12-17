import fs from "node:fs";

const root = process.cwd();
const readJson = (path) => JSON.parse(fs.readFileSync(`${root}/${path}`, "utf8"));
const manifest = readJson("package.json");
const lock = readJson("package-lock.json");
const installed = (name) => {
  try { return readJson(`node_modules/${name}/package.json`).version; }
  catch { return null; }
};

const expected = [
  ["next", "dependencies", "16.5.2"],
  ["@opennextjs/cloudflare", "dependencies", "1.21.1"],
  ["@next/eslint-plugin-next", "devDependencies", "16.5.2"],
  ["wrangler", "devDependencies", "4.174.0"],
];
const problems = [];
for (const [name, field, version] of expected) {
  const manifestVersion = manifest[field]?.[name];
  const lockVersion = lock.packages?.[`node_modules/${name}`]?.version;
  const installedVersion = installed(name);
  if (manifestVersion !== version) problems.push(`manifest ${name}=${manifestVersion ?? "missing"}; expected ${version}`);
  if (lockVersion !== version) problems.push(`lockfile ${name}=${lockVersion ?? "missing"}; expected ${version}`);
  if (installedVersion !== null && installedVersion !== version) problems.push(`installed ${name}=${installedVersion}; expected ${version}`);
}

const workerConfig = fs.readFileSync(`${root}/wrangler.toml`, "utf8");
const dbId = workerConfig.match(/database_id\s*=\s*"([^"]+)"/)?.[1];
if (dbId !== "LOCAL_ONLY") problems.push(`LOCAL_PREVIEW_DB_MUST_BE_LOCAL_ONLY:${dbId ?? "missing"}`);

if (problems.length) {
  console.error("[littlewins] CLOUDFLARE RUNTIME COMPATIBILITY: BLOCKED");
  for (const problem of problems) console.error(` - ${problem}`);
  console.error("[littlewins] Re-run `npm run deps:security:refresh`, then `npm ci`. Keep Next.js 16.5.2, OpenNext Cloudflare 1.21.1, the matching ESLint plugin, and Wrangler 4.174.0 aligned; do not bypass this gate.");
  process.exit(1);
}
console.log("[littlewins] Cloudflare runtime compatibility: PASS — patched Next.js 16.5.2, OpenNext 1.21.1, matching ESLint plugin, Wrangler 4.174.0, and local-only preview D1 configuration.");
