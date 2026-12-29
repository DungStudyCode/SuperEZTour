import type {FastifyInstance,FastifyReply} from 'fastify';
import type {Pool,PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';

// One LISTEN connection per pool, never one database connection per browser.
// Notifications are hints only. The POST reader always rechecks permissions.
export function chatStreams(app:FastifyInstance,pool:Pool){
 const clients=new Set<{ids:Set<string>;end:()=>void;wake:()=>void}>();
 let listening:Promise<PoolClient>|undefined;
 let releaseListener:(()=>void)|undefined;
 const connect=()=>{
  if(listening)return listening;
  const pending:Promise<PoolClient>=pool.connect().then(async db=>{
  let released=false;
  const disconnect=()=>{
   if(released)return;
   released=true;
   db.removeListener('error',disconnect);
   db.removeAllListeners('notification');
   if(listening===pending)listening=undefined;
   releaseListener=undefined;
   for(const c of clients)c.end();
   db.release(true);
  };
  releaseListener=disconnect;
  db.once('error',disconnect);
  db.on('notification',event=>{
   if(event.channel==='sez_chat'&&event.payload){
    for(const client of clients)if(client.ids.has(event.payload))client.wake();
   }
  });
  try{await db.query('LISTEN sez_chat');return db}
  catch(e){disconnect();throw e}
 }).catch(e=>{if(listening===pending)listening=undefined;throw e});
  listening=pending;
  return pending;
 };
 app.addHook('preClose',async()=>{
  for(const client of clients)client.end();
  await listening?.catch(()=>undefined);
  releaseListener?.();
 });
 return async(reply:FastifyReply,rows:{id:string}[])=>{
  if(clients.size>=512)throw new ApiError(429,'CHAT_STREAM_LIMIT');
  await connect();
  const raw=reply.raw;
  if(raw.destroyed)return;
  reply.hijack();
  for(const [name,value] of Object.entries(reply.getHeaders()))if(value!==undefined)raw.setHeader(name,value);
  raw.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'private, no-store, no-transform','X-Accel-Buffering':'no'});
  // Leave headroom below the customer proxy's 15-second read timeout.
  const heartbeat=setInterval(()=>{
   if(!raw.write(': keepalive\n\n'))end();
  },10000);
  const expiry=setTimeout(()=>end(),60000);
  const client={ids:new Set(rows.map(x=>x.id)),end,wake:()=>{
   if(!raw.write('data: change\n\n'))end();
  }};
  function end(){
   if(!clients.delete(client))return;
   clearTimeout(expiry);clearInterval(heartbeat);
   if(!raw.destroyed)raw.end();
  }
  clients.add(client);
  raw.once('close',end);
  raw.write('data: ready\n\n');
 };
}
