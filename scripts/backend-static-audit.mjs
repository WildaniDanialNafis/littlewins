import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const roots = ["app", "lib"];
const extensions = new Set([".ts", ".tsx"]);

const SKIP_DIRS = new Set(["node_modules", ".next", ".wrangler", ".open-next"]);
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) out.push(...walk(join(dir, entry.name)));
      continue;
    }
    if (extensions.has(entry.name.slice(entry.name.lastIndexOf(".")))) out.push(join(dir, entry.name));
  }
  return out;
}

const files = roots.flatMap(walk);
const violations = [];
const cache = new Map();
const readCached = (file) => cache.has(file) ? cache.get(file) : cache.set(file, readFileSync(file, "utf8")).get(file);
const e2ePath = "scripts/backend-e2e-test.mjs";
const e2eText = readFileSync(e2ePath, "utf8");
if (/report\.understanding\b/.test(e2eText)) {
  violations.push("E2E report field alias mismatch: use activity.rating_understanding");
}
if (/report\.materials\.length|(?:activitiesOnly|materialsOnly)\.data\.materials\.length/.test(e2eText)) {
  violations.push("E2E aggregate contract is stale: materials must be asserted under each activity");
}
if (!e2eText.includes('from "./report-aggregate-contract.mjs"')) {
  violations.push("E2E report aggregate contract helper import missing");
}
const aggregateContract = readFileSync("scripts/report-aggregate-contract.mjs", "utf8");
for (const contractToken of ["countReportMaterials", "assertReportChildCounts", "RETIRED_TOP_LEVEL_MATERIALS_FIELD"]) {
  if (!aggregateContract.includes(contractToken)) violations.push(`E2E aggregate helper guard missing: ${contractToken}`);
}
for (const contractToken of ["ACTIVITY_TREE_UPDATE", "NULLABLE_UPDATE_FAILED"]) {
  if (!e2eText.includes(contractToken)) violations.push(`E2E aggregate contract guard missing: ${contractToken}`);
}
const aggregateTests = readFileSync("tests/unit/report-aggregate-contract.test.mjs", "utf8");
if (!aggregateTests.includes("rejects the retired top-level materials property") || !aggregateTests.includes("missing per-activity materials")) {
  violations.push("REPORT_AGGREGATE_UNIT_REGRESSION_COVERAGE_MISSING");
}
for (const file of files) {
  const text = readCached(file);
  const patterns = [
    /(?:createStudent|createTutor|createReport)\(getDb\(\)/g,
    /(?:updateStudent|updateTutor|deleteStudent|deleteTutor|createClass|updateClass|deleteClass|createProgram|updateProgram|deleteProgram)\(getDb\(\)/g,
  ];
  for (const pattern of patterns) {
    if (pattern.test(text)) violations.push(`${file}: un-awaited getDb()`);
  }
}

const tutorRepo = readCached(join("lib", "db", "repositories", "tutors.ts"));
const studentRepo = readCached(join("lib", "db", "repositories", "students.ts"));
for (const [name, text] of [['tutors', tutorRepo], ['students', studentRepo]]) {
  const createBlock = text.match(/export async function create(?:Tutor|Student)[\s\S]*?\n}\n/);
  if (!createBlock?.[0] || !/const \[passwordHash\]/.test(createBlock[0]) || !/passwordHash,/.test(createBlock[0])) {
    violations.push(`${name}: create account password hash optimization/contract is incomplete`);
  }
}
if (tutorRepo.includes('await ensureUsernameAvailable(db, nextUsername, id);\n  const nextActive')) {
  violations.push('tutors: duplicate username check optimization missing guard');
}
if (studentRepo.includes('await ensureUsernameAvailable(db, nextUsername, id);\n\n  const nextActive')) {
  violations.push('students: duplicate username check optimization missing guard');
}

if (violations.length) throw new Error(violations.join("\n"));
console.log("[littlewins] Backend static async-DB audit: PASS");

const searchRoute = readFileSync('app/api/reports/search/route.ts', 'utf8');
for (const field of ['r.student_id', 'r.teacher_id', 'r.class_id', 'r.program_id']) {
  if (!searchRoute.includes(field)) throw new Error(`SEARCH_RESPONSE_SCOPE_FIELD_MISSING:${field}`);
}
if (!searchRoute.includes('reports_search MATCH ?')) throw new Error('REPORT_SEARCH_FTS_PRIMARY_PATH_MISSING');
if (!searchRoute.includes('MAX_QUERY_CHARS = 120')) throw new Error('REPORT_SEARCH_QUERY_BOUND_MISSING');
