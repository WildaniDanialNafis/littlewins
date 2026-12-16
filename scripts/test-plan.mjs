export const RESOURCE = Object.freeze({
  D1_WRITE: 'd1-write',
  SERVER: 'shared-server',
  BROWSER: 'browser',
  PERFORMANCE: 'performance',
  CODE_GATE: 'code-gate',
  D1_READ: 'd1-read',
  SERVER_READ: 'shared-server-read',
});

const job = (id, name, command, options = {}) => ({
  id,
  name,
  command,
  deps: options.deps ?? [],
  phase: options.phase ?? 'static',
  resources: options.resources ?? [],
  timeoutMs: options.timeoutMs ?? 300000,
  retries: options.retries ?? 0,
  retryOn: options.retryOn ?? [],
  mode: options.mode ?? 'full',
  tags: options.tags ?? [],
  critical: options.critical ?? true,
  flakyBudget: options.flakyBudget ?? 0,
});

export const jobs = Object.freeze([
  job('plan-audit', 'Canonical test plan audit', ['node','scripts/test-plan-audit.mjs'], { tags: ['static','audit'] }),
  job('codebase-audit', 'Testing codebase global audit', ['node','scripts/testing-codebase-audit.mjs'], { deps: ['plan-audit'], tags: ['static','audit'] }),
  job('preflight', 'Preflight', ['node','scripts/test-harness-audit.mjs'], { tags: ['static','audit'] }),
  job('artifact-audit', 'Release artifact hygiene', ['node','scripts/release-artifact-audit.mjs'], { deps: ['preflight'], tags: ['static','audit'] }),
  job('surface', 'Feature surface inventory', ['npm','run','test:surface'], { tags: ['static'] }),
  job('dev-auth-config', 'Development auth config contract', ['npm','run','test:dev-auth-config'], { tags: ['static','auth'] }),
  job('testing-lifecycle', 'Testing lifecycle audit', ['npm','run','test:testing-lifecycle'], { tags: ['static','audit'] }),
  job('performance-refactor', 'Performance/refactor static audit', ['npm','run','test:performance-refactor-audit'], { tags: ['static','audit'] }),
  job('typecheck', 'TypeScript', ['npm','run','typecheck'], { tags: ['static','code'], resources: [RESOURCE.CODE_GATE] }),
  job('lint', 'ESLint', ['npm','run','lint'], { tags: ['static','code'], resources: [RESOURCE.CODE_GATE] }),
  job('deterministic', 'Deterministic tests + coverage', ['npm','run','test:deterministic'], { tags: ['runtime','unit'], resources: [RESOURCE.CODE_GATE] }),
  job('failure', 'Failure injection', ['npm','run','test:failure'], { tags: ['runtime','negative'] }),
  job('property', 'Property tests', ['npm','run','test:property'], { tags: ['runtime','property'] }),
  job('race', 'Race/concurrency tests', ['npm','run','test:race'], { tags: ['runtime','concurrency'] }),
  job('mutation', 'Mutation smoke', ['npm','run','test:mutation-smoke'], { tags: ['runtime','mutation'] }),
  job('a11y-contract', 'Interactive accessibility contract', ['npm','run','test:a11y:contract'], { tags: ['static','a11y'] }),
  job('report-search-audit', 'Report search architecture audit', ['node','scripts/report-search-audit.mjs'], { tags: ['static','search'] }),
  job('dependency-hygiene', 'Dependency hygiene', ['npm','run','test:dependency-hygiene'], { deps: ['preflight'], tags: ['static','security'] }),

  job('fixture', 'D1 fixture preparation', ['node','scripts/test-db-fixture.mjs','--reset'], {
    phase: 'prepare', resources: [RESOURCE.D1_WRITE], timeoutMs: 180000, tags: ['prepare','d1']
  }),
  job('perf-report', 'Performance report preparation', ['node','scripts/performance-report-maintenance.mjs'], {
    phase: 'prepare', resources: [RESOURCE.PERFORMANCE], timeoutMs: 30000, tags: ['prepare','performance']
  }),
  job('build', 'Cloudflare production build + preview smoke', ['npm','run','test:cloudflare-preview'], {
    phase: 'prepare', deps: ['typecheck','fixture'], resources: [RESOURCE.D1_WRITE], timeoutMs: 600000, tags: ['prepare','build','d1']
  }),

  job('frontend-integration', 'Frontend integration', ['npm','run','test:frontend:integration'], { phase: 'foundation', deps: ['fixture'], resources: [RESOURCE.SERVER_READ, RESOURCE.D1_READ], tags: ['foundation','http-read'] }),
  job('frontend-experience', 'Frontend experience', ['npm','run','test:frontend:experience'], { phase: 'foundation', deps: ['fixture'], resources: [RESOURCE.SERVER_READ, RESOURCE.D1_READ], tags: ['foundation','http-read'] }),
  job('frontend-tables', 'Frontend tables', ['npm','run','test:frontend:tables'], { phase: 'foundation', deps: ['fixture'], resources: [RESOURCE.SERVER_READ, RESOURCE.D1_READ], tags: ['foundation','http-read'] }),
  job('frontend-hydration', 'Frontend hydration', ['npm','run','test:frontend:hydration'], { phase: 'foundation', deps: ['fixture'], resources: [RESOURCE.SERVER_READ, RESOURCE.D1_READ], tags: ['foundation','http-read'] }),
  job('dev-auth-environment', 'Dev auth environment', ['npm','run','test:dev-auth-environment'], { phase: 'foundation', deps: ['fixture'], tags: ['foundation'] }),
  job('dev-auth-contract', 'Dev auth contract', ['npm','run','test:dev-auth-contract'], { phase: 'foundation', deps: ['fixture'], tags: ['foundation'] }),
  job('backend-static', 'Backend static audit', ['npm','run','test:backend:static'], { phase: 'foundation', deps: ['fixture'], tags: ['foundation'] }),
  job('test-harness-audit', 'Test harness audit', ['npm','run','test:test-harness'], { phase: 'foundation', deps: ['fixture'], tags: ['foundation'] }),
  job('e2e-session-audit', 'E2E session lifecycle audit', ['npm','run','test:e2e:session-lifecycle'], { phase: 'foundation', deps: ['fixture'], tags: ['foundation','session'] }),
  job('backend-scale', 'Backend scale audit', ['npm','run','test:backend:scale-audit'], { phase: 'foundation', deps: ['fixture'], tags: ['foundation'] }),
  job('security', 'Security + schema/index guard', ['npm','run','test:security:prepared'], { phase: 'db', deps: ['fixture'], resources: [RESOURCE.D1_WRITE], timeoutMs: 360000, tags: ['db','security'] }),
  job('schema', 'Schema integrity', ['npm','run','test:schema'], { phase: 'db-read', deps: ['fixture'], resources: [RESOURCE.D1_READ], timeoutMs: 360000, tags: ['db','readonly'] }),
  job('db-plans', 'DB query plans', ['npm','run','test:db:plans'], { phase: 'db-read', deps: ['fixture'], resources: [RESOURCE.D1_READ], timeoutMs: 360000, tags: ['db','readonly'] }),

  job('local-auth-bootstrap', 'Local auth bootstrap', ['npm','run','test:local-auth-bootstrap'], { phase: 'stateful', deps: ['build'], resources: [RESOURCE.D1_WRITE, RESOURCE.SERVER], timeoutMs: 360000, tags: ['stateful','auth'] }),
  job('local-seed-idempotency', 'Local seed idempotency', ['npm','run','test:local-seed-idempotency'], { phase: 'stateful', deps: ['local-auth-bootstrap'], resources: [RESOURCE.D1_WRITE, RESOURCE.SERVER], timeoutMs: 360000, tags: ['stateful','seed'] }),
  job('local-seed-runtime', 'Local seed runtime', ['npm','run','test:local-seed-runtime'], { phase: 'stateful', deps: ['local-seed-idempotency'], resources: [RESOURCE.D1_WRITE, RESOURCE.SERVER], timeoutMs: 360000, tags: ['stateful','seed'] }),
  job('local-dev-bootstrap', 'Local dev bootstrap smoke', ['npm','run','test:local-dev-bootstrap-smoke'], { phase: 'http', deps: ['local-seed-runtime'], resources: [RESOURCE.SERVER], tags: ['http','auth'] }),
  job('backend-smoke', 'Backend smoke', ['npm','run','test:backend'], { phase: 'http', deps: ['local-dev-bootstrap'], resources: [RESOURCE.SERVER, RESOURCE.D1_WRITE], timeoutMs: 420000, tags: ['http','stateful'] }),
  job('backend-full-e2e', 'Backend full E2E', ['npm','run','test:backend:full'], { phase: 'http', deps: ['backend-smoke'], resources: [RESOURCE.SERVER, RESOURCE.D1_WRITE], timeoutMs: 420000, tags: ['http','stateful'] }),
  job('full-feature', 'Full-feature HTTP E2E', ['npm','run','test:full-feature'], { phase: 'http', deps: ['backend-full-e2e'], resources: [RESOURCE.SERVER, RESOURCE.D1_WRITE], timeoutMs: 420000, tags: ['http','stateful'] }),
  job('feature-matrix', 'Feature behavior matrix', ['npm','run','test:feature-matrix'], { phase: 'http', deps: ['full-feature'], resources: [RESOURCE.SERVER, RESOURCE.D1_WRITE], timeoutMs: 420000, tags: ['http','matrix','stateful'] }),
  job('negative', 'Negative/error feature matrix', ['npm','run','test:negative'], { phase: 'http', deps: ['feature-matrix'], resources: [RESOURCE.SERVER, RESOURCE.D1_WRITE], tags: ['http','negative'] }),
  job('failure-recovery', 'Failure/recovery feature matrix', ['npm','run','test:failure-recovery'], { phase: 'http', deps: ['negative'], resources: [RESOURCE.SERVER, RESOURCE.D1_WRITE], tags: ['http','recovery'] }),

  job('accessibility', 'Accessibility full journey', ['npm','run','test:accessibility'], { phase: 'browser', deps: ['failure-recovery'], resources: [RESOURCE.SERVER, RESOURCE.BROWSER], timeoutMs: 420000, retries: 1, retryOn: ['TIMEOUT','Target closed','detached','CDP_'], flakyBudget: 1, tags: ['browser','a11y'] }),
  job('visual', 'Visual integrity/regression', ['npm','run','test:visual'], { phase: 'browser', deps: ['accessibility'], resources: [RESOURCE.SERVER, RESOURCE.BROWSER], timeoutMs: 420000, retries: 1, retryOn: ['TIMEOUT','Target closed','detached'], flakyBudget: 1, tags: ['browser','visual'] }),
  job('browser-smoke', 'Browser smoke', ['npm','run','test:browser'], { phase: 'browser', deps: ['accessibility'], resources: [RESOURCE.SERVER, RESOURCE.BROWSER], timeoutMs: 420000, retries: 1, retryOn: ['TIMEOUT','Target closed','detached'], flakyBudget: 1, tags: ['browser','smoke'] }),
  job('browser-feature', 'Browser full-feature E2E', ['npm','run','test:full-browser'], { phase: 'browser', deps: ['accessibility'], resources: [RESOURCE.SERVER, RESOURCE.BROWSER], timeoutMs: 420000, retries: 1, retryOn: ['TIMEOUT','Target closed','detached'], flakyBudget: 1, tags: ['browser','e2e'] }),

  job('api-performance', 'Full API performance', ['npm','run','test:api-performance-full'], { phase: 'performance', deps: ['visual','browser-smoke','browser-feature'], resources: [RESOURCE.SERVER, RESOURCE.PERFORMANCE], timeoutMs: 600000, tags: ['performance','api'] }),
  job('load-realism', 'Realistic mixed-load performance', ['npm','run','test:load-realism'], { phase: 'performance', deps: ['api-performance'], resources: [RESOURCE.SERVER, RESOURCE.PERFORMANCE], timeoutMs: 600000, tags: ['performance','load'] }),
  job('performance-quality', 'Performance quality audit', ['npm','run','test:performance-quality'], { phase: 'performance', deps: ['api-performance','load-realism'], resources: [RESOURCE.PERFORMANCE], timeoutMs: 30000, tags: ['performance','quality'] }),
  job('performance-regression', 'Performance regression audit', ['npm','run','test:performance-regression'], { phase: 'performance', deps: ['performance-quality'], resources: [RESOURCE.PERFORMANCE], timeoutMs: 30000, tags: ['performance','regression'] }),
  job('client-performance', 'Client performance', ['npm','run','test:client-performance'], { phase: 'performance', deps: ['performance-regression'], resources: [RESOURCE.SERVER, RESOURCE.BROWSER, RESOURCE.PERFORMANCE], timeoutMs: 600000, retries: 1, retryOn: ['TIMEOUT','Target closed','detached'], flakyBudget: 1, tags: ['performance','browser','client'] }),
  job('production-like', 'Production-like runtime smoke', ['npm','run','test:production-like'], { phase: 'final', deps: ['client-performance'], resources: [RESOURCE.SERVER], tags: ['final','runtime'] }),
]);

