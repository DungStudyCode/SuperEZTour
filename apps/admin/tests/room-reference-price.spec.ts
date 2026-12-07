import {expect,test} from '@playwright/test';
import type {Page} from '@playwright/test';

const fixture='d0accea5-0e38-46b6-bae3-53205d61f02c';
const admin='/api/v1/admin';
const draft=admin+'/catalog/drafts/'+fixture;
const update=admin+'/catalog/accommodation/drafts/'+fixture;
const preview=update+'/preview';

async function signIn(page:Page,origin:string,email:string,password:string){
  await page.goto(origin+'/admin/login');
  await page.getByLabel('Email công việc').fill(email);
  await page.getByLabel('Mật khẩu',{exact:true}).fill(password);
  const login=page.waitForResponse(response=>response.url()===origin+admin+'/auth/login');
  await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
  expect((await login).status()).toBe(200);
}

test('room reference price survives reload, clears explicitly and requires Admin access',async({page,browser,request})=>{
  test.skip(process.env.SUPEREZ_ROOM_REFERENCE_PRICE_FIXTURE!=='true','Requires the isolated Hyatt fixture');
  const origin=new URL(process.env.SUPEREZ_ADMIN_E2E_BASE_URL!).origin;
  expect(origin).toMatch(/^https:\/\/127\.0\.0\.1:\d+$/);
  const token=async (actor:Page)=>(await (await actor.request.get(origin+admin+'/auth/csrf')).json()).csrfToken;
  const read=async (path:string)=>{
    const response=await page.request.get(origin+path);
    expect(response.status()).toBe(200);
    return response.json();
  };
  await signIn(page,origin,process.env.SUPEREZ_ADMIN_E2E_EMAIL!,process.env.SUPEREZ_ADMIN_E2E_PASSWORD!);
  const original=await read(draft);
  expect(original).toMatchObject({id:fixture,revision:43,publication:'draft',salesStatus:'closed'});
  expect(original.accommodation.rooms).toHaveLength(22);
  const originalPreview=await read(preview);
  const roomId=originalPreview.rooms[0].id;
  expect(original.accommodation.rooms.find((item:{id:string})=>item.id===roomId).gallery.length).toBeGreaterThan(0);
  const rooms=page.getByRole('region',{name:'Quản lý hạng phòng'});
  const amount=page.getByLabel('Giá tham khảo (tùy chọn)',{exact:true});
  async function openRoom(){
    await page.goto(origin+'/admin/products/accommodation/'+fixture);
    await page.getByRole('button',{name:'Hạng phòng',exact:true}).click();
    await rooms.locator(`[data-room-id="${roomId}"]`).getByRole('button',{name:'Chỉnh sửa',exact:true}).click();
  }
  async function saveRoom(){
    await page.getByRole('button',{name:'Lưu hạng phòng',exact:true}).click();
    const patch=page.waitForResponse(response=>response.url()===origin+update&&response.request().method()==='PATCH');
    await page.getByRole('button',{name:'Lưu thay đổi',exact:true}).click();
    const response=await patch;
    expect(response.status(),response.ok()?undefined:await response.text()).toBe(200);
  }
  await openRoom();
  await expect(amount).toHaveValue('');
  await expect(page.getByLabel('Tiền tệ của giá tham khảo')).toHaveValue('KRW');
  await amount.fill('0.29');
  await page.getByRole('button',{name:'Lưu hạng phòng',exact:true}).click();
  await expect(page.getByText(/KRW và VND dùng số nguyên/)).toBeVisible();
  await page.getByLabel('Tiền tệ của giá tham khảo').selectOption('USD');
  await page.getByLabel('Đơn vị của giá tham khảo').selectOption('UNIT_PER_NIGHT');
  await saveRoom();
  const saved=await read(draft);
  const price={amount:0.29,currency:'USD',unit:'UNIT_PER_NIGHT'};
  const storedRoom=(record:typeof saved)=>record.accommodation.rooms.find((item:{id:string})=>item.id===roomId);
  expect(storedRoom(saved).referencePrice).toEqual(price);
  expect(saved.revision).toBe(original.revision+1);
  const roomIdentity=(record:typeof saved)=>record.accommodation.rooms.map(
    ({id,gallery,videos}:{id:string;gallery:unknown;videos:unknown})=>({id,gallery,videos}));
  expect(roomIdentity(saved)).toEqual(roomIdentity(original));
  const dto=await read(preview);
  expect(dto.accommodation.rooms.find((item:{id:string})=>item.id===roomId).referencePrice).toEqual(price);
  expect(dto.rooms).toEqual(dto.accommodation.rooms);
  expect(dto.accommodation).toMatchObject({ratePlans:[],pricing:{status:'QUOTE_REQUIRED'}});
  expect((await request.get(origin+preview)).status()).toBe(401);

  const fields=['slug','destination','nameKo','nameVi','summaryKo','summaryVi','overviewKo','overviewVi',
    'serviceFormat','durationMinutes','durationNights','serviceMode','productCode'] as const;
  const payload={...Object.fromEntries(fields.map(field=>[field,saved[field]])),revision:saved.revision,
    accommodation:structuredClone(saved.accommodation)};
  const wireRoom=storedRoom(payload);
  const patch=async (actor:Page,data:typeof payload)=>actor.request.patch(origin+update,{
    headers:{Origin:origin,'X-CSRF-Token':await token(actor)},data,
  });
  for(const invalid of [
    {...price,amount:0},{...price,amount:-1},{...price,amount:0.291},{...price,amount:'10'},
    {...price,currency:'KRW'},{...price,currency:'VND'},{...price,currency:'EUR'},{...price,unit:'PER_PERSON'},
  ]){
    wireRoom.referencePrice=invalid;
    expect((await patch(page,payload)).status()).toBe(422);
  }
  expect((await read(draft)).revision).toBe(saved.revision);
  const consultant=await browser.newPage();
  try{
    await signIn(consultant,origin,'g1-consultant@example.test',process.env.SUPEREZ_G1_CONSULTANT_PASSWORD!);
    wireRoom.referencePrice=price;
    expect((await patch(consultant,payload)).status()).toBe(403);
    expect((await consultant.request.get(origin+preview)).status()).toBe(403);
  }finally{await consultant.close();}
  delete wireRoom.referencePrice;
  const legacy=await patch(page,payload);
  expect(legacy.status(),legacy.ok()?undefined:await legacy.text()).toBe(200);
  expect(storedRoom(await read(draft)).referencePrice).toEqual(price);

  await openRoom();
  await expect(amount).toHaveValue('0.29');
  await page.getByRole('button',{name:'Xóa giá tham khảo',exact:true}).click();
  await saveRoom();
  const cleared=await read(draft);
  expect(cleared).toMatchObject({id:fixture,publication:'draft',salesStatus:'closed'});
  expect(storedRoom(cleared).referencePrice).toBeNull();
  expect(cleared.revision).toBe(saved.revision+2);
  expect(roomIdentity(cleared)).toEqual(roomIdentity(original));
  const clearedPreview=await read(preview);
  expect(clearedPreview.accommodation.rooms.find((item:{id:string})=>item.id===roomId).referencePrice).toBeNull();
  await openRoom();
  await expect(amount).toHaveValue('');
});
