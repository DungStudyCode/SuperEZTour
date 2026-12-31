import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { migrate } from '../../src/database/migrate.ts';
import { roleFor, testClusterDir, verifyPool } from './database-target-guard.ts';

const root = resolve(testClusterDir,'..');
const [pid, dir, started, port] = (await readFile(resolve(testClusterDir,'postmaster.pid'),'utf8')).split(/\r?\n/);
assert.match(pid,/^[1-9]\d*$/);
assert.equal(resolve(dir).toLowerCase(),testClusterDir.toLowerCase());
assert.equal(port,'55432');
const password = (await readFile(resolve(root,'test-bootstrap.pw'),'utf8')).trim();
const control = new pg.Client({host:'127.0.0.1',port:55432,database:'postgres',user:'superez_test_bootstrap',password,connectionTimeoutMillis:2000});
const pools: pg.Pool[] = [];
await control.connect();
try {
  const {rows:[actual]} = await control.query(`SELECT current_user,current_database(),host(inet_server_addr()) AS host,
    inet_server_port() AS port,current_setting('data_directory') AS dir,current_setting('server_version') AS version,
    floor(extract(epoch from pg_postmaster_start_time()))::text AS start,(pg_control_system()).system_identifier::text AS system_id`);
  assert.deepEqual([actual.current_user,actual.current_database,actual.host,actual.port],['superez_test_bootstrap','postgres','127.0.0.1',55432]);
  assert.equal(resolve(actual.dir).toLowerCase(),testClusterDir.toLowerCase());
  assert.ok(actual.version.startsWith('17.12') && Math.abs(Number(actual.start)-Number(started))<=2);

  const execution = randomBytes(8).toString('hex');
  const record = { execution, database:'superez_it_03_3b_'+execution, oid:'', created:Date.now(), registration:randomBytes(16).toString('hex') };
  const roles = ['migrator','runtime','cleanup'] as const;
  const secret = new Map(roles.map(r => [r,randomBytes(32).toString('hex')]));
  const names = roles.map(r => roleFor(record,r));
  const collision = await control.query('SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname=$1) OR EXISTS(SELECT 1 FROM pg_roles WHERE rolname=ANY($2)) AS found',[record.database,names]);
  assert.equal(collision.rows[0].found,false);
  for (const role of roles) {
    const name=roleFor(record,role);
    await control.query("CREATE ROLE "+name+" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD '"+secret.get(role)+"'");
  }
  const migrator = roleFor(record,'migrator');
  const runtime = roleFor(record,'runtime');
  const cleanup = roleFor(record,'cleanup');
  await control.query('CREATE DATABASE '+record.database+' WITH OWNER '+migrator+' TEMPLATE template0');
  await control.query('REVOKE ALL ON DATABASE '+record.database+' FROM PUBLIC');
  await control.query('GRANT CONNECT ON DATABASE '+record.database+' TO '+runtime+','+cleanup);
  await control.query("COMMENT ON DATABASE "+record.database+" IS '"+record.registration+"'");
  record.oid = (await control.query('SELECT oid::text AS oid FROM pg_database WHERE datname=$1',[record.database])).rows[0].oid;
  const {rows:crossAccess} = await control.query(`SELECT rolname,has_database_privilege(rolname,'superez_lead_test','CONNECT') AS protected_connect,
    EXISTS(SELECT 1 FROM pg_auth_members WHERE member=pg_roles.oid) AS role_membership
    FROM pg_roles WHERE rolname=ANY($1)`,[names]);
  assert.ok(crossAccess.length===3 && crossAccess.every(row=>!row.protected_connect && !row.role_membership));

  process.env.SUPEREZ_DISPOSABLE_MODE='true';
  process.env.SUPEREZ_EXECUTION_ID=execution;
  const url = (role: typeof roles[number])=>'postgresql://'+roleFor(record,role)+':'+secret.get(role)+'@127.0.0.1:55432/'+record.database;
  const owner = new pg.Pool({connectionString:url('migrator'),connectionTimeoutMillis:2000});
  pools.push(owner);
  await verifyPool(owner,record,'migrator');
  const upgrade = process.argv.includes('--catalog-upgrade');
  const target = upgrade ? '006_internal_notifications.sql' : undefined;
  const migrations = await migrate(owner,target);
  const initial = ['001_lead_foundation.sql','002_admin_identity.sql'];
  const management = ['003_lead_management_state.sql','004_lead_management_history.sql','005_lead_management_indexes.sql','006_internal_notifications.sql','007_product_catalog.sql','008_catalog_admin_drafts.sql','009_catalog_admin_inventory.sql','010_catalog_source_review.sql','011_catalog_editor_content.sql','012_catalog_admin_publish.sql','013_catalog_tour_editor_read.sql','014_catalog_private_tour_finance.sql','015_private_tour_pricing.sql','016_catalog_media_captions.sql','017_shared_media.sql','018_shared_product_media_v2.sql','019_shared_product_rich_content.sql','020_private_tour_draft_media.sql','021_private_tour_classification.sql','022_private_tour_content_write.sql','023_private_tour_itinerary.sql','024_public_private_tour_pricing.sql','025_catalog_hoi_an_secondary.sql','026_accommodation_admin_foundation.sql','027_accommodation_wave01_metadata.sql','028_closed_accommodation_publication.sql'];
  assert.deepEqual(migrations,[...initial,...(upgrade ? management.slice(0,4) : [...management,'029_my_trip_consultation.sql','030_catalog_demo_publication.sql','031_customer_accounts.sql','032_customer_delivery.sql',
    '033_golf_management.sql',
    '034_display_currency.sql',
    '035_market_prices.sql',
    '036_blog_journal_cms.sql',
    '037_accommodation_inquiry.sql',
    '038_island_golf_inquiries.sql',
    '039_daily_tour_management.sql',
    '040_honeymoon.sql',
    '041_product_trash.sql',
    '042_private_tour_prices.sql',
    '043_commerce_dual.sql',
    '044_media_library.sql',
    '045_distribution.sql',
    '046_product_identity.sql',
    '047_product_tiers.sql',
    '048_cruise_itinerary.sql',
    '049_stay_inquiry_snapshot.sql','050_consultation_contact.sql','051_lead_chat.sql','052_quotations.sql','053_bookings.sql','054_consultation_session_scope.sql'])]);
  assert.deepEqual(await migrate(owner,target),[]);
  await owner.query(`
    REVOKE ALL ON SCHEMA public FROM PUBLIC;
    GRANT USAGE ON SCHEMA superez_admin,superez_leads TO ${runtime};
    GRANT SELECT(status,destination_id) ON superez_leads.leads TO ${runtime};
    ${upgrade ? '' : `
    GRANT SELECT,UPDATE(customer_seen,customer_typing) ON superez_leads.chat TO ${runtime};
    GRANT SELECT,INSERT ON superez_leads.chat_messages TO ${runtime};
    GRANT SELECT,INSERT ON superez_leads.booking_events,superez_leads.quotation_events TO ${runtime};
    GRANT EXECUTE ON FUNCTION superez_leads.booking_party(uuid,text,uuid) TO ${runtime};
    GRANT EXECUTE ON FUNCTION superez_leads.chat_agent(uuid) TO ${runtime};
    `}
    GRANT INSERT ON superez_leads.leads,superez_leads.lead_private,superez_leads.consent_receipts,superez_leads.lead_idempotency,superez_leads.lead_activity,superez_leads.notification_outbox TO ${runtime};
    GRANT SELECT ON superez_leads.leads,superez_leads.lead_idempotency TO ${runtime};
    GRANT USAGE ON SEQUENCE superez_leads.lead_activity_id_seq,superez_leads.notification_outbox_id_seq TO ${runtime};
    GRANT SELECT,INSERT,UPDATE ON superez_admin.employees,superez_admin.employee_sessions TO ${runtime};
    GRANT SELECT,INSERT,DELETE ON superez_admin.login_challenges TO ${runtime};
    GRANT INSERT ON superez_admin.employee_security_audit TO ${runtime};
    GRANT USAGE ON SCHEMA superez_admin TO ${cleanup};
    GRANT DELETE ON superez_admin.employee_security_audit,superez_admin.employee_sessions,superez_admin.login_challenges,superez_admin.employees TO ${cleanup};
  `);
  for (const role of ['runtime','cleanup'] as const) {
    const pool=new pg.Pool({connectionString:url(role),connectionTimeoutMillis:2000});pools.push(pool);
    await verifyPool(pool,record,role);
    const {rows:[r]}=await pool.query(`SELECT has_schema_privilege('superez_admin','CREATE') AS ddl,
      has_table_privilege((SELECT oid FROM pg_class WHERE relnamespace=(SELECT oid FROM pg_namespace WHERE nspname='superez_leads') AND relname='migration_history'),'UPDATE') AS history,
      has_table_privilege('superez_admin.employees','DELETE') AS cleanup`);
    assert.deepEqual(r,{ddl:false,history:false,cleanup:role==='cleanup'});
  }
  const registrationFile=resolve(root,'lead-b-'+execution+'.json');
  const envFile=resolve(root,'lead-b-'+execution+'.env');
  await writeFile(registrationFile,JSON.stringify(record),{flag:'wx'});
  await writeFile(envFile,[
    'SUPEREZ_DISPOSABLE_MODE=true','SUPEREZ_EXECUTION_ID='+execution,'SUPEREZ_DISPOSABLE_REGISTRATION="'+registrationFile.replaceAll('\\','/')+'"',
    'INTEGRATION_MIGRATION_URL='+url('migrator'),'INTEGRATION_DATABASE_URL='+url('runtime'),'INTEGRATION_CLEANUP_URL='+url('cleanup'),
  ].join('\n'),{flag:'wx'});
  console.log(JSON.stringify({ execution,database:record.database,oid:record.oid,systemId:actual.system_id,migrations,crossAccess,envFile }));
} finally { await Promise.all(pools.map(pool=>pool.end())); await control.end(); }
