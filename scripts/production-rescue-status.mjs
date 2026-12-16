import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
const root=process.cwd(), config="wrangler.production.toml", database="littlewins-db", expectedDatabaseId="02825d94-337c-41a0-8091-9a278f4ea3c2";
const wrangler=resolve(root,"node_modules",".bin",process.platform==="win32"?"wrangler.cmd":"wrangler");
if(!fs.existsSync(wrangler)) throw new Error("Local Wrangler binary not found. Run npm install first.");
const text=fs.readFileSync(resolve(root,config),"utf8");
if(text.match(/database_name\s*=\s*"([^"]+)"/)?.[1]!==database) throw new Error("PRODUCTION_DATABASE_NAME_MISMATCH");
if(text.match(/database_id\s*=\s*"([^"]+)"/)?.[1]!==expectedDatabaseId) throw new Error("PRODUCTION_DATABASE_ID_MISMATCH");
function query(sql){
  let last;
  for(let i=0;i<5;i++) try{return execFileSync(wrangler,["d1","execute",database,"--remote","--yes","--config",config,"--command",sql,"--json"],{cwd:root,encoding:"utf8",stdio:["ignore","pipe","pipe"],maxBuffer:16*1024*1024,timeout:90000});}
  catch(e){last=e;const s=[e?.stdout,e?.stderr,e?.message].filter(Boolean).join(" ");if(!/(7500|internal error|overloaded|timeout)/i.test(s)||i===4)throw e;Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,500*(2**i));}
  throw last;
}
const sql="SELECT type,name,tbl_name FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE 'd1_%' AND name NOT LIKE '_cf_%' ORDER BY type,name;";
let p;try{const r=query(sql).trim();let parsed;try{parsed=JSON.parse(r)}catch{const a=r.indexOf("["),b=r.lastIndexOf("]");if(a<0||b<=a)throw new Error("No JSON array found");parsed=JSON.parse(r.slice(a,b+1));}p=parsed;}catch(e){throw new Error(`Production schema status query failed: ${e.message}`,{cause:e});}
const rows=(Array.isArray(p)?p:[p]).flatMap(x=>x?.results??x?.result?.results??[]);const counts={triggers:0,views:0,virtual:0,tables:0,indexes:0};
for(const r of rows){if(r.type==="trigger")counts.triggers++;else if(r.type==="view")counts.views++;else if(r.type==="index")counts.indexes++;else if(r.type==="table")counts.tables++;}
console.log(`[littlewins] Production rescue status: PASS`);console.log(`[littlewins] Target: ${database} (${expectedDatabaseId})`);console.log(`[littlewins] Objects: ${JSON.stringify(counts)}`);
