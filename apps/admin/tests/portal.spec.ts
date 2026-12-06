import {test,expect} from '@playwright/test';
import type { Page } from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {execFile,spawn} from 'node:child_process';
import {promisify} from 'node:util';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {synthetic} from '../../api/tests/fixtures/setup.ts';
import {disposableConfig} from '../../api/tests/support/disposable-config.ts';
import {testClusterDir,verifyPool} from '../../api/tests/support/database-target-guard.ts';
import {createPool} from '../../api/src/database/pool.ts';

const adminOrigin='http://127.0.0.1:'+(process.env.SUPEREZ_ADMIN_E2E_PORT??'4302');
const apiOrigin='http://127.0.0.1:'+(process.env.SUPEREZ_ADMIN_API_PORT??'3103');

async function logoutFromMenu(page:Page){
 await page.getByLabel('Menu tài khoản').click();
 await page.getByRole('button',{name:'Đăng xuất'}).click();
}

async function login(page:Page,email:string,password:string){
 await page.goto('login');
 await page.getByLabel('Email công việc').fill(email);
 await page.getByLabel('Mật khẩu',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Đăng nhập'}).click();
}
test('Vietnamese Admin and Consultant workflows on PostgreSQL',async({page,browser,request})=>{
 page.on('response',response=>{
  const path=new URL(response.url()).pathname;
  if(/^(\/api\/v1\/admin\/auth\/(csrf|login|me)|\/api\/v1\/admin\/employees)$/.test(path))
   console.log('T2 HTTP',response.request().method(),path,response.status());
 });
 const realRestore=process.env.SUPEREZ_REAL_BFCACHE==='true';
 const literalMarkup=process.env.SUPEREZ_LITERAL_MARKUP==='true';
 const pageShows:boolean[]=[];
 if(realRestore){
  page.on('console',message=>{
   if(message.text()==='S4 page restored' || message.text()==='S4 document loaded')
    pageShows.push(message.text()==='S4 page restored');
  });
  await page.addInitScript(()=>window.addEventListener('pageshow',event=>
   console.info(event.persisted?'S4 page restored':'S4 document loaded')));
 }
 const admin=process.env.SUPEREZ_ADMIN_E2E_EMAIL!,password=process.env.SUPEREZ_ADMIN_E2E_PASSWORD!;
 const suffix=randomUUID().slice(0,8),staff='admin-ui-'+suffix+'@example.test',staffLabel='Tư vấn kiểm thử '+suffix;
 const fixture=synthetic();fixture.trip.specialRequests=literalMarkup?'<b>한국어 테스트 요청</b>':'한국어 테스트 요청';
 if(literalMarkup)fixture.traveler.name='<b>QA synthetic name</b>';
 const lead=await request.post(apiOrigin+'/api/v1/leads',{headers:{'Idempotency-Key':randomUUID()},data:fixture});
 expect(lead.status()).toBe(201);
 const reference=(await lead.json()).reference as string;
 await login(page,admin,password);
 await expect(page.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
 await expect(page.getByText('Chưa phân công',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Nhân viên',exact:true}).click();
 await page.getByRole('button',{name:'Tạo nhân viên'}).click();
 const create=page.getByRole('dialog',{name:'Tạo nhân viên'});
 await create.getByLabel('Email công việc').fill(staff);
 await create.getByLabel('Tên hiển thị').fill(staffLabel);
 const creation=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/v1/admin/employees'&&r.request().method()==='POST');
 await create.getByRole('button',{name:'Tạo nhân viên'}).click();
 expect((await creation).status(),'Create employee HTTP status').toBe(201);
 const oneTime=page.getByRole('dialog',{name:'Mật khẩu tạm'});
 await expect(oneTime).toBeVisible();
 const temporary=await oneTime.locator('.secret').innerText();
 await oneTime.getByRole('button',{name:'Đã hiểu'}).click();
 await expect(oneTime).toHaveCount(0);
 await page.getByRole('link',{name:'Khách hàng & Tư vấn',exact:true}).click();
 await page.getByLabel('Mã lead chính xác').fill(reference);
 await page.getByRole('button',{name:'Lọc',exact:true}).click();
 await page.getByRole('link',{name:reference}).click();
 const drawer=page.getByRole('dialog',{name:reference});
 await expect(drawer).toBeVisible();
 if(literalMarkup){
  await expect(drawer.getByText('<***',{exact:true})).toBeVisible();
  await expect(drawer.getByText(fixture.traveler.name,{exact:true})).toHaveCount(0);
  await expect(drawer.getByText(fixture.trip.preferences.attractionIds.join(', '),{exact:true})).toBeVisible();
  await expect(drawer.locator('b')).toHaveCount(0);
 }
 await expect(drawer.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
 const leadPath=new URL(page.url()).pathname;
 await drawer.getByRole('button',{name:'Phân công',exact:true}).click();
 const assign=page.getByRole('dialog',{name:'Phân công lead'});
 await assign.getByRole('combobox',{name:'Chuyên viên tư vấn'}).selectOption({label:staffLabel});
 await assign.getByRole('button',{name:'Xác nhận'}).click();
 await expect(assign).toHaveCount(0);
 await drawer.getByRole('button',{name:'Mở yêu cầu đặc biệt'}).click();
 const reveal=page.getByRole('dialog',{name:'Mở yêu cầu đặc biệt'});
 await reveal.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('CONSULTATION_PREPARATION');
 const disclosureResponse=page.waitForResponse(response=>response.url().endsWith('/special-requests-reveal'));
 await reveal.getByRole('button',{name:'Xác nhận mở'}).click();
 expect((await disclosureResponse).headers()['cache-control']).toBe('no-store');
 await expect(reveal.getByText(fixture.trip.specialRequests,{exact:true})).toBeVisible();
 if(literalMarkup)await expect(reveal.locator('b')).toHaveCount(0);
 expect(await page.evaluate(value=>Object.values(localStorage).concat(Object.values(sessionStorage)).some(v=>v.includes(value)),fixture.trip.specialRequests)).toBe(false);
 expect(await page.evaluate(async()=>({databases:(await indexedDB.databases()).length,caches:(await caches.keys()).length}))).toEqual({databases:0,caches:0});
 await reveal.getByRole('button',{name:'Ẩn thông tin'}).click();
 await expect(page.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
 if(realRestore){
  await drawer.getByRole('button',{name:'Mở yêu cầu đặc biệt'}).click();
  await reveal.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('CONSULTATION_PREPARATION');
  await reveal.getByRole('button',{name:'Xác nhận mở'}).click();
  await expect(reveal.getByText(fixture.trip.specialRequests,{exact:true})).toBeVisible();
  const restoreUrl=page.url();
  pageShows.length=0;
  await page.goto('about:blank');
  pageShows.length=0;
  // A restored document does not emit a new load event.
  await page.evaluate(()=>history.back());
  await expect(page).toHaveURL(restoreUrl);
  await expect(drawer).toBeVisible();
  await expect(page.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
  await expect.poll(()=>pageShows.length).toBeGreaterThan(0);
  console.log('S4 actual cross-document Back pageshow.persisted',pageShows.at(-1));
 }
 await drawer.getByRole('button',{name:'Mở yêu cầu đặc biệt'}).click();
 await reveal.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('CONSULTATION_PREPARATION');
 await reveal.getByRole('button',{name:'Xác nhận mở'}).click();
 await expect(reveal.getByText(fixture.trip.specialRequests,{exact:true})).toBeVisible();
 if(realRestore)await page.evaluate(()=>history.back());
 else await page.goBack();
 await expect(drawer).toBeHidden();
 if(realRestore)await page.evaluate(()=>history.forward());
 else await page.goForward();
 await expect(drawer).toBeVisible();
 await expect(page.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
 await drawer.getByRole('button',{name:'Ghi chú',exact:true}).click();
 await drawer.getByLabel('Ghi chú nội bộ').fill('Ghi chú kiểm thử <b>한국어</b>');
 await drawer.getByRole('button',{name:'Thêm ghi chú'}).click();
 await expect(drawer.getByText('Ghi chú kiểm thử <b>한국어</b>',{exact:true})).toBeVisible();
 await expect(drawer.locator('b').filter({hasText:'한국어'})).toHaveCount(0);
 await drawer.getByRole('button',{name:'Hoạt động',exact:true}).click();
 await expect(drawer.getByText('Đã thêm ghi chú',{exact:true})).toBeVisible();
 if(literalMarkup){
  const invalidSearch=await page.request.get(adminOrigin+'/api/v1/admin/leads',{
   params:{reference:fixture.trip.specialRequests},
  });
  expect(invalidSearch.status()).toBe(422);
  expect(await invalidSearch.text()).not.toContain(fixture.trip.specialRequests);
  const invalidDetail=await page.request.get(adminOrigin+'/api/v1/admin/leads/'+encodeURIComponent(fixture.trip.specialRequests));
  expect(invalidDetail.status()).toBe(422);
  expect(await invalidDetail.text()).not.toContain(fixture.trip.specialRequests);
  const listPath=leadPath.slice(0,leadPath.lastIndexOf('/'));
  const marker=fixture.trip.specialRequests;
  await page.goto(listPath);
  await page.getByLabel('Mã lead chính xác').fill(marker);
  await page.getByRole('button',{name:'Lọc',exact:true}).click();
  await expect(page.getByRole('alert')).toHaveText('Nhập đầy đủ mã lead bắt đầu bằng SEZ-.');

  const browserError=page.waitForResponse(response=>response.url().includes('/api/v1/admin/leads?')&&response.status()===422);
  await page.goto(listPath+'?'+new URLSearchParams({reference:marker}));
  expect((await browserError).status()).toBe(422);
  const alert=page.getByRole('alert');
  await expect(alert).toBeVisible();
  await expect(alert).not.toContainText(marker);
  await expect(alert.locator('b')).toHaveCount(0);

  await page.goto(listPath+'/'+encodeURIComponent(marker));
  const invalidDrawer=page.getByRole('dialog',{name:'Không tìm thấy lead'});
  await expect(invalidDrawer).toBeVisible();
  await expect(invalidDrawer).not.toContainText(marker);
  await expect(invalidDrawer.locator('b')).toHaveCount(0);
  await page.goto(leadPath);
  await expect(drawer).toBeVisible();
 }
 const context=await browser.newContext({baseURL:adminOrigin+'/admin/',viewport:{width:390,height:844}});
 try{
  const consultant=await context.newPage();
  await login(consultant,staff,temporary);
  await expect(consultant.getByRole('heading',{name:'Đặt mật khẩu mới'})).toBeVisible();
  await consultant.getByLabel('Mật khẩu mới',{exact:true}).fill(password);
  await consultant.getByLabel('Nhập lại mật khẩu').fill(password);
  await consultant.getByRole('button',{name:'Đổi mật khẩu'}).click();
  await expect(consultant.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
  await expect(consultant.getByText('Chưa phân công',{exact:true})).toHaveCount(0);
  await consultant.goto('employees');
  await expect(consultant.getByText('Bạn không có quyền xem trang này.')).toBeVisible();
  await consultant.goto(leadPath);
  const assigned=consultant.getByRole('dialog',{name:reference});
  await expect(assigned).toBeVisible();
  await expect(assigned.getByRole('button',{name:'Phân công',exact:true})).toHaveCount(0);
  await assigned.getByRole('button',{name:'Chuyển trạng thái'}).click();
  await consultant.getByRole('dialog',{name:'Cập nhật trạng thái'}).getByRole('button',{name:'Xác nhận'}).click();
  await expect(assigned.getByText('Đã liên hệ',{exact:true})).toBeVisible();
  const pathname='/api/v1'+leadPath;
  const csrf=(await (await page.request.get(adminOrigin+'/api/v1/admin/auth/csrf')).json()).csrfToken;
  const snapshot=await page.request.get(adminOrigin+pathname);
  expect(snapshot.status()).toBe(200);
  const originalAssignee=(await snapshot.json()).assigneeId;
  const assignTo=async(assigneeId:string|null)=>{
    const detail=await page.request.get(adminOrigin+pathname);
    expect(detail.status()).toBe(200);
    const result=await page.request.patch(adminOrigin+pathname+'/assignment',{
      headers:{Origin:adminOrigin,'X-CSRF-Token':csrf,'If-Match':(await detail.json()).mutationTag},
      data:{assigneeId},
    });
    expect(result.status()).toBe(200);
  };
  const consultantReveal=consultant.getByRole('dialog',{name:'Mở yêu cầu đặc biệt'});
  async function submitDisclosure(){
    await assigned.getByRole('button',{name:'Mở yêu cầu đặc biệt'}).click();
    await consultantReveal.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('CONSULTATION_PREPARATION');
    await consultantReveal.getByRole('button',{name:'Xác nhận mở'}).click();
  }
  const marker=consultant.getByText(fixture.trip.specialRequests,{exact:true});
  await submitDisclosure();
  await expect(marker).toBeVisible();
  const revokedAt=performance.now();
  const denied=consultant.waitForResponse(response=>new URL(response.url()).pathname===pathname&&response.status()===404);
  await assignTo(null);
  await denied;
  await expect(marker).toHaveCount(0);
  await expect(assigned).toBeHidden();
  console.log('S1 active disclosure cleared after assignment change ms',Math.round(performance.now()-revokedAt));
  expect((await consultant.request.get(adminOrigin+pathname)).status()).toBe(404);
  const consultantCsrf=(await (await consultant.request.get(adminOrigin+'/api/v1/admin/auth/csrf')).json()).csrfToken;
  expect((await consultant.request.post(adminOrigin+pathname+'/special-requests-reveal',{
    headers:{Origin:adminOrigin,'X-CSRF-Token':consultantCsrf},data:{reasonCode:'CONSULTATION_PREPARATION'},
  })).status()).toBe(404);
  expect((await consultant.request.patch(adminOrigin+pathname+'/status',{
    headers:{Origin:adminOrigin,'X-CSRF-Token':consultantCsrf,'If-Match':(await snapshot.json()).mutationTag},
    data:{status:'CONSULTING'},
  })).status()).toBe(404);
  const nextEmail='admin-ui-next-'+suffix+'@example.test';
  const nextEmployee=await page.request.post(adminOrigin+'/api/v1/admin/employees',{
    headers:{Origin:adminOrigin,'X-CSRF-Token':csrf},
    data:{email:nextEmail,displayName:'Tư vấn nhận phân công '+suffix,role:'CONSULTANT'},
  });
  expect(nextEmployee.status()).toBe(201);
  const nextStaff=await nextEmployee.json();
  await assignTo(originalAssignee);
  await consultant.reload();
  await expect(assigned).toBeVisible();
  function gate<T>(){
    let open!:(value:T)=>void;
    const promise=new Promise<T>(resolve=>{open=resolve;});
    return {promise,resolve:open};
  }
  if(process.env.SUPEREZ_CLOSURE_CLOSE==='true'){
    const received=gate<number>();
    const resume=gate<void>();
    const settled=gate<void>();
    await consultant.route('**/special-requests-reveal',async route=>{
      const response=await route.fetch();
      received.resolve(response.status());
      await resume.promise;
      try{await route.fulfill({response});}finally{settled.resolve();}
    },{times:1});
    try{
      await submitDisclosure();
      expect(await received.promise).toBe(200);
      await consultantReveal.getByRole('button',{name:'Đóng',exact:true}).click();
      await expect(consultantReveal).toBeHidden();
    }finally{resume.resolve();}
    await settled.promise;
    await expect(marker).toHaveCount(0);
    console.log('T3 held disclosure discarded after close');
  }
  const held=gate<number>();
  const release=gate<void>();
  const offered=gate<void>();
  await consultant.route('**/special-requests-reveal',async route=>{
    const response=await route.fetch();
    held.resolve(response.status());
    await release.promise;
    try{await route.fulfill({response});}finally{offered.resolve();}
  },{times:1});
  try{
    await submitDisclosure();
    expect(await held.promise).toBe(200);
    const revoked=consultant.waitForResponse(response=>new URL(response.url()).pathname===pathname&&response.status()===404);
    await assignTo(nextStaff.employee.id);
    await revoked;
    await expect(consultantReveal).toBeHidden();
  } finally {release.resolve();}
  await offered.promise;
  await expect(marker).toHaveCount(0);
  const recipient=await browser.newContext({baseURL:adminOrigin+'/admin/'});
  try{
    const nextConsultant=await recipient.newPage();
    let recipientRestored=false;
    if(realRestore){
     nextConsultant.on('console',message=>{
      if(message.text()==='S4 recipient restored')recipientRestored=true;
     });
     await nextConsultant.addInitScript(()=>window.addEventListener('pageshow',event=>{
      if(event.persisted)console.info('S4 recipient restored');
     }));
    }
    await login(nextConsultant,nextEmail,nextStaff.temporaryPassword);
    await expect(nextConsultant.getByRole('heading',{name:'Đặt mật khẩu mới'})).toBeVisible();
    await nextConsultant.getByLabel('Mật khẩu mới',{exact:true}).fill(password);
    await nextConsultant.getByLabel('Nhập lại mật khẩu',{exact:true}).fill(password);
    await nextConsultant.getByRole('button',{name:'Đổi mật khẩu'}).click();
    await expect(nextConsultant.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
    await nextConsultant.goto(leadPath);
    await expect(nextConsultant.getByRole('dialog',{name:reference})).toBeVisible();
    await expect(nextConsultant.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
    const transition=process.env.SUPEREZ_HELD_SESSION_TRANSITION;
    if(transition){
     const received=gate<number>(),resume=gate<void>(),settled=gate<void>();
     await nextConsultant.route('**/special-requests-reveal',async route=>{
      const response=await route.fetch();
      received.resolve(response.status());
      await resume.promise;
      try{await route.fulfill({response});}finally{settled.resolve();}
     },{times:1});
     const track=nextConsultant.getByRole('dialog',{name:'Mở yêu cầu đặc biệt'});
     try{
      await nextConsultant.getByRole('button',{name:'Mở yêu cầu đặc biệt'}).click();
      await track.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('CONSULTATION_PREPARATION');
      await track.getByRole('button',{name:'Xác nhận mở'}).click();
      expect(await received.promise).toBe(200);
      if(transition==='switch-lead'){
       const input=synthetic();
       input.trip.specialRequests='Alternate synthetic Lead';
       const submission=await request.post(apiOrigin+'/api/v1/leads',{
        headers:{'Idempotency-Key':randomUUID()},data:input,
       });
       expect(submission.status()).toBe(201);
       const {reference:nextReference}=await submission.json();
       const list=await page.request.get(adminOrigin+'/api/v1/admin/leads',{params:{reference:nextReference}});
       expect(list.status()).toBe(200);
       const [target]=(await list.json()).items;
       const assigned=await page.request.patch(adminOrigin+'/api/v1/admin/leads/'+target.id+'/assignment',{
        headers:{Origin:adminOrigin,'X-CSRF-Token':csrf,'If-Match':target.mutationTag},
        data:{assigneeId:nextStaff.employee.id},
       });
       expect(assigned.status()).toBe(200);
       await nextConsultant.goto('/admin/leads/'+target.id);
       await expect(nextConsultant.getByRole('dialog',{name:nextReference})).toBeVisible();
      }else if(transition==='logout'){
       const peer=await recipient.newPage();
       await peer.goto('dashboard');
       await logoutFromMenu(peer);
       await expect(peer.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible();
      }else if(transition==='expiry'){
       process.loadEnvFile(process.env.SUPEREZ_ADMIN_E2E_ENV!);
       const {config,record}=await disposableConfig('migrator');
       const owner=createPool(config,()=>{});
       try{
        await verifyPool(owner,record,'migrator');
        const session=(await recipient.cookies(adminOrigin+pathname)).find(cookie=>cookie.name==='sez_admin_local');
        assert.ok(session);
        const tokenDigest=createHash('sha256').update(session.value).digest('hex');
        const changed=await owner.query(`UPDATE superez_admin.employee_sessions
          SET created_at=clock_timestamp()-interval '9 hours',last_activity_at=clock_timestamp()-interval '9 hours',
              idle_until=clock_timestamp()-interval '2 hours',absolute_until=clock_timestamp()-interval '1 hour'
          WHERE token_digest=$1 AND employee_id=$2`,[tokenDigest,nextStaff.employee.id]);
        assert.equal(changed.rowCount,1);
       }finally{await owner.end();}
      }else{
       expect(['disable','change-role','revoke-sessions','restore']).toContain(transition);
       if(transition==='restore')await nextConsultant.goto('about:blank');
       const employeeUrl=adminOrigin+'/api/v1/admin/employees/'+nextStaff.employee.id;
       const currentEmployee=await page.request.get(employeeUrl);
       expect(currentEmployee.status()).toBe(200);
       const action=transition==='restore'?'revoke-sessions':transition;
       const mutation=await page.request.post(employeeUrl+'/'+action,{
        headers:{Origin:adminOrigin,'X-CSRF-Token':csrf,'If-Match':'"'+(await currentEmployee.json()).version+'"'},
        data:transition==='change-role'?{role:'ADMIN'}:{},
       });
       expect(mutation.status()).toBe(200);
       if(transition==='restore'){
        await nextConsultant.evaluate(()=>history.back());
        await expect.poll(()=>recipientRestored).toBe(true);
       }
      }
      // Session invalidation can arrive at the next eight-second SSE check.
      if(transition!=='switch-lead')await expect(nextConsultant.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible({timeout:15000});
     }finally{resume.resolve();}
     await settled.promise;
     await expect(nextConsultant.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
     console.log('T3 stale disclosure discarded after',transition);
    }
    if(realRestore&&!transition){
     await nextConsultant.getByRole('button',{name:'Mở yêu cầu đặc biệt'}).click();
     const privateDialog=nextConsultant.getByRole('dialog',{name:'Mở yêu cầu đặc biệt'});
     await privateDialog.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('CONSULTATION_PREPARATION');
     await privateDialog.getByRole('button',{name:'Xác nhận mở'}).click();
     const recipientMarker=nextConsultant.getByText(fixture.trip.specialRequests,{exact:true});
     await expect(recipientMarker).toBeVisible();
     await nextConsultant.goto('about:blank');
     if(process.env.SUPEREZ_CLOSURE_FROZEN_ASSIGNMENT==='true'){
      await assignTo(originalAssignee);
      await nextConsultant.evaluate(()=>history.back());
      await expect(nextConsultant.getByRole('dialog',{name:'Chi tiết lead'})).toBeVisible();
      await expect(recipientMarker).toHaveCount(0);
      await expect.poll(()=>recipientRestored).toBe(true);
      expect((await nextConsultant.request.get(adminOrigin+pathname)).status()).toBe(404);
      console.log('T5 persisted assignment restore denied');
     }else{
     const employeeUrl=adminOrigin+'/api/v1/admin/employees/'+nextStaff.employee.id;
     const currentEmployee=await page.request.get(employeeUrl);
     expect(currentEmployee.status()).toBe(200);
     const revoke=await page.request.post(employeeUrl+'/revoke-sessions',{
      headers:{Origin:adminOrigin,'X-CSRF-Token':csrf,'If-Match':'"'+(await currentEmployee.json()).version+'"'},
      data:{},
     });
     expect(revoke.status()).toBe(200);
     await nextConsultant.evaluate(()=>history.back());
     await expect(nextConsultant.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible();
     await expect(recipientMarker).toHaveCount(0);
     console.log('S4 Back after session revoked pageshow.persisted',recipientRestored);
     }
    }
  } finally {await recipient.close();}
  await consultant.goto('dashboard');
  await logoutFromMenu(consultant);
  await expect(consultant.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible();
 }finally{await context.close();}
});

test('Admin paging, stale version recovery, employee actions and cross-tab logout', async({page,request,context})=>{
 const admin=process.env.SUPEREZ_ADMIN_E2E_EMAIL!,password=process.env.SUPEREZ_ADMIN_E2E_PASSWORD!;
 const fixture=synthetic();
 const records=await Promise.all(Array.from({length:26},()=>request.post(apiOrigin+'/api/v1/leads',{
   headers:{'Idempotency-Key':randomUUID()},data:fixture,
 })));
 expect(records.every(r=>r.status()===201)).toBe(true);
 const target=(await records[0].json()).reference as string;
 await login(page,admin,'Wrong synthetic password');
 await expect(page.getByRole('alert')).toContainText('Email hoặc mật khẩu chưa đúng.');
 await login(page,admin,password);
 await expect(page.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Khách hàng & Tư vấn',exact:true}).click();
 await page.getByRole('combobox',{name:'Trạng thái'}).selectOption('NEW');
 await page.getByRole('combobox',{name:'Sắp xếp'}).selectOption('oldest');
 await page.getByRole('button',{name:'Lọc',exact:true}).click();
 await expect(page.getByRole('button',{name:'Trang sau'})).toBeEnabled();
 await page.getByRole('button',{name:'Trang sau'}).click();
 await expect(page).toHaveURL(/cursor=/);
 await page.getByRole('button',{name:'Trang trước'}).click();
 await expect(page).not.toHaveURL(/cursor=/);
 await page.getByLabel('Mã lead chính xác').fill(target);
 await page.getByRole('button',{name:'Lọc',exact:true}).click();
 await page.getByRole('link',{name:target}).click();
 const drawer=page.getByRole('dialog',{name:target});
 await expect(drawer).toBeVisible();
 const leadPath=new URL(page.url()).pathname.replace('/admin','/api/v1/admin');
 await drawer.getByRole('button',{name:'Mở thông tin liên hệ'}).click();
 const reveal=page.getByRole('dialog',{name:'Mở thông tin liên hệ'});
 await reveal.getByRole('combobox',{name:'Lý do',exact:true}).selectOption('INITIAL_CONTACT');
 await reveal.getByRole('button',{name:'Xác nhận mở'}).click();
 await expect(reveal.getByText(fixture.traveler.name,{exact:true})).toBeVisible();
 await reveal.getByRole('button',{name:'Ẩn thông tin'}).click();
 await drawer.getByRole('button',{name:'Chuyển trạng thái'}).click();
 const response=await page.request.get(adminOrigin+leadPath);
 const token=await page.request.get(adminOrigin+'/api/v1/admin/auth/csrf');
 const tag=(await response.json()).mutationTag as string;
 const updated=await page.request.patch(adminOrigin+leadPath+'/status',{
   data:{status:'CONTACTED'},headers:{'If-Match':tag,'X-CSRF-Token':(await token.json()).csrfToken,Origin:adminOrigin},
 });
 expect(updated.status()).toBe(200);
 const stale=page.getByRole('dialog',{name:'Cập nhật trạng thái'});
 await stale.getByRole('button',{name:'Xác nhận'}).click();
 await expect(stale.getByText(/Dữ liệu vừa thay đổi/)).toBeVisible();
 await stale.getByRole('button',{name:'Tải lại lead'}).click();
 await drawer.getByRole('button',{name:'Đóng lead',exact:true}).click();
 const closing=page.getByRole('dialog',{name:'Đóng lead',exact:true});
 await closing.getByRole('combobox',{name:'Lý do đóng'}).selectOption('NO_RESPONSE');
 await closing.getByRole('button',{name:'Xác nhận'}).click();
 await expect(drawer.getByText('Đã đóng',{exact:true})).toBeVisible();
 await drawer.getByRole('button',{name:'Mở lại lead'}).click();
 const reopening=page.getByRole('dialog',{name:'Mở lại lead'});
 await reopening.getByLabel('Lý do mở lại').fill('Xác minh lại với khách');
 const reopenResponse=page.waitForResponse(result=>new URL(result.url()).pathname===leadPath+'/reopen'&&result.request().method()==='POST');
 await reopening.getByRole('button',{name:'Xác nhận'}).click();
 const reopened=await reopenResponse;
 expect(reopened.status()).toBe(200);
 expect((await reopened.json()).status).toBe('CONTACTED');
 const persisted=await page.request.get(adminOrigin+leadPath);
 expect(persisted.status()).toBe(200);
 expect((await persisted.json()).status).toBe('CONTACTED');
 await expect(drawer.getByText('Đã liên hệ',{exact:true})).toBeVisible();
 await drawer.getByRole('button',{name:'Đóng',exact:true}).click();
 await page.getByRole('link',{name:'Nhân viên',exact:true}).click();
 const suffix=randomUUID().slice(0,8),staffName='Nhân viên '+suffix;
 await page.getByRole('button',{name:'Tạo nhân viên'}).click();
 const create=page.getByRole('dialog',{name:'Tạo nhân viên'});
 await create.getByLabel('Email công việc').fill('ui-actions-'+suffix+'@example.test');
 await create.getByLabel('Tên hiển thị').fill(staffName);
 await create.getByRole('button',{name:'Tạo nhân viên'}).click();
 await page.getByRole('dialog',{name:'Mật khẩu tạm'}).getByRole('button',{name:'Đã hiểu'}).click();
 let name=staffName;
 const employeeAction=async (action:string,label:string,modify?: (d:ReturnType<Page['getByRole']>)=>Promise<void>)=>{
   await page.getByRole('combobox',{name:'Thao tác cho '+name,exact:true}).selectOption(action);
   const modal=page.getByRole('dialog',{name:label,exact:true});
   if(modify)await modify(modal);
   await modal.getByRole('button',{name:label,exact:true}).click();
   await expect(modal).toHaveCount(0);
 };
 await employeeAction('profile','Sửa tên hiển thị',d=>d.getByLabel('Tên hiển thị').fill(staffName+' mới'));name+=' mới';
 await employeeAction('change-role','Đổi vai trò',d=>d.getByRole('combobox',{name:'Vai trò'}).selectOption('ADMIN').then(()=>{}));
 await employeeAction('disable','Vô hiệu hóa');
 await employeeAction('reactivate','Kích hoạt lại');
 await employeeAction('reset-password','Đặt lại mật khẩu');
 await page.getByRole('dialog',{name:'Mật khẩu tạm'}).getByRole('button',{name:'Đã hiểu'}).click();
 await employeeAction('revoke-sessions','Thu hồi phiên');
 await page.getByRole('link',{name:'Tài khoản',exact:true}).first().click();
 const newPassword=password+' revised';
 await page.getByLabel('Mật khẩu hiện tại').fill(password);
 await page.getByLabel('Mật khẩu mới',{exact:true}).fill(newPassword);
 await page.getByLabel('Nhập lại mật khẩu').fill(newPassword);
 await page.getByRole('button',{name:'Đổi mật khẩu'}).click();
 await expect(page.getByText('Đã đổi mật khẩu.',{exact:true})).toBeVisible();
 await page.getByLabel('Mật khẩu hiện tại').fill(newPassword);
 await page.getByLabel('Mật khẩu mới',{exact:true}).fill(password);
 await page.getByLabel('Nhập lại mật khẩu').fill(password);
 await page.getByRole('button',{name:'Đổi mật khẩu'}).click();
 await expect(page.getByText('Đã đổi mật khẩu.',{exact:true})).toBeVisible();
 const other=await context.newPage();
 await other.goto('dashboard');
 context.on('response',response=>{
   const path=new URL(response.url()).pathname;
   if(path.startsWith('/api/v1/admin/')&&(response.status()>=400||path.includes('/auth/')))
     console.log('Admin session diagnostic',response.request().method(),path,response.status());
 });
 await expect(other.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
 const recheck=other.waitForResponse(response=>response.url().endsWith('/api/v1/admin/auth/me'));
 await other.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
 expect((await recheck).status()).toBe(200);
 if(process.env.SUPEREZ_LIFECYCLE_UI==='true'){
  await page.route('**/api/v1/admin/auth/logout',route=>route.fulfill({
   status:429,headers:{'Retry-After':'60'},
   json:{error:{code:'RATE_LIMITED',requestId:'qa-final-rate-limit',fields:[]}},
  }),{times:1});
  await logoutFromMenu(page);
  await expect(page.getByText('Không thể xác minh phiên đăng nhập.')).toBeVisible();
  await expect(page.getByRole('link',{name:'Khách hàng & Tư vấn',exact:true})).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Đăng nhập quản trị'})).toHaveCount(0);
  await page.getByRole('button',{name:'Thử lại'}).click();
  await expect(page.getByLabel('Menu tài khoản')).toBeVisible();
 }
 const oldSession=(await context.cookies(adminOrigin+'/api/v1/admin/auth/me')).find(cookie=>cookie.name==='sez_admin_local');
 expect(oldSession).toBeDefined();
 const frozen=process.env.SUPEREZ_CLOSURE_FROZEN==='true'?await context.newPage():undefined;
 let restored=false;
 if(frozen){
  frozen.on('console',message=>{if(message.text()==='T5 persisted logout restore')restored=true;});
  await frozen.addInitScript(()=>window.addEventListener('pageshow',event=>{
   if(event.persisted)console.info('T5 persisted logout restore');
  }));
  await frozen.goto('dashboard');
  await expect(frozen.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
  await frozen.goto('about:blank');
 }
 const logout=page.waitForResponse(response=>response.url().endsWith('/api/v1/admin/auth/logout'));
 await logoutFromMenu(page);
 expect((await logout).status()).toBe(204);
 await expect(other.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible();
 const protectedRead=await other.request.get(adminOrigin+'/api/v1/admin/leads');
 expect([401,429]).toContain(protectedRead.status());
 expect((await protectedRead.json()).items).toBeUndefined();
 const staleSession=await request.get(adminOrigin+'/api/v1/admin/auth/csrf',{
   headers:{Cookie:oldSession!.name+'='+oldSession!.value},
 });
 expect(staleSession.status()).toBe(401);
 if(frozen){
  await frozen.evaluate(()=>history.back());
  await expect(frozen.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible();
  await expect(frozen.getByRole('heading',{name:'Tổng quan',exact:true})).toHaveCount(0);
  const reasons=await frozen.evaluate(()=>{
   const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming&{
    notRestoredReasons?:{reasons?:{reason:string}[]};
   };
   return nav?.notRestoredReasons?.reasons?.map(({reason})=>reason)??[];
  });
  console.log('T5 logout restored from BFCache',restored,'not-restored-reasons',reasons);
 }
});

test('Admin shows unavailable state during owned PostgreSQL outage and recovers',async({page,request})=>{
 test.skip(process.env.SUPEREZ_ADMIN_E2E_OUTAGE!=='true','Requires an explicitly identified task-owned test cluster');
 const envFile=process.env.SUPEREZ_ADMIN_E2E_ENV!;
 process.loadEnvFile(envFile);
 const {config,record}=await disposableConfig('migrator');
 const owner=createPool(config,()=>{});
 try{
  await login(page,process.env.SUPEREZ_ADMIN_E2E_EMAIL!,process.env.SUPEREZ_ADMIN_E2E_PASSWORD!);
  await expect(page.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
  await verifyPool(owner,record,'migrator');
  const [pid]=(await readFile(resolve(testClusterDir,'postmaster.pid'),'utf8')).split(/\r?\n/);
  assert.equal(pid,process.env.SUPEREZ_ADMIN_E2E_POSTMASTER_PID);
  const {rows:[external]}=await owner.query("SELECT count(*)::int AS n FROM pg_stat_activity WHERE backend_type='client backend' AND datname IS DISTINCT FROM current_database()");
  assert.equal(external.n,0);
  const bin=resolve(testClusterDir,'../distribution-17.12-2/pgsql/bin');
  const pgCtl=resolve(bin,'pg_ctl.exe'),postgres=resolve(bin,'postgres.exe');
  for(const [file,digest] of [[postgres,'009400781dbc21e147edaaffc0798d1815aa7dcc5ed58e3992bd7e5dc0893a1e'],
     [pgCtl,'4aedf7241b0708aa2d05c3c4d7d55ab18d9e9812a9d35ee20cadee2eb768ce2f']]){
    assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),digest);
  }
  await promisify(execFile)(pgCtl,['stop','-D',testClusterDir,'-m','fast','-w','-t','20'],{windowsHide:true});
  try{
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('Không thể xác minh phiên đăng nhập.');
    expect((await request.get(apiOrigin+'/health/ready')).status()).toBe(503);
    expect((await request.get(apiOrigin+'/health/live')).status()).toBe(200);
  }finally{
    const child=spawn(postgres,['-D',testClusterDir],{windowsHide:true,stdio:'ignore',detached:true});
    const processError:Error[]=[];child.once('error',error=>processError.push(error));child.unref();
    for(let i=0;i<40;i++){
      if(processError.length)throw processError[0];
      try{await verifyPool(owner,record,'migrator');break;}catch(error){if(i===39)throw error;await delay(250);}
    }
  }
  await page.getByRole('button',{name:'Thử lại'}).click();
  await expect(page.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
 }finally{await owner.end();}
});
