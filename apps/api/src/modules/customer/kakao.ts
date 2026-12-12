import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { activity, bodyOf, eraseAccount, startSession } from './routes.ts';
import { credential, customerOrigin, scopedSecret, identify, opaque, readCookie, requireBrowserOrigin, setCookie, verifyPassword } from './security.ts';
import type { AccountRow } from './security.ts';
import type { CustomerOptions } from './options.ts';

const name='__Host-superez-kakao';
export function registerKakao(app:FastifyInstance,pool:Pool,options:CustomerOptions,kakao:NonNullable<CustomerOptions['kakao']>) {

  app.post('/api/v1/customer/kakao',{config:{rateLimit:{max:10,timeWindow:'5 minutes'}}}, async(request,reply)=>{
    const callback=customerOrigin(request)+"/api/v1/customer/kakao/callback";
    requireBrowserOrigin(request,customerOrigin(request));
    const b=bodyOf(request), token=opaque();
    const mode=b.mode??'sign-in';
    if(mode!=='sign-in'&&mode!=='link'&&mode!=='delete')throw new ApiError(422,'VALIDATION_FAILED');
    const consent=options.termsUrl&&options.privacyUrl&&options.consentVersion&&b.consentVersion===options.consentVersion&&b.terms===true&&b.privacy===true
      ? options.consentVersion:null;
    await transaction(pool,async db=>{
      const session=mode==='sign-in'?null:await identify(db,request,true);
      if(mode==='link'&&(!session?.password_hash||typeof b.password!=='string'||Buffer.byteLength(b.password)>1024||
        !await verifyPassword(b.password,session.password_hash)))throw new ApiError(401,'INVALID_CREDENTIALS');
      if(mode==='delete'&&(!options.allowDeletion||b.confirm!==true))throw new ApiError(403,'CUSTOMER_DELETION_UNAVAILABLE');
      await db.query("DELETE FROM superez_customer.challenges WHERE expires_at<=clock_timestamp() AND purpose LIKE 'kakao%'");
      await db.query(`INSERT INTO superez_customer.challenges(digest,purpose,expires_at,consent_version,locale,customer_id,session_id)
        VALUES($1,$2,clock_timestamp()+interval '10 minutes',$3,$4,$5,$6)`,
        [scopedSecret(request,token),mode==='sign-in'?'kakao':'kakao-'+mode,consent,b.locale==='vi'?'vi':'ko',session?.id??null,session?.session_id??null]);
    });
    setCookie(reply,token,600,name);
    const params=new URLSearchParams({response_type:'code',client_id:kakao.clientId,redirect_uri:callback,state:token});
    if(mode!=='sign-in')params.set('prompt','login');
    return {url:'https://kauth.kakao.com/oauth/authorize?'+params};
  });

  app.get('/api/v1/customer/kakao/callback',{config:{rateLimit:{max:20,timeWindow:'5 minutes'}}},async(request,reply)=>{
    const callback=customerOrigin(request)+'/api/v1/customer/kakao/callback';
    reply.header('Referrer-Policy','no-referrer');
    const q=request.query as Record<string,unknown>, token=readCookie(request,name);
    setCookie(reply,undefined,undefined,name);
    if(!token||q.state!==token||!credential.test(token))return reply.redirect(customerOrigin(request)+'/account/action#kind=kakao-error');
    const {rows:[claim]}=await pool.query<{consent_version:string|null;locale:'ko'|'vi';purpose:string;customer_id:string|null;session_id:string|null}>(`DELETE FROM superez_customer.challenges
      WHERE digest=$1 AND purpose LIKE 'kakao%' AND expires_at>clock_timestamp()
      RETURNING consent_version,locale,purpose,customer_id,session_id`,[scopedSecret(request,token)]);
    if(!claim||q.error||typeof q.code!=='string'||q.code.length>1024)return reply.redirect(customerOrigin(request)+'/account/action#kind=kakao-error');
    try {
      const params=new URLSearchParams({grant_type:'authorization_code',client_id:kakao.clientId,redirect_uri:callback,code:q.code});
      if(kakao.secret)params.set('client_secret',kakao.secret);
      const exchange=await fetch('https://kauth.kakao.com/oauth/token',{method:'POST',body:params,redirect:'error',signal:AbortSignal.timeout(5000)});
      if(!exchange.ok)throw Error();
      const issued=await exchange.json() as {access_token?:unknown};
      if(typeof issued.access_token!=='string'||!issued.access_token||issued.access_token.length>4096)throw Error();
      const user=await fetch('https://kapi.kakao.com/v2/user/me',{
        headers:{authorization:'Bearer '+issued.access_token},redirect:'error',signal:AbortSignal.timeout(5000),
      });
      if(!user.ok)throw Error();
      const data=await user.json() as {id?:unknown};
      if(typeof data.id!=='number'||!Number.isSafeInteger(data.id)||data.id<1)throw Error();
      const subject=String(data.id);
      const result=await transaction(pool,async db=>{
        await db.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['customer-kakao:'+subject]);
        if(claim.purpose!=='kakao') {
          const current=await identify(db,request,true);
          if(current.id!==claim.customer_id||current.session_id!==claim.session_id)throw new ApiError(401,'SESSION_CHANGED');
          if(claim.purpose==='kakao-link') {
            await db.query("INSERT INTO superez_customer.identities(provider,subject,customer_id) VALUES('kakao',$1,$2)",[subject,current.id]);
            await activity(db,current.id,'kakao_linked');
            return {kind:'linked' as const};
          }
          const match=await db.query("SELECT 1 FROM superez_customer.identities WHERE provider='kakao' AND subject=$1 AND customer_id=$2",[subject,current.id]);
          if(!options.allowDeletion||!match.rowCount)throw new ApiError(403,'REAUTH_REQUIRED');
          await eraseAccount(db,current.id);
          return {kind:'deleted' as const};
        }
        const {rows:[row]}=await db.query<AccountRow>(`SELECT a.* FROM superez_customer.identities i JOIN superez_customer.accounts a ON a.id=i.customer_id
          WHERE i.provider='kakao' AND i.subject=$1 FOR UPDATE OF a`,[subject]);
        if(row) {
          if(row.status!=='active')throw new ApiError(403,'ACCOUNT_LOCKED');
          return {kind:'session' as const,session:await startSession(db,request,row.id,false)};
        }
        if(!claim.consent_version||claim.consent_version!==options.consentVersion)throw new ApiError(422,'CONSENT_REQUIRED');
        const id=randomUUID();
        await db.query("INSERT INTO superez_customer.accounts(id,name,locale,registered_method) VALUES($1,'',$2,'KAKAO')",[id,claim.locale]);
        await db.query("INSERT INTO superez_customer.identities(provider,subject,customer_id) VALUES('kakao',$1,$2)",[subject,id]);
        await db.query('INSERT INTO superez_customer.consents(customer_id,version,locale) VALUES($1,$2,$3)',[id,claim.consent_version,claim.locale]);
        await activity(db,id,'register');
        return {kind:'session' as const,session:await startSession(db,request,id,false)};
      });
      if(result.kind==='linked')return reply.redirect(customerOrigin(request)+'/account/security');
      if(result.kind==='deleted') {
        reply.header('Set-Cookie',[name+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
          '__Host-superez-customer=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0']);
        return reply.redirect(customerOrigin(request)+'/');
      }
      // The browser has two unrelated cookies to clear/set on this callback.
      reply.header('Set-Cookie',[name+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
        '__Host-superez-customer='+result.session.token+'; Path=/; HttpOnly; Secure; SameSite=Lax']);
      return reply.redirect(customerOrigin(request)+'/account/profile');
    } catch {
      return reply.redirect(customerOrigin(request)+'/account/action#kind=kakao-error');
    }
  });
}

