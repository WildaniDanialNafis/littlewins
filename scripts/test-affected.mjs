import { execFileSync } from 'node:child_process';
import { jobs, phaseOrder } from './test-plan.mjs';

const runGit = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const changed = (() => {
  try {
    const current = runGit('diff','--name-only','HEAD').split('\n').filter(Boolean);
    return current.length ? current : runGit('diff','--name-only','HEAD~1','HEAD').split('\n').filter(Boolean);
  } catch {
    return [];
  }
})();

const classify = changed.join('\n');
const ids = new Set(['plan-audit','preflight','codebase-audit','surface','testing-lifecycle','performance-refactor','typecheck','lint','deterministic','failure','property','race','mutation','a11y-contract','fixture','perf-report','build']);
if (/^features\//m.test(classify) || /^lib\//m.test(classify) || /^app\//m.test(classify) || /^components\//m.test(classify)) {
  for (const job of jobs) if (['http','browser','performance','final'].includes(job.phase)) ids.add(job.id);
}
if (/^db\//m.test(classify) || /^migrations-production\//m.test(classify)) {
  for (const job of jobs) if (['db','db-read','stateful','http','performance'].includes(job.phase)) ids.add(job.id);
}
if (/^scripts\//m.test(classify) || /^tests\//m.test(classify)) {
  for (const job of jobs) if (job.tags.includes('static')) ids.add(job.id);
  for (const path of changed) for (const job of jobs) if (path.endsWith(`${job.id}.mjs`)) ids.add(job.id);
}
if (/package(-lock)?\.json$|next\.config|wrangler|open-next/i.test(classify)) for (const job of jobs) ids.add(job.id);

// Dependency closure: when a selected job depends on another job, include the prerequisite too.
const byId = new Map(jobs.map((job) => [job.id, job]));
const queue = [...ids];
while (queue.length) {
  const id = queue.shift();
  for (const dep of byId.get(id)?.deps ?? []) if (!ids.has(dep)) { ids.add(dep); queue.push(dep); }
}

if (!changed.length) for (const job of jobs) ids.add(job.id);
const selected = jobs.filter((job) => ids.has(job.id)).sort((a,b) => phaseOrder.indexOf(a.phase) - phaseOrder.indexOf(b.phase));
console.log(JSON.stringify({ mode: 'affected', changed, jobs: selected.map((job) => job.id) }, null, 2));
process.exitCode = selected.length ? 0 : 1;
