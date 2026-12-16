import { existsSync, rmSync } from 'node:fs';
import process from 'node:process';

const root = process.cwd();
const generatedState = ['.next', '.open-next', 'tsconfig.tsbuildinfo'];
for (const path of generatedState) {
  const target = `${root}/${path}`;
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}

const major = Number(process.versions.node.split('.')[0]);
if (!Number.isFinite(major) || major < 24) {
  console.error(`[TEST-PREFLIGHT] Node.js >=24 required; detected ${process.version}.`);
  process.exit(20);
}

const bin = (name) => `${process.cwd()}/node_modules/.bin/${process.platform === 'win32' ? `${name}.cmd` : name}`;
const required = ['next', 'tsc', 'eslint', 'wrangler'];
const missing = required.filter((name) => !existsSync(bin(name)));
if (missing.length) {
  console.error(`[TEST-PREFLIGHT] Toolchain incomplete: ${missing.join(', ')}. Run npm install before starting the test command.`);
  process.exit(21);
}

const resolvedBins = Object.fromEntries(required.map((name) => [name, bin(name)]));
console.log(`[TEST-PREFLIGHT] Local toolchain ready: ${required.map((name) => `${name}=${resolvedBins[name]}`).join(' | ')}`);

console.log(`[TEST-PREFLIGHT] PASS — Node ${process.version}; toolchain ready.`);
