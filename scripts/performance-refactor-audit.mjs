import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const client = read("lib/client-api.ts");
const auth = read("lib/server/auth.ts");
const performance = read("scripts/http-performance.mjs");
const testHarness = read("scripts/test-one-command.mjs");
const { jobs, phaseOrder } = await import("./test-plan.mjs");

if (!phaseOrder.includes("performance")) throw new Error("PHASE_ORDER_CONTRACT_MISSING");
if (!client.includes('request<BootstrapApiPayload>("/api/bootstrap")')) throw new Error("BOOTSTRAP_CLIENT_PATH_MISSING");
if (!client.includes("const getInFlight = new Map")) throw new Error("CLIENT_GET_DEDUP_MISSING");
if (!client.includes("const CACHE_TTL_BY_PREFIX") || !client.includes("DEFAULT_GET_CACHE_TTL_MS")) throw new Error("CLIENT_READ_CACHE_MISSING");
if (!auth.includes("const sessionVerifyInFlight")) throw new Error("SESSION_VERIFY_DEDUP_MISSING");
if (!performance.includes("const stressRounds")) throw new Error("STRESS_ROUND_BUDGET_MISSING");
if (!performance.includes("for (const concurrency of normalConcurrencyLevels)")) throw new Error("STRESS_WARMUP_NOT_OPTIMIZED");
if (!testHarness.includes("LITTLEWINS_SKIP_DB_RESEED")) throw new Error("SHARED_FIXTURE_LIFECYCLE_MISSING");
for (const file of ["scripts/smoke-backend.mjs", "scripts/backend-e2e-test.mjs", "scripts/http-performance.mjs", "scripts/browser-smoke.mjs", "scripts/local-dev-bootstrap-smoke.mjs"]) {
  const text = read(file);
  if (!text.includes("LITTLEWINS_SHARED_SERVER_URL")) throw new Error(`SHARED_SERVER_REUSE_MISSING:${file}`);
}
if (!testHarness.includes('runReadyDag')) throw new Error('DAG_ORCHESTRATION_MISSING');
if (!fs.existsSync(path.join(root, "scripts", "full-feature-e2e.mjs"))) throw new Error("FULL_FEATURE_E2E_MISSING");
if (!fs.existsSync(path.join(root, "scripts", "interactive-a11y-contract-audit.mjs"))) throw new Error("A11Y_CONTRACT_AUDIT_MISSING");
if (!read("scripts/full-feature-e2e.mjs").includes("Full application-page smoke")) throw new Error("FULL_FEATURE_PAGE_SMOKE_MISSING");
if (!read("scripts/browser-full-feature.mjs").includes("BROWSER_SESSION_IDENTITY_MISMATCH")) throw new Error("BROWSER_SESSION_IDENTITY_VERIFICATION_MISSING");
if (!read("scripts/backend-e2e-test.mjs").includes("FULL BACKEND E2E: PASS")) throw new Error("BACKEND_E2E_BASELINE_MISSING");
if (!performance.includes("Number(process.env.PERF_ROUNDS || 5)")) throw new Error("PERF_DEFAULT_ROUNDS_NOT_REFINED");
const cdp = read("scripts/cdp-utils.mjs");
const serverAuth = read("lib/server/auth.ts");
if (!serverAuth.includes('const COOKIE_NAME = "littlewins-session"')) throw new Error("SESSION_COOKIE_CANONICAL_NAME_MISSING");
if (!cdp.includes("process.env.LITTLEWINS_SESSION_COOKIE_NAME || 'littlewins-session'")) throw new Error("CDP_SESSION_COOKIE_NAME_MISMATCH");
const staleCookieDefaultPattern = /process\.env\.LITTLEWINS_SESSION_COOKIE_NAME\s*\|\|\s*['"]session['"]/;
if (staleCookieDefaultPattern.test(cdp)) throw new Error("STALE_SESSION_COOKIE_DEFAULT_PRESENT");
if (!fs.existsSync(path.join(root, "audit", "performance-baseline.json"))) throw new Error("PERF_BASELINE_MISSING");
if (!testHarness.includes("validatePlan(jobs)")) throw new Error("CANONICAL_TEST_PLAN_ORCHESTRATION_MISSING");
if (!testHarness.includes("runReadyDag")) throw new Error("DAG_ORCHESTRATION_MISSING");
if (!testHarness.includes("activeResources")) throw new Error("RESOURCE_LOCK_ORCHESTRATION_MISSING");
if (!testHarness.includes("--fast") || !testHarness.includes("--affected")) throw new Error("TEST_MODE_ROUTING_MISSING");
if (!fs.existsSync(path.join(root, "scripts", "performance-regression-audit.mjs"))) throw new Error("PERF_REGRESSION_AUDIT_MISSING");
if (!jobs.some((job) => job.id === "performance-regression")) throw new Error("PERF_REGRESSION_JOB_MISSING");
if (!testHarness.includes("--release")) throw new Error("RELEASE_TEST_MODE_MISSING");
if (!fs.existsSync(path.join(root, "scripts", "test-flaky.mjs"))) throw new Error("FLAKY_RUNNER_MISSING");

const markdown = [];
const executableRoots = ["app", "components", "features", "lib", "scripts", "tests"];
function walkExecutableTree(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".wrangler") continue;
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) walkExecutableTree(absolute);
    else if (entry.name.endsWith(".md")) markdown.push(path.relative(root, absolute));
  }
}
for (const dir of executableRoots) walkExecutableTree(path.join(root, dir));
if (markdown.length) throw new Error(`MARKDOWN_FILES_PRESENT:${markdown.join(",")}`);

console.log("[littlewins] Performance/refactor static audit: PASS");
