import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const stateDir = resolve(root, ".wrangler/state/v3/d1");
const marker = resolve(root, ".wrangler/littlewins-test-fixture-ready");

if (process.env.LITTLEWINS_TEST_DB_READY !== "1") {
  throw new Error("PREPARED_SECURITY_SUITE_REQUIRES_LITTLEWINS_TEST_DB_READY");
}
if (process.env.LITTLEWINS_SHARED_FIXTURE !== "1") {
  throw new Error("PREPARED_SECURITY_SUITE_REQUIRES_SHARED_FIXTURE");
}
if (!existsSync(stateDir) || !existsSync(marker)) {
  throw new Error("PREPARED_SECURITY_SUITE_REQUIRES_CANONICAL_LOCAL_D1_FIXTURE");
}

console.log("[littlewins] Prepared local-only D1 fixture contract: PASS — shared test fixture exists; no reset requested.");
