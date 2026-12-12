import type { Pool } from 'pg';

export type CustomerMail = {
  to: string; locale: 'ko' | 'vi'; purpose: 'verify' | 'reset' | 'password-changed' | 'email-changed' | 'sessions-revoked';
  link?: string;
};
export type CustomerOptions = {
  origin: string;
  reviewEmails?: ReadonlySet<string>;
  publicPassword?: boolean;
  pool?: Pool;
  consentVersion?: string;
  termsUrl?: string;
  privacyUrl?: string;
  deliver?: (message: CustomerMail,id?:string) => Promise<void>;
  mailKey?: Buffer;
  avatarRetentionDays?: number;
  kakao?: { clientId: string; secret?: string };
  allowDeletion?: boolean;
};
const copy = {
  ko: { verify:'이메일 인증', reset:'비밀번호 재설정', 'password-changed':'비밀번호가 변경되었습니다', 'email-changed':'이메일 주소 변경 요청', 'sessions-revoked':'로그인 세션이 종료되었습니다' },
  vi: { verify:'Xác minh email', reset:'Đặt lại mật khẩu', 'password-changed':'Mật khẩu đã thay đổi', 'email-changed':'Yêu cầu đổi địa chỉ email', 'sessions-revoked':'Các phiên đăng nhập đã kết thúc' },
};

export function customerOptions(env: NodeJS.ProcessEnv): CustomerOptions | undefined {
  if (env.CUSTOMER_AUTH_ENABLED !== 'true') return;
  const origin = env.CUSTOMER_AUTH_ORIGIN;
  if (!origin || !['https://superez.site','https://localhost:3443'].includes(origin)) throw Error('Invalid customer origin');
  const policy = [env.CUSTOMER_TERMS_URL, env.CUSTOMER_PRIVACY_URL];
  if (policy.some(Boolean) && (!policy.every(value => URL.parse(value ?? '')?.protocol === 'https:') || !env.CUSTOMER_CONSENT_VERSION)) {
    throw Error('Invalid customer legal configuration');
  }
  if (env.CUSTOMER_AUTH_MODE === 'public-password') {
    const version=env.CUSTOMER_CONSENT_VERSION?.trim();
    if (env.CUSTOMER_PUBLIC_POLICY_APPROVED !== 'true' || !version || version === 'AUTH06-2026-12-13' ||
        policy[0] !== 'https://superez.site/terms' || policy[1] !== 'https://superez.site/privacy' ||
        env.CUSTOMER_REVIEW_EMAILS?.trim()) throw Error('Invalid public customer policy configuration');
    return {origin, publicPassword:true, consentVersion:version, termsUrl:policy[0], privacyUrl:policy[1]};
  }
  if (env.CUSTOMER_AUTH_MODE === 'controlled') {
    const addresses=(env.CUSTOMER_REVIEW_EMAILS ?? '').split(',').map(value=>value.trim().toLowerCase());
    if (!policy.every(Boolean) || !env.CUSTOMER_CONSENT_VERSION?.trim() ||
        addresses.some(value=>!/^([a-z0-9][a-z0-9_-]{0,63})@example\.invalid$/.test(value))) {
      throw Error('Invalid controlled customer configuration');
    }
    return {origin, reviewEmails:new Set(addresses), consentVersion:env.CUSTOMER_CONSENT_VERSION,
      termsUrl:policy[0],privacyUrl:policy[1]};
  }
  if (env.CUSTOMER_AUTH_MODE !== undefined && env.CUSTOMER_AUTH_MODE !== 'verified') throw Error('Invalid customer mode');
  const provider=env.CUSTOMER_EMAIL_PROVIDER ?? 'bridge';
  if(provider!=='bridge'&&provider!=='resend')throw Error('Unknown customer mail provider');
  const resend=provider==='resend';
  const sender=env.CUSTOMER_EMAIL_FROM;
  if(resend && (env.CUSTOMER_EMAIL_ENDPOINT || !sender || !/^[a-z0-9._+-]+@superez\.site$/i.test(sender) ||
      !env.RESEND_API_KEY?.trim()))throw Error('Invalid customer Resend configuration');
  const endpoint = resend ? 'https://api.resend.com/emails' : env.CUSTOMER_EMAIL_ENDPOINT;
  const secret = resend ? env.RESEND_API_KEY : env.CUSTOMER_EMAIL_TOKEN;
  const key=env.CUSTOMER_MAIL_ENCRYPTION_KEY;
  const retention=env.CUSTOMER_AVATAR_RETENTION_DAYS;
  if(retention!==undefined && !/^([0-9]|[1-9][0-9]{1,3})$/.test(retention))throw Error('Invalid avatar retention');
  if (endpoint) {
    if(!key||!/^[a-f0-9]{64}$/i.test(key)||key===secret)throw Error('Independent customer mail key required');
    const url = URL.parse(endpoint);
    const testSink = env.NODE_ENV === 'test' && url?.hostname === '127.0.0.1';
    if (!url || (!testSink && (url.protocol !== 'https:' || !secret)) || url.username || url.password || url.hash) {
      throw Error('Invalid customer email configuration');
    }
  }
  return {
    origin, consentVersion: env.CUSTOMER_CONSENT_VERSION, termsUrl: policy[0], privacyUrl: policy[1],
    kakao:env.CUSTOMER_KAKAO_CLIENT_ID ? {clientId:env.CUSTOMER_KAKAO_CLIENT_ID,secret:env.CUSTOMER_KAKAO_SECRET} : undefined,
    allowDeletion: env.CUSTOMER_DELETION_POLICY_APPROVED === 'true',
    avatarRetentionDays:retention===undefined?undefined:Number(retention),
    mailKey:endpoint&&key?Buffer.from(key,'hex'):undefined,
    deliver: endpoint ? async (message,id) => {
      const title = copy[message.locale][message.purpose];
      const text='Super EZ Tour\n\n'+title+(message.link ? '\n\n'+message.link : '');
      const content={subject:'Super EZ Tour · '+title,text};
      const payload=resend
        ? {...content,from:'Super EZ Tour <'+sender+'>',to:[message.to]}
        : {...content,to:message.to,locale:message.locale};
      const response = await fetch(endpoint, {
        method:'POST', redirect:'error', signal:AbortSignal.timeout(5000),
        headers:{'content-type':'application/json', ...(secret && {authorization:'Bearer '+secret}),...(id&&{'Idempotency-Key':id})},
        body:JSON.stringify(payload),
      });
      if (!response.ok) throw Error('Email delivery failed');
      if(resend) {
        const result=await response.json() as {id?:unknown};
        if(typeof result.id!=='string'||!result.id)throw Error('Resend receipt missing');
        return;
      }
      await response.body?.cancel();
    } : undefined,
  };
}

