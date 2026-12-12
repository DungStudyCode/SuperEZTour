import type { Pool } from 'pg';

export type CustomerMail = {
  to: string; locale: 'ko' | 'vi'; purpose: 'verify' | 'reset' | 'password-changed' | 'email-changed' | 'sessions-revoked';
  link?: string;
};
export type CustomerOptions = {
  origin: string;
  pool?: Pool;
  consentVersion?: string;
  termsUrl?: string;
  privacyUrl?: string;
  deliver?: (message: CustomerMail) => Promise<void>;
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
  const endpoint = env.CUSTOMER_EMAIL_ENDPOINT;
  const secret = env.CUSTOMER_EMAIL_TOKEN;
  if (endpoint) {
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
    deliver: endpoint ? async message => {
      const title = copy[message.locale][message.purpose];
      const response = await fetch(endpoint, {
        method:'POST', redirect:'error', signal:AbortSignal.timeout(5000),
        headers:{'content-type':'application/json', ...(secret && {authorization:'Bearer '+secret})},
        body:JSON.stringify({to:message.to, subject:'Super EZ Tour · '+title,
          text:'Super EZ Tour\n\n'+title+(message.link ? '\n\n'+message.link : ''), locale:message.locale}),
      });
      if (!response.ok) throw Error('Email delivery failed');
      await response.body?.cancel();
    } : undefined,
  };
}

