import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { testClusterDir } from './database-target-guard.ts';

const root=resolve(testClusterDir,'..');
const mode=process.argv[2];
assert.ok(mode==='baseline'||mode==='compare'||mode==='compare-additive');
const output=resolve(root,'lead-b-protected-snapshot.json');
const results: Record<string,unknown>={};
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
for (const [kind,port] of [['dev','55431'],['test','55432']] as const) {
  const env=await readFile(resolve(root,kind+'.env'),'utf8');
  const line=env.split(/\r?\n/).find(l=>l.startsWith('INTEGRATION_MIGRATION_URL='));
  assert.ok(line);
  const u=new URL(line.slice('INTEGRATION_MIGRATION_URL='.length).trim());
  const db='superez_lead_'+kind;
  const role='superez_'+kind+'_migrator';
  assert.deepEqual([u.protocol,u.hostname,u.port,u.pathname,u.username,u.search,u.hash],
    ['postgresql:','127.0.0.1',port,'/'+db,role,'','']);
  const dir=resolve(root,kind+'-data');
  const [,path,start,p]=(await readFile(resolve(dir,'postmaster.pid'),'utf8')).split(/\r?\n/);
  assert.equal(resolve(path).toLowerCase(),dir.toLowerCase());assert.equal(p,port);
  assert.match(await readFile(resolve(dir,'pg_hba.conf'),'utf8'),/^host\s+all\s+all\s+127\.0\.0\.1\/32\s+scram-sha-256\s*$/m);
  const c=new pg.Client({connectionString:u.href,connectionTimeoutMillis:2000});await c.connect();
  try {
    await c.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const {rows:[r]}=await c.query(`SELECT current_user,current_database(),host(inet_server_addr()) AS host,
      inet_server_port()::text AS port,floor(extract(epoch from pg_postmaster_start_time()))::text AS start,
      current_setting('server_version') AS version,current_setting('TimeZone') AS timezone,current_setting('server_encoding') AS encoding,
      oid::text AS oid FROM pg_database WHERE datname=current_database()`);
    assert.deepEqual([r.current_user,r.current_database,r.host,r.port,r.timezone,r.encoding],[role,db,'127.0.0.1',port,'UTC','UTF8']);
    assert.ok(Math.abs(Number(r.start)-Number(start))<=2 && r.version.startsWith('17.12'));
    const {rows:tables}=await c.query("SELECT schemaname,tablename FROM pg_tables WHERE schemaname IN ('superez_leads','superez_admin') ORDER BY 1,2");
    const {rows:history}=await c.query('SELECT name,checksum FROM superez_leads.migration_history ORDER BY name');
    const original=['001_lead_foundation.sql','002_admin_identity.sql'];
    assert.deepEqual(history.map(x=>x.name),mode==='compare-additive'
      ? [...original,'003_lead_management_state.sql','004_lead_management_history.sql','005_lead_management_indexes.sql']:original);
    for(const x of history){
      const path=resolve(import.meta.dirname,'../../migrations',x.name);
      assert.equal(hash((await readFile(path,'utf8')).replaceAll('\r\n','\n')),x.checksum);
    }
    const inventory: Record<string,unknown>={};
    const counts: Record<string,number>={};
    for(const x of tables){
      assert.match(x.schemaname,/^superez_(leads|admin)$/);assert.match(x.tablename,/^[a-z_]+$/);
      const table=x.schemaname+'.'+x.tablename;
      if(mode==='compare-additive'&&['superez_admin.lead_notes','superez_admin.lead_security_audit'].includes(table))continue;
      const excluded=mode==='compare-additive'
        ? table==='superez_leads.leads'?['closure_previous_status','closed_at','closed_by','closure_explanation']
          :table==='superez_leads.lead_activity'?['metadata']:[]
        :[];
      const restrictHistory=mode==='compare-additive'&&table==='superez_leads.migration_history'?"WHERE t.name IN ('001_lead_foundation.sql','002_admin_identity.sql')":'';
      const {rows:[m]}=await c.query(`SELECT count(*)::int AS count, encode(sha256(convert_to(coalesce(string_agg(d,'|' ORDER BY d),''),'UTF8')),'hex') AS signature
        FROM (SELECT encode(sha256(convert_to((to_jsonb(t)-$1::text[])::text,'UTF8')),'hex') AS d FROM ${table} t ${restrictHistory}) s`,[excluded]);
      inventory[table]=m;counts[table]=m.count;
    }
    results[kind]={oid:r.oid,history:history.slice(0,2),inventory};
    console.log(JSON.stringify({kind,db,port,oid:r.oid,version:r.version,history,counts}));
    await c.query('ROLLBACK');
  } finally {await c.end();}
}
if(mode==='baseline')await writeFile(output,JSON.stringify(results),{flag:'wx'});
else assert.deepEqual(results,JSON.parse(await readFile(output,'utf8')));
console.log(mode==='baseline'?'Protected baseline recorded in ignored local runtime.':'Protected database identities, original migrations and pre-existing row fingerprints match.');
