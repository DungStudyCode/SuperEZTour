import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import { decodeCursor,encodeCursor,requireLeadPrincipal } from '../admin-leads/policy.ts';
import type { LeadRoute } from '../admin-leads/routes.ts';
import { actorParams,actorPredicate,stamp } from '../admin-leads/store.ts';
import response from './response.json' with { type:'json' };

const visible=`WITH actor AS (${actorPredicate}), visible AS (
  SELECT n.id,n.kind,n.created_at,n.read_at,
    CASE WHEN n.kind<>'UNASSIGNED' AND (a.role='ADMIN' OR l.assignee_id=a.id) THEN n.lead_id END AS lead_id
  FROM superez_admin.notifications n
  JOIN actor a ON n.recipient_id=a.id
  JOIN superez_leads.leads l ON l.id=n.lead_id
  WHERE n.kind='UNASSIGNED' OR a.role='ADMIN' OR l.assignee_id=a.id
)`;
const empty={type:'object',additionalProperties:false};
const uuid={type:'string',format:'uuid'};

export function registerNotifications(app:FastifyInstance,route:LeadRoute,pool:Pool,key:Buffer) {
  const streams=new Set<()=>void>();
  const bySession=new Map<string,number>();
  app.addHook('preClose',async()=>{for(const close of streams)close();});

  route('GET','/notifications',{querystring:{...empty,properties:{
    filter:{enum:['all','unread']},cursor:{type:'string',maxLength:1024},
  }}},{200:response},async(request,_reply,p)=>{
    requireLeadPrincipal(p);
    const {filter='all',cursor}=request.query as {filter?:string;cursor?:string};
    const scope=JSON.stringify(['notifications',p.id,p.role,filter]);
    const after=decodeCursor(key,scope,cursor);
    const {rows:[result]}=await pool.query(`${visible}, page AS (
      SELECT id,kind,${stamp('created_at')} AS "createdAt",${stamp('read_at')} AS "readAt",lead_id AS "leadId"
      FROM visible WHERE ($5<>'unread' OR read_at IS NULL)
        AND ($6::timestamptz IS NULL OR (created_at,id)<($6,$7::uuid))
      ORDER BY created_at DESC,id DESC LIMIT 26
    )
    SELECT EXISTS(SELECT FROM actor) AS authorized,
      (SELECT count(*)::integer FROM visible WHERE read_at IS NULL) AS "unreadCount",
      COALESCE((SELECT json_agg(page ORDER BY "createdAt" DESC,id DESC) FROM page),'[]') AS items`,
    [...actorParams(p),filter,after?.stamp??null,after?.id??null]);
    if(!result.authorized)throw new ApiError(401,'SESSION_INVALID');
    const last=result.items[24];
    return {items:result.items.slice(0,25),unreadCount:result.unreadCount,
      nextCursor:result.items.length>25?encodeCursor(key,scope,{stamp:last.createdAt,id:last.id}):null};
  });

  for(const single of [true,false]) {
    route('POST',single?'/notifications/:notificationId/read':'/notifications/read-all',{
      body:empty,...(single?{params:{...empty,required:['notificationId'],properties:{notificationId:uuid}}}:{}),
    },{},async(request,reply,p)=>{
      requireLeadPrincipal(p);
      const id=single?(request.params as {notificationId:string}).notificationId:null;
      const {rows:[result]}=await pool.query(`${visible}, changed AS (
        UPDATE superez_admin.notifications n SET read_at=clock_timestamp()
        FROM visible v WHERE n.id=v.id AND n.read_at IS NULL AND ($5::uuid IS NULL OR v.id=$5)
      )
      SELECT EXISTS(SELECT FROM actor) AS authorized,EXISTS(SELECT FROM visible WHERE id=$5) AS found`,[...actorParams(p),id]);
      if(!result.authorized)throw new ApiError(401,'SESSION_INVALID');
      if(single&&!result.found)throw new ApiError(404,'NOTIFICATION_NOT_FOUND');
      return reply.code(204).send();
    });
  }

  route('GET','/notifications/stream',{}, {},async(_request,reply,p)=>{
    requireLeadPrincipal(p);
    const count=bySession.get(p.sessionId)??0;
    if(count>=4||streams.size>=32)throw new ApiError(429,'NOTIFICATION_STREAM_LIMIT');
    bySession.set(p.sessionId,count+1);
    reply.hijack();
    const raw=reply.raw;
    for(const [name,value] of Object.entries(reply.getHeaders()))if(value!==undefined)raw.setHeader(name,value);
    raw.writeHead(200,{'Content-Type':'text/event-stream',
      'Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'});
    let timer:ReturnType<typeof setTimeout>;
    let signature:string|undefined;
    function close(){
      if(!streams.delete(close))return;
      app.log.info({code:'NOTIFICATION_STREAM_CLOSED',active:streams.size},'Notification stream closed');
      clearTimeout(timer);
      const remaining=(bySession.get(p.sessionId)??1)-1;
      if(remaining)bySession.set(p.sessionId,remaining);
      else bySession.delete(p.sessionId);
      raw.end();
    }
    async function tick(){
      try {
        const {rows:[row]}=await pool.query(`${visible}
          SELECT EXISTS(SELECT FROM actor) AS authorized,
            count(*)::text || ':' || count(read_at)::text || ':' ||
            coalesce(max(created_at)::text,'') || ':' || coalesce(max(read_at)::text,'') AS signature
          FROM visible`,actorParams(p));
        if(!streams.has(close))return;
        const event=signature!==row.signature?'event: update\ndata: {}\n\n':': heartbeat\n\n';
        const initial=signature===undefined?'retry: 10000\n\n':'';
        if(!row.authorized || !raw.write(initial+event)) {
          close();
          return;
        }
        signature=row.signature;
        timer=setTimeout(()=>void tick(),8000);
      } catch { close(); }
    }
    streams.add(close);
    app.log.info({code:'NOTIFICATION_STREAM_OPENED',active:streams.size},'Notification stream opened');
    raw.once('close',close);
    void tick();
  });
}
