
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { migrate } from '../../src/database/migrate.ts';
import { grantManagedLeadRuntime } from './lead-role-grants.ts';
import { testClusterDir } from './database-target-guard.ts';

const root=resolve(testClusterDir,'..');
const kind=process.argv[2];
assert.ok(kind==='dev'||kind==='test');
const port=kind==='dev'?55431:55432;
const name='superez_'+kind+'_admin_leads_runtime';
const db='superez_lead_'+kind;
const role='superez_'+kind+'_migrator';
const file=await readFile(resolve(root,kind+'.env'),'utf8');
const urls=Object.fromEntries(file.trim().split(/\r?\n/).map(line=>line.split('=',2)));
const u=new URL(urls.INTEGRATION_MIGRATION_URL);
assert.deepEqual([u.protocol,u.hostname,u.port,u.pathname,u.username,u.search,u.hash],['postgresql:','127.0.0.1',String(port),'/'+db,role,'','']);
const dir=resolve(root,kind+'-data');
const [,marker,started,markerPort]=(await readFile(resolve(dir,'postmaster.pid'),'utf8')).split(/\r?\n/);
assert.equal(resolve(marker).toLowerCase(),dir.toLowerCase());assert.equal(Number(markerPort),port);
const bootstrap='superez_'+kind+'_bootstrap',password=(await readFile(resolve(root,kind+'-bootstrap.pw'),'utf8')).trim();
const control=new pg.Client({host:'127.0.0.1',port,database:'postgres',user:bootstrap,password,connectionTimeoutMillis:2000});
const owner=new pg.Pool({connectionString:u.href,connectionTimeoutMillis:2000});
let check:pg.Pool|undefined;
await control.connect();
try {
  const {rows:[server]}=await control.query(`SELECT current_user AS role,current_database() AS db,current_setting('data_directory') AS dir,
    host(inet_server_addr()) AS host,inet_server_port() AS port,current_setting('server_version') AS version,
    floor(extract(epoch from pg_postmaster_start_time()))::text AS started`);
  assert.deepEqual([server.role,server.db,server.host,server.port],[bootstrap,'postgres','127.0.0.1',port]);
  assert.ok(resolve(server.dir).toLowerCase()===dir.toLowerCase()&&server.version.startsWith('17.12')&&Math.abs(Number(server.started)-Number(started))<=2);
  const {rows:[original]}=await owner.query("SELECT current_database() AS db,current_user AS role,host(inet_server_addr()) AS host,inet_server_port() AS port");
  assert.deepEqual(original,{db,role,host:'127.0.0.1',port});
  const {rows:[existing]}=await control.query('SELECT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=$1) AS found',[name]);
  assert.equal(existing.found,false);
  const {rows:[orphan]}=await owner.query(`SELECT count(*)::int AS count FROM superez_leads.leads l
    WHERE assignee_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM superez_admin.employees e WHERE e.id=l.assignee_id)`);
  assert.equal(orphan.count,0);
  const applied=await migrate(owner);
  const expected=['003_lead_management_state.sql','004_lead_management_history.sql','005_lead_management_indexes.sql','006_internal_notifications.sql','007_product_catalog.sql','008_catalog_admin_drafts.sql','009_catalog_admin_inventory.sql','010_catalog_source_review.sql','011_catalog_editor_content.sql','012_catalog_admin_publish.sql','013_catalog_tour_editor_read.sql','014_catalog_private_tour_finance.sql','015_private_tour_pricing.sql','016_catalog_media_captions.sql','017_shared_media.sql','018_shared_product_media_v2.sql','019_shared_product_rich_content.sql','020_private_tour_draft_media.sql','021_private_tour_classification.sql','022_private_tour_content_write.sql','023_private_tour_itinerary.sql','024_public_private_tour_pricing.sql','025_catalog_hoi_an_secondary.sql'];
  assert.deepEqual(applied,expected.slice(expected.length-applied.length));
  assert.deepEqual(await migrate(owner),[]);
  const secret=randomBytes(32).toString('hex');
  await control.query("CREATE ROLE "+name+" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD '"+secret+"'");
  await control.query('GRANT CONNECT ON DATABASE '+db+' TO '+name);
  await grantManagedLeadRuntime(owner,name);
  const leadUrl='postgresql://'+name+':'+secret+'@127.0.0.1:'+port+'/'+db;
  check=new pg.Pool({connectionString:leadUrl,connectionTimeoutMillis:2000});
  const {rows:[privileges]}=await check.query(`SELECT current_database() AS db,current_user AS role,
    has_column_privilege('superez_admin.employees','password_hash','SELECT') AS read_password,
    has_table_privilege('superez_leads.leads','DELETE') AS delete_lead,
    has_table_privilege('superez_admin.lead_security_audit','INSERT') AS insert_audit,
    has_table_privilege('superez_admin.lead_security_audit','DELETE') AS delete_audit`);
  assert.deepEqual(privileges,{db,role:name,read_password:false,delete_lead:false,insert_audit:true,delete_audit:false});
  await writeFile(resolve(root,kind+'-managed.env'),[
    'ADMIN_ENABLED=true','ADMIN_LEADS_ENABLED=true','ADMIN_ORIGIN=http://127.0.0.1:4302','ADMIN_SECURITY_KEY='+randomBytes(32).toString('hex'),
    'ADMIN_LEADS_CURSOR_KEY='+randomBytes(32).toString('hex'),'ADMIN_LEADS_DATABASE_URL='+leadUrl,'DATABASE_URL='+urls.INTEGRATION_DATABASE_URL,
  ].join('\n')+'\n',{flag:'wx'});
  console.log(JSON.stringify({kind,db,port,applied,privileges}));
} finally {await Promise.all([owner.end(),check?.end()]);await control.end();}
