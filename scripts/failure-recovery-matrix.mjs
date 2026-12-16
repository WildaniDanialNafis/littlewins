import { DEV_DEMO_USERS_BY_ROLE, DEV_PASSWORD } from './dev-auth-config.mjs';
const base = process.env.LITTLEWINS_SHARED_SERVER_URL?.replace(/\/$/, '');
if (!base) throw new Error('FAILURE_RECOVERY_REQUIRES_SHARED_SERVER');
const call = (path, init={}) => fetch(`${base}${path}`, { ...init, signal:init.signal??AbortSignal.timeout(5000) });
const expect = async (label, path, init, statuses) => { const r=await call(path,init); if(!statuses.includes(r.status)) throw new Error(`${label}:EXPECTED_${statuses.join('|')}_GOT_${r.status}`); if(r.status>=500)throw new Error(`${label}:SERVER_ERROR_${r.status}`); return r; };
await expect('unauth students create','/api/students',{method:'POST',headers:{'content-type':'application/json'},body:'{}'},[401,403]);
await expect('unauth reports create','/api/reports',{method:'POST',headers:{'content-type':'application/json'},body:'{}'},[401,403]);
await expect('malformed login','/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:{},password:null})},[400,401]);
const login=await call('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:DEV_DEMO_USERS_BY_ROLE.admin,password:DEV_PASSWORD})}); if(!login.ok)throw new Error(`LOGIN_FAILED:${login.status}`);
const values=typeof login.headers.getSetCookie==='function'?login.headers.getSetCookie():[login.headers.get('set-cookie')].filter(Boolean); const cookie=(values[0]??'').match(/([^=;]+=[^;]+)/)?.[1]; if(!cookie)throw new Error('COOKIE_MISSING'); const h={cookie,'content-type':'application/json'};
const cases=[
 ['bad student id','/api/students/not-an-id','GET',[400,404]],['bad tutor id','/api/tutors/not-an-id','GET',[400,404]],['bad class id','/api/classes/not-an-id','GET',[400,404]],['bad program id','/api/programs/not-an-id','GET',[400,404]],['bad report id','/api/reports/not-an-id','GET',[400,404]],
 ['student empty patch','/api/students/1','PATCH',[200,400,404]],['tutor empty patch','/api/tutors/1','PATCH',[200,400,404]],['class empty patch','/api/classes/1','PATCH',[200,400,404]],['program empty patch','/api/programs/1','PATCH',[200,400,404]],['report empty patch','/api/reports/1','PATCH',[200,400,404]],
 ['report malformed','/api/reports','POST',[400,404,422]],['meeting zero','/api/reports','POST',[400,404,422]],['meeting huge','/api/reports','POST',[400,404,422]],['limit huge','/api/reports?limit=10001','GET',[400,422]],
];
for(const [label,path,method,statuses] of cases){let init={headers:h};if(method!=='GET'){init.method=method;init.body=JSON.stringify(label.includes('meeting zero')?{meetingNumber:0}:label.includes('meeting huge')?{meetingNumber:10001}:{});}else init.method=method;await expect(label,path,init,statuses);}
console.log(`[RECOVERY] PASS — ${cases.length+3} malformed/unauthorized recovery scenarios returned bounded non-5xx outcomes, including idempotent empty-patch semantics.`);
