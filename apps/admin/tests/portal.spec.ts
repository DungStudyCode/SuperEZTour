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

async function login(page:Page,email:string,password:string){
 await page.goto('login');
 await page.getByLabel('Email công việc').fill(email);
 await page.getByLabel('Mật khẩu',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Đăng nhập'}).click();
}
test('Vietnamese Admin and Consultant workflows on PostgreSQL',async({page,browser,request})=>{
 const admin=process.env.SUPEREZ_ADMIN_E2E_EMAIL!,password=process.env.SUPEREZ_ADMIN_E2E_PASSWORD!;
 const suffix=randomUUID().slice(0,8),staff='admin-ui-'+suffix+'@example.test',staffLabel='Tư vấn kiểm thử '+suffix;
 const fixture=synthetic();fixture.trip.specialRequests='한국어 테스트 요청';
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
 await create.getByRole('button',{name:'Tạo nhân viên'}).click();
 const oneTime=page.getByRole('dialog',{name:'Mật khẩu tạm'});
 await expect(oneTime).toBeVisible();
 const temporary=await oneTime.locator('.secret').innerText();
 await oneTime.getByRole('button',{name:'Đã hiểu'}).click();
 await expect(oneTime).toHaveCount(0);
 await page.getByRole('link',{name:'Lead',exact:true}).click();
 await page.getByLabel('Mã lead chính xác').fill(reference);
 await page.getByRole('button',{name:'Lọc',exact:true}).click();
 await page.getByRole('link',{name:reference}).click();
 const drawer=page.getByRole('dialog',{name:reference});
 await expect(drawer).toBeVisible();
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
 await reveal.getByRole('button',{name:'Xác nhận mở'}).click();
 await expect(reveal.getByText(fixture.trip.specialRequests,{exact:true})).toBeVisible();
 expect(await page.evaluate(value=>Object.values(localStorage).concat(Object.values(sessionStorage)).some(v=>v.includes(value)),fixture.trip.specialRequests)).toBe(false);
 await reveal.getByRole('button',{name:'Ẩn thông tin'}).click();
 await expect(page.getByText(fixture.trip.specialRequests,{exact:true})).toHaveCount(0);
 await drawer.getByRole('button',{name:'Ghi chú',exact:true}).click();
 await drawer.getByLabel('Ghi chú nội bộ').fill('Ghi chú kiểm thử <b>한국어</b>');
 await drawer.getByRole('button',{name:'Thêm ghi chú'}).click();
 await expect(drawer.getByText('Ghi chú kiểm thử <b>한국어</b>',{exact:true})).toBeVisible();
 await expect(drawer.locator('b').filter({hasText:'한국어'})).toHaveCount(0);
 await drawer.getByRole('button',{name:'Hoạt động',exact:true}).click();
 await expect(drawer.getByText('Đã thêm ghi chú',{exact:true})).toBeVisible();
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
  await assigned.getByRole('button',{name:'Đóng',exact:true}).click();
  await consultant.getByRole('button',{name:'Đăng xuất'}).click();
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
 await page.getByRole('link',{name:'Lead',exact:true}).click();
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
 await reopening.getByRole('button',{name:'Xác nhận'}).click();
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
 await expect(other.getByRole('heading',{name:'Tổng quan',exact:true})).toBeVisible();
 const recheck=other.waitForResponse(response=>response.url().endsWith('/api/v1/admin/auth/me'));
 await other.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
 expect((await recheck).status()).toBe(200);
 const logout=page.waitForResponse(response=>response.url().endsWith('/api/v1/admin/auth/logout'));
 await page.getByRole('button',{name:'Đăng xuất'}).click();
 expect((await logout).status()).toBe(204);
 await expect(other.getByRole('heading',{name:'Đăng nhập quản trị'})).toBeVisible();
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
