import { buildApp } from '../../src/app.ts';
import { createPool } from '../../src/database/pool.ts';
import { disposableConfig } from './disposable-config.ts';
import { verifyPool } from './database-target-guard.ts';

const {config,record}=await disposableConfig('runtime',{OPENAPI_ENABLED:'false',LEAD_RATE_MAX:'30'});
const probe=createPool(config,()=>{});
try {await verifyPool(probe,record,'runtime');} finally {await probe.end();}
const app=await buildApp(config,{logStream:{write(){}}});
try {
  await app.listen({host:'127.0.0.1',port:3103});
  console.log('Guarded disposable API ready, PID '+process.pid);
  for(const signal of ['SIGTERM','SIGINT'] as const) process.once(signal,()=>{void app.close();});
} catch (error) {
  await app.close();
  throw error;
}
