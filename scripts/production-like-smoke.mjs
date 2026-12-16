const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('PRODUCTION_LIKE_REQUIRES_SHARED_SERVER');
const checks = [
  ['/api/health', 200], ['/login', 200], ['/api/auth/session', [200,401]], ['/api/bootstrap', [200,401]],
];
for (const [path, expected] of checks) {
  const response = await fetch(`${base}${path}`, { redirect: 'manual', signal: AbortSignal.timeout(3000) });
  const allowed = Array.isArray(expected) ? expected : [expected];
  if (!allowed.includes(response.status) || response.status >= 500) throw new Error(`PRODUCTION_LIKE_${path}:${response.status}`);
}
console.log(`[PROD-LIKE] PASS — ${checks.length} critical production-runtime endpoints responded safely.`);
