import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const required = [
  "components/reports/reports-page.tsx",
  "components/role/role-dashboard.tsx",
  "components/simulation/simulation-provider.tsx",
  "lib/client-api.ts",
  "app/globals.css",
];

for (const relative of required) {
  if (!fs.existsSync(path.join(root, relative))) throw new Error(`FRONTEND_FILE_MISSING:${relative}`);
}

const reports = fs.readFileSync(path.join(root, "components/reports/reports-page.tsx"), "utf8");
if (!reports.includes("listReportsPage")) throw new Error("REPORTS_API_PAGINATION_MISSING");
if (!reports.includes("searchReports")) throw new Error("REPORTS_API_SEARCH_MISSING");
if (reports.includes("setLoadingPage(true)")) throw new Error("REPORTS_SYNC_SETSTATE_EFFECT_REGRESSION");

const dashboard = fs.readFileSync(path.join(root, "components/role/role-dashboard.tsx"), "utf8");
if (!dashboard.includes("current_month_reports")) throw new Error("DASHBOARD_SERVER_METRIC_MISSING");
if (!dashboard.includes("<LoadingState")) throw new Error("DASHBOARD_LOADING_STATE_MISSING");

const api = fs.readFileSync(path.join(root, "lib/client-api.ts"), "utf8");
if (!api.includes("AbortSignal.any")) throw new Error("CLIENT_REQUEST_ABORT_MISSING");

console.log("[littlewins] Frontend experience audit: PASS");

const devAuthConfig = fs.readFileSync(path.join(root, "scripts/dev-auth-config.mjs"), "utf8");
const loginData = fs.readFileSync(path.join(root, "features/auth/data/login-data.ts"), "utf8");
if (!devAuthConfig.includes("DEV_DEMO_PASSWORD") || !devAuthConfig.includes("DEV_PASSWORD_HASH")) {
  throw new Error("DEV_DEMO_ACCOUNT_CONTRACT_MISSING");
}
if (loginData.includes('password: "password"')) {
  throw new Error("PRODUCTION_CLIENT_DEMO_PASSWORD_EXPOSURE");
}