export const phaseOrder = Object.freeze(['static','prepare','foundation','db','db-read','stateful','http','browser','performance','final']);

function withDependencyClosure(selected) {
  const byId = new Map(jobs.map((item) => [item.id, item]));
  const ids = new Set(selected.map((item) => item.id));
  const queue = [...ids];
  while (queue.length) {
    const id = queue.shift();
    for (const dep of byId.get(id)?.deps ?? []) {
      if (!ids.has(dep)) { ids.add(dep); queue.push(dep); }
    }
  }
  return jobs.filter((item) => ids.has(item.id));
}

export function selectJobs({ mode = 'full', tags = [], ids = [] } = {}) {
  const all = [...jobs];
  let selected;
  if (mode === 'fast') selected = all.filter((item) => item.phase === 'static' || item.tags.some((tag) => ['runtime','unit','property','concurrency','mutation'].includes(tag)));
  else if (mode === 'release' || mode === 'full') selected = all;
  else if (mode === 'browser') selected = all.filter((item) => item.tags.includes('browser'));
  else if (mode === 'performance') selected = all.filter((item) => item.tags.includes('performance'));
  else if (mode === 'affected') selected = ids.length ? all.filter((item) => ids.includes(item.id)) : all.filter((item) => item.phase === 'static');
  else if (tags.length) selected = all.filter((item) => item.tags.some((tag) => tags.includes(tag)));
  else selected = all;
  return withDependencyClosure(selected);
}

