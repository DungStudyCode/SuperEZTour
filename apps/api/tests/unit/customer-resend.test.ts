import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import test from 'node:test';
import { customerOptions } from '../../src/modules/customer/options.ts';

test('controlled registration requires explicit synthetic addresses and consent, excludes providers',()=>{
  const env={CUSTOMER_AUTH_ENABLED:'true',CUSTOMER_AUTH_ORIGIN:'https://superez.site',
    CUSTOMER_AUTH_MODE:'controlled',CUSTOMER_CONSENT_VERSION:'v1',CUSTOMER_TERMS_URL:'https://localhost/terms',
    CUSTOMER_PRIVACY_URL:'https://localhost/privacy',CUSTOMER_KAKAO_CLIENT_ID:'unused',CUSTOMER_EMAIL_PROVIDER:'resend'};
  for(const value of [undefined,'','*@example.invalid','real@example.com','a@example.invalid,']) {
    assert.throws(()=>customerOptions({...env,CUSTOMER_REVIEW_EMAILS:value}),/controlled/);
  }
  const valid={...env,CUSTOMER_REVIEW_EMAILS:'A@example.invalid'};
  assert.throws(()=>customerOptions({...valid,CUSTOMER_CONSENT_VERSION:''}));
  const options=customerOptions(valid);
  assert.ok(options);
  assert.ok(options.reviewEmails?.has('a@example.invalid'));
  assert.equal(options.deliver,undefined);
  assert.equal(options.kakao,undefined);
});

test('Resend uses the fixed endpoint, explicit sender, stable retry key and provider receipt',async t=>{
  const env={
    CUSTOMER_AUTH_ENABLED:'true',CUSTOMER_AUTH_ORIGIN:'https://superez.site',
    CUSTOMER_EMAIL_PROVIDER:'resend',CUSTOMER_EMAIL_FROM:'noreply@superez.site',
    RESEND_API_KEY:randomUUID(),CUSTOMER_MAIL_ENCRYPTION_KEY:randomBytes(32).toString('hex'),
  };
  assert.equal(customerOptions({...env,CUSTOMER_AUTH_ENABLED:'false'}),undefined);
  assert.throws(()=>customerOptions({...env,RESEND_API_KEY:''}));
  assert.throws(()=>customerOptions({...env,CUSTOMER_EMAIL_ENDPOINT:'https://example.invalid'}));
  assert.throws(()=>customerOptions({...env,CUSTOMER_EMAIL_FROM:'x@example.invalid'}));
  const send=customerOptions(env)!.deliver!;
  const id=randomUUID();
  const link='https://superez.site/account/action#kind=verify&token='+randomUUID();
  const message={to:'qa@example.invalid',purpose:'verify',locale:'ko',link} as const;
  let attempt=0;
  const calls=t.mock.method(globalThis,'fetch',async(url:string,init:RequestInit)=>{
    assert.equal(url,'https://api.resend.com/emails');
    assert.equal(init.method,'POST');
    assert.equal(init.redirect,'error');
    const headers=new Headers(init.headers);
    assert.equal(headers.get('Idempotency-Key'),id);
    assert.ok(headers.get('Authorization')==='Bearer '+env.RESEND_API_KEY);
    const body=JSON.parse(String(init.body));
    assert.deepEqual(body.to,[message.to]);
    assert.equal(body.from,'Super EZ Tour <noreply@superez.site>');
    assert.ok(!('locale' in body));
    assert.ok(body.text.includes(link));
    if(++attempt===1)return Response.json({},{status:429});
    return Response.json(attempt===2?{}:{id:randomUUID()});
  });
  await assert.rejects(send(message,id),/delivery failed/);
  await assert.rejects(send(message,id),/receipt missing/);
  await send(message,id);
  assert.equal(calls.mock.callCount(),3);
});
