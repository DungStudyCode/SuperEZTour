import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Pool } from 'pg';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { readDisplay } from '../catalog/media-storage.ts';
import { activity, bodyOf, eraseAccount } from './routes.ts';
import { isId } from './security.ts';
import type { AccountRow } from './security.ts';

type Register = (method:'GET'|'POST',path:string,handler:(request:FastifyRequest,reply:FastifyReply,actor:string)=>Promise<unknown>)=>void;
function dto(row:AccountRow) {
  return {id:row.id,name:row.name,email:row.email,phone:row.phone,method:row.registered_method,
    registeredAt:row.created_at.toISOString(),lastLoginAt:row.last_login_at?.toISOString()??null,
    status:row.status,emailVerified:Boolean(row.verified_at),
    ...(row.avatar_key && {avatarUrl:'/api/v1/admin/customers/'+row.id+'/avatar'})};
}
function idOf(request:FastifyRequest) {
  const id=(request.params as Record<string,unknown>).customerId;
  if(!isId(id))throw new ApiError(422,'VALIDATION_FAILED');
  return id;
}

export function registerCustomerAdmin(route:Register,pool:Pool) {
  route('GET','/customers',async (request,_reply,actor)=>{
    const q=request.query as Record<string,unknown>;
    const search=q.search??'', page=Number(q.page??1);
    const status=q.status??'', method=q.method??'', verification=q.verification??'';
    if(typeof search!=='string'||search.length>120||!Number.isInteger(page)||page<1||page>400||
      !['','active','locked'].includes(String(status))||!['','EMAIL','KAKAO'].includes(String(method))||
      !['','verified','unverified'].includes(String(verification)))throw new ApiError(422,'VALIDATION_FAILED');
    const {rows}=await pool.query<AccountRow & {inquiries:number;trips:number}>(`SELECT id,name,email,phone,locale,registered_method,created_at,last_login_at,status,verified_at,avatar_key,
      (SELECT count(*)::int FROM superez_customer.consultations WHERE customer_id=a.id) AS inquiries,
      (SELECT count(*)::int FROM superez_customer.trips WHERE customer_id=a.id) AS trips
      FROM superez_customer.accounts a WHERE status<>'deleted'
      AND ($1='' OR strpos(lower(concat_ws(' ',name,email,phone,id)),lower($1))>0)
      AND ($2='' OR status=$2) AND ($3='' OR registered_method=$3)
      AND ($4='' OR (verified_at IS NOT NULL)=($4='verified'))
      ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET $5`,[search,status,method,verification,(page-1)*25]);
    request.log.info({actor,requestId:request.id,event:'customer_list',page},'Admin customer access');
    return {items:rows.slice(0,25).map(row=>({...dto(row),locale:row.locale,inquiries:row.inquiries,tripCount:row.trips})),hasNext:rows.length>25};
  });
  route('GET','/customers/:customerId/avatar',async(request,reply,actor)=>{
    const {rows:[row]}=await pool.query<Pick<AccountRow,'avatar_key'|'avatar_mime'>>(
      "SELECT avatar_key,avatar_mime FROM superez_customer.accounts WHERE id=$1 AND status<>'deleted'",[idOf(request)]);
    const mime=row?.avatar_mime;
    if(!row?.avatar_key || (mime!=='image/png' && mime!=='image/jpeg' && mime!=='image/webp')) throw new ApiError(404,'NOT_FOUND');
    try {
      const bytes=await readDisplay(row.avatar_key,mime);
      request.log.info({actor,requestId:request.id,event:'customer_avatar',customerId:idOf(request)},'Admin customer access');
      return reply.type(mime).header('X-Content-Type-Options','nosniff').send(bytes);
    } catch {
      throw new ApiError(404,'NOT_FOUND');
    }
  });
  route('GET','/customers/:customerId',async(request,_reply,actor)=>{
    const id=idOf(request);
    return transaction(pool,async db=>{
      const {rows:[row]}=await db.query<AccountRow>(`SELECT id,name,email,phone,locale,registered_method,created_at,last_login_at,status,verified_at,avatar_key
        FROM superez_customer.accounts WHERE id=$1 AND status<>'deleted'`,[id]);
      if(!row)throw new ApiError(404,'CUSTOMER_NOT_FOUND');
      const {rows:trips}=await db.query(`SELECT id,snapshot->>'name' AS name,snapshot->>'updatedAt' AS "updatedAt"
        FROM superez_customer.trips WHERE customer_id=$1 AND snapshot->>'updatedAt'>to_char(
          (clock_timestamp()-interval '30 days') AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS') ORDER BY "updatedAt" DESC,id LIMIT 60`,[id]);
      const {rows:consultationRequests}=await db.query(`SELECT l.id,l.id AS "leadId",l.public_reference AS title,l.received_at AS "createdAt"
        FROM superez_customer.consultations c JOIN superez_leads.leads l ON c.lead_id=l.id WHERE c.customer_id=$1
        ORDER BY l.received_at DESC,l.id LIMIT 100`,[id]);
      const {rows:history}=await db.query(`SELECT id, event AS description,occurred_at AS "occurredAt",employee_id AS "employeeId",reason
        FROM superez_customer.activity WHERE customer_id=$1 ORDER BY occurred_at DESC,id LIMIT 100`,[id]);
      await activity(db,id,'admin_viewed',actor);
      return {...dto(row),locale:row.locale,canManage:true,trips,consultationRequests,history};
    });
  });
  route('POST','/customers/:customerId/action',async(request,_reply,actor)=>{
    const id=idOf(request), input=bodyOf(request), action=input.kind;
    const reason=typeof input.reason==='string'?input.reason.trim():'';
    if(typeof action!=='string'||!['lock','unlock','revoke','delete'].includes(action)||
      (action==='delete'&&(!reason||input.confirmation!==id.slice(-6)))||
      (action==='lock'&&!reason)||reason.length>500||/[\u0000-\u001f\u007f]/.test(reason))throw new ApiError(422,'VALIDATION_FAILED');
    await transaction(pool,async db=>{
      const {rows:[row]}=await db.query<{status:string}>(`SELECT status FROM superez_customer.accounts
        WHERE id=$1 AND status<>'deleted' FOR UPDATE`,[id]);
      if(!row)throw new ApiError(404,'CUSTOMER_NOT_FOUND');
      if(action==='delete') {
        await eraseAccount(db,id);
        await activity(db,id,'admin_deleted',actor,reason);
        return;
      }
      if(action==='lock'||action==='unlock') {
        if(row.status===(action==='lock'?'locked':'active'))throw new ApiError(409,'INVALID_ACCOUNT_TRANSITION');
        await db.query('UPDATE superez_customer.accounts SET status=$2,updated_at=clock_timestamp() WHERE id=$1',[id,action==='lock'?'locked':'active']);
      }
      if(action!=='unlock')await db.query('DELETE FROM superez_customer.sessions WHERE customer_id=$1',[id]);
      await activity(db,id,action==='lock'?'admin_locked':action==='unlock'?'admin_unlocked':'admin_revoked_sessions',actor,
        reason || (action==='unlock'?'ADMIN_RESTORE_ACCESS':'ADMIN_REVOKE_SESSIONS'));
    });
    return {complete:true};
  });
}