export function validatePlan(plan = jobs) {
  const errors = [];
  const ids = new Set();
  for (const item of plan) {
    if (!item?.id) errors.push('MISSING_ID');
    else if (ids.has(item.id)) errors.push(`DUPLICATE_ID:${item.id}`);
    else ids.add(item.id);
    if (!phaseOrder.includes(item.phase)) errors.push(`UNKNOWN_PHASE:${item.id}:${item.phase}`);
    if (!Array.isArray(item.deps) || !Array.isArray(item.resources) || !Array.isArray(item.tags)) errors.push(`MALFORMED_JOB:${item.id}`);
    if (item.retries > 0 && !item.retryOn?.length) errors.push(`RETRY_WITHOUT_CLASSIFIER:${item.id}`);
    if (item.flakyBudget < 0) errors.push(`NEGATIVE_FLAKY_BUDGET:${item.id}`);
    if (item.tags.includes('browser') && !item.resources.includes(RESOURCE.BROWSER)) errors.push(`BROWSER_RESOURCE_MISSING:${item.id}`);
    if (item.tags.includes('performance') && item.phase !== 'prepare' && !item.resources.includes(RESOURCE.PERFORMANCE)) errors.push(`PERFORMANCE_RESOURCE_MISSING:${item.id}`);
    if (item.phase === 'prepare' && item.id === 'fixture' && !item.resources.includes(RESOURCE.D1_WRITE)) errors.push('FIXTURE_D1_WRITE_RESOURCE_MISSING');
  }
  const byId = new Map(plan.map((item) => [item.id, item]));
  for (const item of plan) {
    for (const dep of item.deps) if (!byId.has(dep)) errors.push(`MISSING_DEP:${item.id}:${dep}`);
    if (item.id === item.deps.find((dep) => dep === item.id)) errors.push(`SELF_DEP:${item.id}`);
  }
  const visiting = new Set();
  const visited = new Set();
  const visit = (id, trail = []) => {
    if (visiting.has(id)) { errors.push(`CYCLE:${[...trail,id].join('>')}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dep of byId.get(id)?.deps ?? []) visit(dep, [...trail,id]);
    visiting.delete(id); visited.add(id);
  };
  for (const item of plan) visit(item.id);
  return errors;
}
