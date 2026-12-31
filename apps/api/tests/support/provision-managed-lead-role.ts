
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFile,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { migrate } from '../../src/database/migrate.ts';
import { grantManagedLeadRuntime } from './lead-role-grants.ts';
import { guardedUrl,registration,testClusterDir,verifyPool } from './database-target-guard.ts';

const r=await registration();
const root=resolve(testClusterDir,'..');
const password=(await readFile(resolve(root,'test-bootstrap.pw'),'utf8')).trim();
const control=new pg.Client({host:'127.0.0.1',port:55432,database:'postgres',user:'superez_test_bootstrap',password,connectionTimeoutMillis:2000});
const owner=new pg.Pool({connectionString:guardedUrl(process.env.INTEGRATION_MIGRATION_URL,r,'migrator'),connectionTimeoutMillis:2000});
const name='sez_it_'+r.execution+'_leads';
const secret=randomBytes(32).toString('hex');
let connection:pg.Pool|undefined;
await control.connect();
try {
  await verifyPool(owner,r,'migrator');
  const {rows:[host]}=await control.query("SELECT current_user,current_setting('data_directory') AS dir,host(inet_server_addr()) AS addr,inet_server_port() AS port");
  assert.ok(host.current_user==='superez_test_bootstrap'&&resolve(host.dir).toLowerCase()===testClusterDir.toLowerCase()&&host.addr==='127.0.0.1'&&host.port===55432);
  const {rows:[existing]}=await control.query('SELECT EXISTS(SELECT 1 FROM pg_roles WHERE rolname=$1) AS found',[name]);
  assert.equal(existing.found,false);
  const applied=await migrate(owner);
  const expected=['003_lead_management_state.sql','004_lead_management_history.sql','005_lead_management_indexes.sql','006_internal_notifications.sql','007_product_catalog.sql','008_catalog_admin_drafts.sql','009_catalog_admin_inventory.sql','010_catalog_source_review.sql','011_catalog_editor_content.sql','012_catalog_admin_publish.sql','013_catalog_tour_editor_read.sql','014_catalog_private_tour_finance.sql','015_private_tour_pricing.sql','016_catalog_media_captions.sql','017_shared_media.sql','018_shared_product_media_v2.sql','019_shared_product_rich_content.sql','020_private_tour_draft_media.sql','021_private_tour_classification.sql','022_private_tour_content_write.sql','023_private_tour_itinerary.sql','024_public_private_tour_pricing.sql','025_catalog_hoi_an_secondary.sql','026_accommodation_admin_foundation.sql','027_accommodation_wave01_metadata.sql'];
  expected.push('028_closed_accommodation_publication.sql','029_my_trip_consultation.sql',
    '030_catalog_demo_publication.sql',
    '031_customer_accounts.sql',
    '032_customer_delivery.sql',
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
    '049_stay_inquiry_snapshot.sql',
    '050_consultation_contact.sql',
    '051_lead_chat.sql',
    '052_quotations.sql','053_bookings.sql','054_consultation_session_scope.sql');
  assert.deepEqual(applied,expected.slice(expected.length-applied.length));
  const {rows:history}=await owner.query('SELECT name FROM superez_leads.migration_history ORDER BY name');
  assert.deepEqual(history.map(row=>row.name),['001_lead_foundation.sql','002_admin_identity.sql',...expected]);
  assert.deepEqual(await migrate(owner),[]);
  await control.query("CREATE ROLE "+name+" LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD '"+secret+"'");
  await control.query('GRANT CONNECT ON DATABASE '+r.database+' TO '+name);
  await grantManagedLeadRuntime(owner,name);
  const url='postgresql://'+name+':'+secret+'@127.0.0.1:55432/'+r.database;
  connection=new pg.Pool({connectionString:url,connectionTimeoutMillis:2000});
  const {rows:[rights]}=await connection.query(`SELECT current_database() AS db,current_user AS role,
     has_database_privilege('superez_lead_test','CONNECT') AS protected_connect,
     has_column_privilege('superez_admin.employees','password_hash','SELECT') AS hashes,
     has_table_privilege('superez_leads.leads','DELETE') AS delete_leads,
     has_table_privilege('superez_admin.lead_security_audit','INSERT') AS insert_audit,
     has_table_privilege('superez_admin.lead_security_audit','DELETE') AS delete_audit`);
  assert.deepEqual(rights,{db:r.database,role:name,protected_connect:false,hashes:false,delete_leads:false,insert_audit:true,delete_audit:false});
  await writeFile(resolve(root,'lead-b-'+r.execution+'-managed.env'),'INTEGRATION_ADMIN_LEADS_URL='+url+'\n',{flag:'wx'});
  console.log(JSON.stringify({applied,database:r.database,rights}));
} finally { await Promise.all([owner.end(),connection?.end()]);await control.end(); }
