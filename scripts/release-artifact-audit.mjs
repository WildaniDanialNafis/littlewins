import { existsSync } from 'node:fs';
for (const file of ['tsconfig.tsbuildinfo', '.next/BUILD_ID']) {
  if (existsSync(file)) throw new Error(`BUILD_ARTIFACT_IN_RELEASE:${file}`);
}
console.log('[ARTIFACT-AUDIT] PASS — release archive contains no generated compiler/build state.');
