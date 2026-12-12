import { enqueue, dispatchMail, maintainAccounts } from './delivery.ts';
﻿import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Pool, PoolClient } from 'pg';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { customerOrigin, scopedSecret, opaque, digest, credential, profile, identify, isId, setCookie, requireBrowserOrigin, validatePassword, hashPassword, verifyPassword } from './security.ts';
import type { AccountRow, Session } from './security.ts';
import type { CustomerOptions } from './options.ts';
import { registerCustomerTrips } from './trips.ts';
import { prepareMedia, readDisplay, saveCustomerAvatar } from '../catalog/media-storage.ts';
import { registerKakao } from './kakao.ts';

const path = '/api/v1/customer';
const days = 24 * 60 * 60;

type Body = Record<string,unknown>;
export function bodyOf(request: FastifyRequest): Body {
  const b=request.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new ApiError(422,'VALIDATION_FAILED');
  return b as Body;
}
function field(body: Body, name: string, maximum: number) {
  const value=body[name];
  if(typeof value!=='string'||value.length>maximum||!value.trim()) throw new ApiError(422,'VALIDATION_FAILED');
  return value.trim();
}
function email(body: Body) {
  const value=field(body,'email',254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new ApiError(422,'INVALID_EMAIL');
  return value;
}
function passwordInput(body:Body) {
  const value=body.password;
  if(typeof value!=='string'||Buffer.byteLength(value)>1024) throw new ApiError(422,'INVALID_PASSWORD');
  return value;
}

export async function activity(db:PoolClient,id:string,event:string,employee?:string,reason?:string) {
  await db.query('INSERT INTO superez_customer.activity(id,customer_id,event,employee_id,reason) VALUES($1,$2,$3,$4,$5)',[randomUUID(),id,event,employee??null,reason??null]);
}

export async function eraseAccount(db:PoolClient,id:string) {
  await retireAvatar(db,id);
  await db.query('DELETE FROM superez_customer.delivery WHERE customer_id=$1',[id]);
  await db.query('DELETE FROM superez_customer.sessions WHERE customer_id=$1',[id]);
  await db.query('DELETE FROM superez_customer.challenges WHERE customer_id=$1',[id]);
  await db.query('DELETE FROM superez_customer.identities WHERE customer_id=$1',[id]);
  await db.query('DELETE FROM superez_customer.trips WHERE customer_id=$1',[id]);
  await db.query('DELETE FROM superez_customer.trip_imports WHERE customer_id=$1',[id]);
  await db.query(`UPDATE superez_customer.accounts SET status='deleted',name='',email=NULL,password_hash=NULL,phone=NULL,
    verified_at=NULL,avatar_key=NULL,avatar_mime=NULL,last_login_at=NULL,active_trip_id=NULL,
    trip_preferences='{"state":"pending","importedKeys":[]}',updated_at=clock_timestamp() WHERE id=$1`,[id]);
  await activity(db,id,'account_deleted');
}

export async function startSession(db:PoolClient,request:FastifyRequest,id:string,remember:boolean) {
  const token=opaque(), maxAge=remember ? 30*days : days;
  await db.query(`DELETE FROM superez_customer.sessions WHERE customer_id=$1 AND expires_at<=clock_timestamp()`,[id]);
  await db.query(`DELETE FROM superez_customer.sessions WHERE id IN (
    SELECT id FROM superez_customer.sessions WHERE customer_id=$1 ORDER BY last_active_at DESC,id OFFSET 19)`,[id]);
  await db.query(`INSERT INTO superez_customer.sessions(id,customer_id,digest,device,expires_at)
    VALUES($1,$2,$3,$4,clock_timestamp()+make_interval(secs=>$5))`,
    [randomUUID(),id,scopedSecret(request,token),String(request.headers['user-agent']??'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,200),maxAge]);
  await db.query('UPDATE superez_customer.accounts SET last_login_at=clock_timestamp() WHERE id=$1',[id]);
  await activity(db,id,'sign_in');
  return {token,maxAge:remember?maxAge:undefined};
}

async function challenge(db:PoolClient,id:string,purpose:'verify'|'reset'|'change-email',targetEmail?:string) {
  await db.query('DELETE FROM superez_customer.challenges WHERE customer_id=$1 AND purpose=$2',[id,purpose]);
  const token=opaque();
  await db.query(`INSERT INTO superez_customer.challenges(digest,customer_id,purpose,expires_at,target_email)
    VALUES($1,$2,$3,clock_timestamp()+make_interval(secs=>$4),$5)`,
    [digest(token),id,purpose,purpose==='reset'?1800:days,targetEmail??null]);
  return token;
}

function mailLink(request:FastifyRequest,kind:string,token:string) {
  // The fragment avoids URL query logging and Referrer exposure.
  return customerOrigin(request)+'/account/action#'+new URLSearchParams({kind,token});
}
async function retireAvatar(db:PoolClient,id:string) {
  await db.query(`INSERT INTO superez_customer.retired_avatars(customer_id,media_key,mime)
    SELECT id,avatar_key,avatar_mime FROM superez_customer.accounts WHERE id=$1 AND avatar_key IS NOT NULL
    ON CONFLICT(media_key) DO UPDATE SET retired_at=now()`,[id]);
}

export function registerCustomerRoutes(app:FastifyInstance,pool:Pool,options:CustomerOptions) {
  let timer:NodeJS.Timeout|undefined;
  let running:Promise<void>|undefined;
  let cleanupAt=0;
  async function work() {
    if(Date.now()>=cleanupAt) {
      cleanupAt=Date.now()+60_000;
      await maintainAccounts(pool,options);
    }
    for(let i=0;i<10;i++)if(!await dispatchMail(pool,options))break;
  }
  app.addHook('onListen',async()=>{
    timer=setInterval(()=>{
      if(!running)running=work().catch(()=>app.log.warn({code:'CUSTOMER_WORK_DEFERRED'},'Customer job deferred'))
        .finally(()=>{running=undefined;});
    },2000);
  });
  app.addHook('preClose',async()=>{clearInterval(timer);await running;});
  const mutate = async (request:FastifyRequest) => requireBrowserOrigin(request,customerOrigin(request));
  const authenticated = <T>(request:FastifyRequest,write:boolean,run:(db:PoolClient,session:Session)=>Promise<T>) =>
    transaction(pool,async db=>run(db,await identify(db,request,write)));
  const authLimit = {rateLimit:{max:12,timeWindow:'15 minutes'}};
  const authRoute = {onRequest:mutate,config:authLimit};
  const allowed=options.reviewEmails;
  const signupEvent=allowed ? 'controlled_registration' : options.publicPassword ? 'public_password_registration' : undefined;
  const registrationEnabled=(request:FastifyRequest)=>Boolean(options.consentVersion && options.termsUrl && options.privacyUrl &&
    (allowed ? customerOrigin(request)==='https://localhost:3443' : options.publicPassword || options.deliver));
  app.get(path+'/config', async request=>({
    kakaoEnabled:Boolean(options.kakao), registrationEnabled:registrationEnabled(request), emailEnabled:Boolean(options.deliver),
    ...(options.termsUrl&&options.privacyUrl&&options.consentVersion&&{terms:options.termsUrl,privacy:options.privacyUrl,consentVersion:options.consentVersion}),
  }));
  app.get(path+'/session', async request=>authenticated(request,false,async(db,session)=>{
    await db.query(`UPDATE superez_customer.sessions SET last_active_at=clock_timestamp()
      WHERE id=$1 AND last_active_at < clock_timestamp()-interval '5 minutes'`,[session.session_id]);
    return profile(session);
  }));

  app.post(path+'/register',authRoute,async(request,reply)=>{
    if(!registrationEnabled(request)) throw new ApiError(503,'REGISTRATION_UNAVAILABLE');
    const b=bodyOf(request),address=email(b),name=field(b,'name',80),locale=b.locale==='vi'?'vi':'ko';
    if(allowed && !allowed.has(address)) throw new ApiError(403,'REGISTRATION_UNAVAILABLE');
    if(options.publicPassword) {
      const [local,domain]=address.split('@');
      if(local.length>64 || local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
         !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) || domain.endsWith('.invalid') ||
         domain.split('.').some(part=>!(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part)))) {
        throw new ApiError(422,'INVALID_EMAIL');
      }
    }
    if(b.consentVersion!==options.consentVersion||b.terms!==true||b.privacy!==true) throw new ApiError(422,'CONSENT_REQUIRED');
    const hash=await hashPassword(validatePassword(b.password));
    await transaction(pool,async db=>{
      const id=randomUUID();
      const added=await db.query(`INSERT INTO superez_customer.accounts(id,email,name,locale,password_hash,registered_method)
        VALUES($1,$2,$3,$4,$5,'EMAIL') ON CONFLICT(email) DO NOTHING`,[id,address,name,locale,hash]);
      if(!added.rowCount) {
        if(signupEvent) throw new ApiError(409,'REGISTRATION_UNAVAILABLE');
        return;
      }
      await db.query('INSERT INTO superez_customer.consents(customer_id,version,locale) VALUES($1,$2,$3)',[id,options.consentVersion,locale]);
      await activity(db,id,'register');
      if(signupEvent) return activity(db,id,signupEvent);
      const token=await challenge(db,id,'verify');
      await enqueue(db,options,id,{to:address,locale,purpose:'verify',link:mailLink(request,'verify',token)},token);
    });
    if(signupEvent)return reply.code(201).send({created:true});
    return reply.code(202).send({accepted:true});
  });

  if(!signupEvent) for(const purpose of ['verify','reset'] as const) {
    app.post(path+(purpose==='verify'?'/resend':'/forgot'),authRoute,async(request,reply)=>{
      const address=email(bodyOf(request));
      if(!options.deliver)throw new ApiError(503,'CUSTOMER_EMAIL_UNAVAILABLE');
      await transaction(pool,async db=>{
        const {rows:[row]}=await db.query<AccountRow>("SELECT * FROM superez_customer.accounts WHERE email=$1 AND status='active' FOR UPDATE",[address]);
        if(!row || (purpose==='verify' ? row.verified_at : !row.password_hash||!row.verified_at))return;
        const token=await challenge(db,row.id,purpose);
        await enqueue(db,options,row.id,{to:address,locale:row.locale,purpose,link:mailLink(request,purpose,token)},token);
      });
      return reply.code(202).send({accepted:true});
    });
  }

  if(!signupEvent) for(const purpose of ['verify','reset','change-email'] as const) app.post(path+'/'+purpose,authRoute,async request=>{
    const b=bodyOf(request), token=field(b,'token',43);
    if(!credential.test(token)) throw new ApiError(422,'INVALID_TOKEN');
    const password=purpose==='reset'?await hashPassword(validatePassword(b.password)):undefined;
    const result=await transaction(pool,async db=>{
      const {rows:[candidate]}=await db.query<{customer_id:string}>(`SELECT customer_id FROM superez_customer.challenges
        WHERE digest=$1 AND purpose=$2 AND expires_at>clock_timestamp()`,[digest(token),purpose]);
      if(!candidate) throw new ApiError(422,'INVALID_TOKEN');
      const {rows:[row]}=await db.query<AccountRow>("SELECT * FROM superez_customer.accounts WHERE id=$1 AND status='active' FOR UPDATE",[candidate.customer_id]);
      if(!row) throw new ApiError(422,'INVALID_TOKEN');
      const {rows:[used]}=await db.query<{target_email:string|null}>(`DELETE FROM superez_customer.challenges
        WHERE digest=$1 AND purpose=$2 AND expires_at>clock_timestamp() RETURNING target_email`,[digest(token),purpose]);
      if(!used) throw new ApiError(422,'INVALID_TOKEN');
      if(purpose==='reset') {
        if(row.email)await enqueue(db,options,row.id,{to:row.email,locale:row.locale,purpose:'password-changed'});
        await db.query('UPDATE superez_customer.accounts SET password_hash=$2,updated_at=clock_timestamp() WHERE id=$1',[row.id,password]);
        await db.query('DELETE FROM superez_customer.sessions WHERE customer_id=$1',[row.id]);
      } else if(purpose==='change-email') {
        await db.query('UPDATE superez_customer.accounts SET email=$2,verified_at=clock_timestamp(),updated_at=clock_timestamp() WHERE id=$1',[row.id,used.target_email]);
        await db.query('DELETE FROM superez_customer.challenges WHERE customer_id=$1',[row.id]);
        await db.query('DELETE FROM superez_customer.sessions WHERE customer_id=$1',[row.id]);
      } else {
        await db.query('UPDATE superez_customer.accounts SET verified_at=clock_timestamp(),updated_at=clock_timestamp() WHERE id=$1',[row.id]);
      }
      await activity(db,row.id,purpose==='reset'?'password_reset':purpose==='verify'?'email_verified':'email_changed');
      return row;
    }).catch(error=>{
      if(error?.code==='23505') throw new ApiError(422,'INVALID_TOKEN');
      throw error;
    });
    return {complete:true};
  });

  app.post(path+'/login',authRoute,async(request,reply)=>{
    const b=bodyOf(request),address=email(b), password=passwordInput(b);
    if(allowed && !allowed.has(address))throw new ApiError(401,'INVALID_CREDENTIALS');
    const {rows:[bucket]}=await pool.query<{attempts:number}>(`
      INSERT INTO superez_customer.login_attempts(subject,expires_at,attempts)
      VALUES($1,clock_timestamp()+interval '15 minutes',1)
      ON CONFLICT(subject) DO UPDATE SET
        attempts=CASE WHEN superez_customer.login_attempts.expires_at<=clock_timestamp() THEN 1 ELSE LEAST(superez_customer.login_attempts.attempts+1,9) END,
        expires_at=CASE WHEN superez_customer.login_attempts.expires_at<=clock_timestamp() THEN excluded.expires_at ELSE superez_customer.login_attempts.expires_at END
      RETURNING attempts`,[digest(address)]);
    if(bucket.attempts>8)throw new ApiError(429,'RATE_LIMITED');
    const {rows:[row]}=await pool.query<AccountRow>('SELECT * FROM superez_customer.accounts WHERE email=$1',[address]);
    if(!await verifyPassword(password,row?.password_hash)||!row) throw new ApiError(401,'INVALID_CREDENTIALS');
    const result=await transaction(pool,async db=>{
      const {rows:[current]}=await db.query<AccountRow>('SELECT * FROM superez_customer.accounts WHERE id=$1 FOR UPDATE',[row.id]);
      if(!current || current.email!==address || current.password_hash!==row.password_hash) throw new ApiError(401,'INVALID_CREDENTIALS');
      if(current.status==='locked')throw new ApiError(403,'ACCOUNT_LOCKED');
      if(current.status!=='active')throw new ApiError(401,'INVALID_CREDENTIALS');
      if(signupEvent) {
        // Only the account created in this mode qualifies. Never infer ownership from an email match.
        const marker=await db.query("SELECT 1 FROM superez_customer.activity WHERE customer_id=$1 AND event=$2",[current.id,signupEvent]);
        if(!marker.rowCount) throw new ApiError(401,'INVALID_CREDENTIALS');
      } else if(!current.verified_at)throw new ApiError(403,'EMAIL_NOT_VERIFIED');
      const session=await startSession(db,request,current.id,b.remember===true);
      await db.query('DELETE FROM superez_customer.login_attempts WHERE subject=$1',[digest(address)]);
      return {current,session};
    });
    setCookie(reply,result.session.token,result.session.maxAge);
    return profile(result.current);
  });

  app.get(path+'/account',async request=>authenticated(request,false,async(db,session)=>{
    const sessions=await db.query(`SELECT id, NULLIF(split_part(device,' ',1),'') AS device,last_active_at AS "lastActiveAt",
      id=$2 AS current FROM superez_customer.sessions WHERE customer_id=$1 AND expires_at>clock_timestamp() ORDER BY last_active_at DESC`,[session.id,session.session_id]);
    const requests=await db.query(`SELECT l.public_reference AS id,l.public_reference AS title,l.received_at AS "createdAt",
      l.destination_id AS summary,l.status AS "statusLabel" FROM superez_customer.consultations c JOIN superez_leads.leads l ON l.id=c.lead_id
      WHERE c.customer_id=$1 ORDER BY l.received_at DESC,l.id LIMIT 100`,[session.id]);
    const existing=await db.query<{id:string}>('SELECT id FROM superez_customer.trips WHERE customer_id=$1',[session.id]);
    const identity=options.kakao && await db.query("SELECT 1 FROM superez_customer.identities WHERE customer_id=$1 AND provider='kakao'",[session.id]);
    return {profile:profile(session),sessions:sessions.rows,requests:requests.rows,syncedTripIds:existing.rows.map(row=>row.id),
      security:{passwordEnabled:Boolean(session.password_hash),kakaoLinked:Boolean(identity && identity.rowCount),
        emailChangeEnabled:Boolean(options.deliver),kakaoEnabled:Boolean(options.kakao),deletionEnabled:Boolean(options.allowDeletion)}};
  }));

  app.post(path+'/logout',{onRequest:mutate},async(request,reply)=>{
    await authenticated(request,true,async(db,session)=>{
      await db.query('DELETE FROM superez_customer.sessions WHERE id=$1',[session.session_id]);
    }).catch(error=>{if(!(error instanceof ApiError)||![401,403].includes(error.status))throw error;});
    setCookie(reply); return {complete:true};
  });
  app.post(path+'/sessions/revoke',{onRequest:mutate},async(request,reply)=>{
    const b=bodyOf(request);
    if(b.all!==true&&!isId(b.id))throw new ApiError(422,'VALIDATION_FAILED');
    const result=await authenticated(request,true,async(db,session)=>{
      await db.query('DELETE FROM superez_customer.sessions WHERE customer_id=$1 AND ($2::uuid IS NULL OR id=$2)',
        [session.id,b.all===true?null:b.id]);
      if(b.all===true&&session.email)await enqueue(db,options,session.id,{to:session.email,locale:session.locale,purpose:'sessions-revoked'});
      await activity(db,session.id,b.all===true?'sessions_revoked':'session_revoked');
      return session;
    });
    if(b.all===true||b.id===result.session_id)setCookie(reply);
    return {complete:true};
  });
  app.post(path+'/password',authRoute,async(request,reply)=>{
    const b=bodyOf(request), current=passwordInput({password:b.currentPassword}), next=validatePassword(b.password);
    const result=await authenticated(request,true,async(db,session)=>{
      if(!await verifyPassword(current,session.password_hash))throw new ApiError(401,'INVALID_CREDENTIALS');
      await db.query('UPDATE superez_customer.accounts SET password_hash=$2,updated_at=clock_timestamp() WHERE id=$1',[session.id,await hashPassword(next)]);
      await db.query('DELETE FROM superez_customer.sessions WHERE customer_id=$1 AND id<>$2',[session.id,session.session_id]);
      await db.query("DELETE FROM superez_customer.challenges WHERE customer_id=$1 AND purpose='reset'",[session.id]);
      if(session.email)await enqueue(db,options,session.id,{to:session.email,locale:session.locale,purpose:'password-changed'});
      await activity(db,session.id,'password_changed');
      return session;
    });
    return reply.send({complete:true});
  });

  app.get(path+'/avatar',async (request,reply)=>authenticated(request,false,async(_db,session)=>{
    if (!session.avatar_key || !['image/png','image/jpeg','image/webp'].includes(session.avatar_mime ?? '')) throw new ApiError(404,'NOT_FOUND');
    try { return reply.type(session.avatar_mime!).header('X-Content-Type-Options','nosniff').send(await readDisplay(session.avatar_key,session.avatar_mime as 'image/png'|'image/jpeg'|'image/webp')); }
    catch { throw new ApiError(404,'NOT_FOUND'); }
  }));
  app.post(path+'/profile',{onRequest:mutate,bodyLimit:7*1024*1024,config:{rateLimit:{max:12,timeWindow:'15 minutes'}}},async request=>{
    const b=bodyOf(request), name=field(b,'name',80);
    const address=b.email ? email(b) : null;
    const phone=typeof b.phone==='string'?b.phone.trim():null;
    if(phone && (phone.length>30 || !/^\+?[\d ().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,''))))throw new ApiError(422,'INVALID_PHONE');
    const result=await authenticated(request,true,async(db,session)=>{
      if(b.revision!==session.updated_at.toISOString())throw new ApiError(409,'STALE_PROFILE');
      if(typeof b.avatar==='string' && Buffer.from(b.avatar,'base64').length>5*1024*1024)throw new ApiError(413,'BODY_TOO_LARGE');
      const avatar = b.avatar === undefined ? null : await saveCustomerAvatar(session.id,await prepareMedia('avatar',field(b,'avatar',7*1024*1024)));
      if(avatar && session.avatar_key!==avatar.key) {
        await retireAvatar(db,session.id);
        await db.query('DELETE FROM superez_customer.retired_avatars WHERE media_key=$1',[avatar.key]);
      }
      const {rows:[row]}=await db.query<AccountRow>(`UPDATE superez_customer.accounts SET name=$2,phone=$3,locale=$4,
        avatar_key=coalesce($5,avatar_key),avatar_mime=coalesce($6,avatar_mime),updated_at=clock_timestamp() WHERE id=$1 RETURNING *`,
        [session.id,name,phone||null,b.locale==='ko'||b.locale==='vi'?b.locale:session.locale,avatar?.key??null,avatar?.mime??null]);
      await activity(db,session.id,'profile_updated');
      const next= address && address!==row.email ? address:undefined;
      if(next&&!options.deliver)throw new ApiError(503,'CUSTOMER_EMAIL_UNAVAILABLE');
      if(next) {
        const token=await challenge(db,row.id,'change-email',next);
        await enqueue(db,options,row.id,{to:next,locale:row.locale,purpose:'email-changed',link:mailLink(request,'change-email',token)},token);
        if(row.email)await enqueue(db,options,row.id,{to:row.email,locale:row.locale,purpose:'email-changed'});
      }
      return {row,next};
    });
    return {...profile(result.row),emailChangePending:Boolean(result.next)};
  });

  app.post(path+'/delete',authRoute,async(request,reply)=>{
    if(!options.allowDeletion)throw new ApiError(503,'CUSTOMER_DELETION_UNAVAILABLE');
    const b=bodyOf(request), password=passwordInput(b);
    if(b.confirm!==true)throw new ApiError(422,'CONFIRMATION_REQUIRED');
    await authenticated(request,true,async(db,session)=>{
      if(!await verifyPassword(password,session.password_hash))throw new ApiError(401,'INVALID_CREDENTIALS');
      await eraseAccount(db,session.id);
    });
    setCookie(reply); return {complete:true};
  });

  registerCustomerTrips(app,pool,options);
  if(options.kakao)registerKakao(app,pool,options,options.kakao);
}

