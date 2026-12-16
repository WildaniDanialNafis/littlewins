import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { startChromium, createCdp, navigate, waitForExpression, replaceSessionCookie } from './cdp-utils.mjs';

const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('CLIENT_PERFORMANCE_REQUIRES_SHARED_SERVER');

const json = async (url, init = {}) => {
  const response = await fetch(`${base}${url}`, init);
  const type = response.headers.get('content-type') ?? '';
  if (!type.includes('application/json')) throw new Error(`NON_JSON:${response.status}:${url}`);
  return { response, payload: await response.json() };
};

const cookieFrom = (response) => {
  const values = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [response.headers.get('set-cookie')].filter(Boolean);
  const match = (values[0] ?? '').match(/([^=;]+=[^;]+)/);
  if (!match) throw new Error('COOKIE_MISSING');
  return match[1];
};

const login = async (username) => {
  const result = await json('/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password: 'password' }),
  });
  if (result.response.status !== 200) throw new Error(`LOGIN_FAILED:${username}:${result.response.status}`);
  return cookieFrom(result.response);
};

const browser = await startChromium();
const cdp = await createCdp(browser.pageWsUrl);
const roles = {
  admin: await login('wildani'),
  teacher: await login('laila'),
  student: await login('azka'),
};
const pages = [
  { route: '/', role: null },
  { route: '/login', role: null },
  { route: '/admin/dashboard', role: 'admin' },
  { route: '/teacher/dashboard', role: 'teacher' },
  { route: '/student/dashboard', role: 'student' },
];
const warmupRounds = Math.max(1, Number(process.env.CLIENT_PERF_WARMUP || 1));
const measuredRounds = Math.max(2, Number(process.env.CLIENT_PERF_ROUNDS || 3));
const results = [];
const percentile = (xs, p) => {
  const sorted = [...xs].sort((a, b) => a - b);
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))];
};
const metricExpression = `JSON.stringify((()=>{\
 const n=performance.getEntriesByType('navigation')[0];\
 const paint=performance.getEntriesByType('paint');\
 const resources=performance.getEntriesByType('resource');\
 const js=resources.filter(r=>r.initiatorType==='script');\
 const css=resources.filter(r=>r.initiatorType==='link'||r.initiatorType==='css');\
 const lcp=performance.getEntriesByType('largest-contentful-paint');\
 return {url:location.pathname,ttfb:n?n.responseStart-n.requestStart:0,domInteractive:n?n.domInteractive-n.startTime:0,domContentLoaded:n?n.domContentLoadedEventEnd-n.startTime:0,load:n?n.loadEventEnd-n.startTime:0,fcp:paint.find(x=>x.name==='first-contentful-paint')?.startTime||0,lcp:lcp.at(-1)?.startTime||0,cls:performance.getEntriesByType('layout-shift').filter(x=>!x.hadRecentInput).reduce((a,x)=>a+x.value,0),resources:resources.length,jsResources:js.length,cssResources:css.length,transferBytes:resources.reduce((a,r)=>a+(r.transferSize||0),0),encodedBytes:resources.reduce((a,r)=>a+(r.encodedBodySize||0),0),jsTransferBytes:js.reduce((a,r)=>a+(r.transferSize||0),0),cssTransferBytes:css.reduce((a,r)=>a+(r.transferSize||0),0)};\
})())`;

const setSession = async (cookie) => replaceSessionCookie(cdp, cookie);

try {
  await cdp.send('Network.enable');
  for (const spec of pages) {
    await setSession(spec.role ? roles[spec.role] : null);
    for (let round = 0; round < warmupRounds + measuredRounds; round += 1) {
      const navStart = performance.now();
      await navigate(cdp, `${base}${spec.route}`);
      const navMs = Math.round(performance.now() - navStart);
      const parsed = JSON.parse(await waitForExpression(cdp, metricExpression, 15000));
      if (parsed.url !== spec.route) throw new Error(`CLIENT_PERF_ROUTE_REDIRECT:${spec.route}:${parsed.url}`);
      if (round >= warmupRounds) results.push({ route: spec.route, role: spec.role ?? 'public', round: round - warmupRounds + 1, navMs, ...parsed });
    }
  }

  const byRoute = Object.fromEntries(pages.map((spec) => {
    const rows = results.filter((x) => x.route === spec.route);
    const nav = rows.map((x) => x.navMs); const ttfb = rows.map((x) => x.ttfb);
    const fcp = rows.map((x) => x.fcp).filter((x) => x > 0); const lcp = rows.map((x) => x.lcp).filter((x) => x > 0);
    const lcpMetric = lcp.length ? lcp : fcp; const cls = rows.map((x) => x.cls);
    return [spec.route, {
      role: spec.role ?? 'public', samples: rows.length,
      navP50Ms: Math.round(percentile(nav, .5)), navP95Ms: Math.round(percentile(nav, .95)),
      ttfbP50Ms: Math.round(percentile(ttfb, .5)), ttfbP95Ms: Math.round(percentile(ttfb, .95)),
      fcpP50Ms: Math.round(percentile(fcp, .5)), fcpP95Ms: Math.round(percentile(fcp, .95)),
      lcpP50Ms: Math.round(percentile(lcpMetric, .5)), lcpP95Ms: Math.round(percentile(lcpMetric, .95)),
      clsP95: Number(percentile(cls, .95).toFixed(4)),
      avgResources: Math.round(rows.reduce((a, x) => a + x.resources, 0) / rows.length),
      avgTransferKiB: Math.round(rows.reduce((a, x) => a + x.transferBytes, 0) / rows.length / 1024),
      avgJsTransferKiB: Math.round(rows.reduce((a, x) => a + x.jsTransferBytes, 0) / rows.length / 1024),
      avgCssTransferKiB: Math.round(rows.reduce((a, x) => a + x.cssTransferBytes, 0) / rows.length / 1024),
    }];
  }));

  const budgets = { navigationP95Ms: 1500, ttfbP95Ms: 800, fcpP95Ms: 1800, lcpP95Ms: 2500, clsP95: 0.1, maxTransferKiB: 1024 };
  const failures = Object.entries(byRoute).filter(([, x]) => x.navP95Ms > budgets.navigationP95Ms || x.ttfbP95Ms > budgets.ttfbP95Ms || x.fcpP95Ms > budgets.fcpP95Ms || x.lcpP95Ms > budgets.lcpP95Ms || x.clsP95 > budgets.clsP95 || x.avgTransferKiB > budgets.maxTransferKiB);
  const report = { timestamp: new Date().toISOString(), base, browser: browser.chromium, pages, warmupRounds, measuredRounds, samples: results.length, budgets, byRoute, samplesDetail: results };
  mkdirSync(join(process.cwd(), 'audit', 'client-performance'), { recursive: true });
  writeFileSync(join(process.cwd(), 'audit', 'client-performance', `client-${Date.now()}.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (failures.length) throw new Error(`CLIENT_PERFORMANCE_BUDGET_FAILURE:${failures.map(([route]) => route).join(',')}`);
  console.log(`[CLIENT-PERF] PASS — ${pages.length} authenticated/public routes × ${measuredRounds} measured samples; route integrity, navigation, TTFB, FCP/LCP, CLS and transfer budgets are within bounds.`);
} finally {
  cdp.close();
  browser.kill();
}
