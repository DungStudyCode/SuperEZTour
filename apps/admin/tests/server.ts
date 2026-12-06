import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {buildApp} from '../../api/src/app.ts';
import {createPool,transaction} from '../../api/src/database/pool.ts';
import {bootstrap} from '../../api/src/modules/admin/bootstrap.ts';
import {grantCatalogDraftRuntime} from '../../api/src/modules/admin/catalog-draft-grants.ts';
import {roleFor,verifyPool} from '../../api/tests/support/database-target-guard.ts';
import {disposableConfig} from '../../api/tests/support/disposable-config.ts';

const envFile=process.env.SUPEREZ_ADMIN_E2E_ENV;
assert.ok(envFile,'Disposable fixture environment required');
process.loadEnvFile(envFile);
process.loadEnvFile(envFile.replace(/\.env$/,'-managed.env'));
const {config,record}=await disposableConfig('runtime',{ADMIN_ENABLED:'true',ADMIN_ORIGIN:'http://127.0.0.1:'+(process.env.SUPEREZ_ADMIN_E2E_PORT??'4302'),
  ADMIN_SECURITY_KEY:randomBytes(32).toString('hex'),OPENAPI_ENABLED:'false',CATALOG_ENABLED:'true'});
const owner=createPool((await disposableConfig('migrator')).config,()=>{});
const runtime=createPool(config,()=>{});
let app:Awaited<ReturnType<typeof buildApp>>|undefined;
try {
 await verifyPool(owner,record,'migrator');await verifyPool(runtime,record,'runtime');
 const runtimeRole=roleFor(record,'runtime');
 await transaction(owner,async db=>{
  await grantCatalogDraftRuntime(db,runtimeRole);
  await db.query(`GRANT SELECT ON superez_catalog.visible_categories, superez_catalog.published_products,
    superez_catalog.preview_products TO ${runtimeRole}`);
 });
 const target=new URL(process.env.INTEGRATION_ADMIN_LEADS_URL??'');
 assert.deepEqual([target.protocol,target.hostname,target.port,target.pathname,target.username,target.search,target.hash],
   ['postgresql:','127.0.0.1','55432','/'+record.database,'sez_it_'+record.execution+'_leads','','']);
 const login=process.env.SUPEREZ_ADMIN_E2E_EMAIL,password=process.env.SUPEREZ_ADMIN_E2E_PASSWORD;
 assert.ok(login&&login.endsWith('@example.test')&&password,'Synthetic fixture credentials required');
 await bootstrap(owner,login,'Quản trị viên kiểm thử',password);
 app=await buildApp({...config,adminLeads:{connectionString:target.href,key:randomBytes(32)}},{pool:runtime,logStream:{write(){}}});
 await app.listen({host:'127.0.0.1',port:Number(process.env.SUPEREZ_ADMIN_API_PORT??3103)});
 const close=async()=>{await app?.close();await Promise.all([owner.end(),runtime.end()]);};
 process.once('SIGINT',()=>void close());process.once('SIGTERM',()=>void close());
 console.log('Disposable Admin test API ready.');
}catch(error){await app?.close();await Promise.all([owner.end(),runtime.end()]);throw error;}
