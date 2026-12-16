import { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const temp = mkdtempSync(join(tmpdir(), 'littlewins-mutation-'));
try {
  const sourcePath = join(temp, 'utils.ts');
  cpSync('features/auth/utils.ts', sourcePath);
  const original = readFileSync(sourcePath, 'utf8');
  const mutant = original.replace(
    /if \(!value \|\| !value\.startsWith\("\/"\) \|\| value\.startsWith\("\/\/"\)\) \{\n\s+return fallback;\n\s+\}/,
    'if (!value) { return fallback; }',
  );
  if (mutant === original) throw new Error('MUTATION_TARGET_NOT_FOUND');
  writeFileSync(sourcePath, mutant);
  const probe = `import { getSafeRedirect } from '${sourcePath}';\nif (getSafeRedirect('https://evil.test', 'admin') !== 'https://evil.test') process.exit(0); process.exit(1);`;
  const result = spawnSync(process.execPath, ['--experimental-strip-types', '--input-type=module', '-e', probe], { encoding: 'utf8' });
  if (result.status === 0) {
    console.log('[MUTATION] PASS — deliberate open-redirect mutant is detectable.');
  } else {
    console.error('[MUTATION] FAIL — mutation probe did not expose the weakened redirect contract.');
    process.exit(1);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
