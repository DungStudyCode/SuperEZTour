import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('tour media persists ordered uploads and projects shared assets to Customer', async ({page, request}) => {
  const button = (name: string) => page.getByRole('button', {name, exact:true});
  const mediaTab = page.getByRole('navigation', {name:'Các nhóm chỉnh sửa'})
    .getByRole('button', {name:'Hình ảnh & Video', exact:true});
  await page.goto('login');
  await page.getByLabel('Email công việc').fill(process.env.SUPEREZ_ADMIN_E2E_EMAIL!);
  await page.getByLabel('Mật khẩu', {exact:true}).fill(process.env.SUPEREZ_ADMIN_E2E_PASSWORD!);
  await button('Đăng nhập').click();
  await expect(page.getByRole('heading', {name:'Tổng quan'})).toBeVisible();
  await page.goto('products/private-tours');
  await button('Thêm tour mới').click();
  const start = page.getByRole('dialog', {name:'Thêm tour mới'});
  await start.locator('select[name="destination"]').selectOption('da-nang');
  await start.getByLabel('Tên tour', {exact:true}).fill('Tour Media fixture');
  await start.getByLabel('Số giờ').fill('3');
  await button('Tạo tour và tiếp tục').click();
  await expect(page).toHaveURL(/\/products\/private-tours\/[0-9a-f-]{36}$/);
  const id = page.url().split('/').at(-1)!;
  const origin = new URL(page.url()).origin;
  const admin = origin + '/api/v1/admin';
  await mediaTab.click();
  const imageInput = page.locator('input[type=file][multiple]');
  const asset = async (filename: string, path: string, mimeType: string) =>
    ({name:filename, mimeType, buffer:await readFile(new URL('../../web/public/assets/'+path,import.meta.url))});
  const first = await asset('tour-media-first.png','brand/zizi-mascot.png','image/png');
  const second = await asset('tour-media-second.webp','brand/brand-banner.webp','image/webp');
  await imageInput.setInputFiles([first, second, {name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('invalid')}]);
  await expect(page.getByRole('alert').filter({hasText:'Không đọc được ảnh'})).toBeVisible();
  const cards = page.locator('article[data-media-id]');
  await expect(cards).toHaveCount(2);
  const pathBefore = await cards.nth(1).locator('img').getAttribute('src');
  await cards.nth(1).getByRole('button',{name:'Kéo để sắp xếp thứ tự ảnh'}).dragTo(cards.nth(0));
  await expect(cards.nth(0).locator('img')).toHaveAttribute('src',pathBefore!);
  const thumb = await cards.nth(0).locator('img').evaluate(img => {
    const area = img.parentElement!.getBoundingClientRect();
    return {ratio:area.width/area.height, fit:getComputedStyle(img).objectFit};
  });
  expect(thumb.ratio).toBeCloseTo(4/3,1);
  expect(thumb.fit).toBe('cover');
  await cards.nth(1).getByRole('button',{name:'Menu thao tác ảnh'}).click();
  await page.getByRole('menuitem',{name:'Đặt làm ảnh đại diện'}).click();
  await cards.nth(1).getByRole('button',{name:'Menu thao tác ảnh'}).click();
  await page.getByRole('menuitem',{name:'Xem ảnh đầy đủ'}).click();
  const lightbox = page.getByRole('dialog',{name:'Xem ảnh đầy đủ'});
  await expect(lightbox.getByText('2 / 2')).toBeVisible();
  await lightbox.getByRole('button',{name:'Ảnh tiếp'}).click();
  await expect(lightbox.locator('img')).toHaveAttribute('src',pathBefore!);
  await page.keyboard.press('Escape');

  await button('Thêm liên kết').click();
  const video = page.getByRole('dialog',{name:'Thêm liên kết video'});
  await video.getByLabel(/Liên kết video/).fill('https://vimeo.com/123456789');
  await video.getByLabel('Tiêu đề video — Tiếng Việt').fill('Video ban đầu');
  await video.getByLabel('Tiêu đề video — 한국어').fill('테스트 영상');
  await video.getByRole('button',{name:'Áp dụng',exact:true}).click();
  await button('Menu thao tác video').click();
  await page.getByRole('menuitem',{name:'Chỉnh sửa thông tin'}).click();
  await page.getByRole('dialog').getByLabel('Tiêu đề video — Tiếng Việt').fill('Video đã chỉnh sửa');
  await page.getByRole('dialog').getByRole('button',{name:'Áp dụng',exact:true}).click();
  await page.route('https://player.vimeo.com/**', route => route.fulfill({body:'Video preview fixture'}));
  await button('Menu thao tác video').click();
  await page.getByRole('menuitem',{name:'Xem trước'}).click();
  await expect(page.getByRole('dialog').locator('iframe')).toHaveAttribute('src',/^https:\/\/player\.vimeo\.com\/video\/123456789/);
  await page.keyboard.press('Escape');
  const mixed = page.locator('[data-mixed-media-id]');
  const drag = (from: number, to: number) =>
    mixed.nth(from).getByRole('button',{name:'Kéo để sắp xếp trong album'}).dragTo(mixed.nth(to));
  const mixedKinds = () => mixed.evaluateAll(items=>items.map(item=>item.getAttribute('data-kind')));
  await expect.poll(mixedKinds).toEqual(['image','image','video']);
  await drag(2,0);
  await expect.poll(mixedKinds).toEqual(['video','image','image']);
  await drag(0,1);
  await expect.poll(mixedKinds).toEqual(['image','video','image']);
  await button('Lưu nháp').click();
  await expect(page.getByText('Đã lưu thay đổi.',{exact:true})).toBeVisible();
  await page.reload();
  await mediaTab.click();
  await expect(cards.nth(0).locator('img')).toHaveAttribute('src',pathBefore!);
  await expect(page.getByTitle('Video đã chỉnh sửa',{exact:true})).toBeVisible();
  await button('KO').click();
  await expect(page.getByRole('heading',{name:'대표 이미지',exact:true})).toBeVisible();
  await button('VI').click();

  const csrf = await (await page.request.get(admin+'/auth/csrf')).json();
  const headers = {'X-CSRF-Token':csrf.csrfToken, Origin:origin};
  const read = async () => (await page.request.get(admin+'/catalog/drafts/'+id)).json();
  const draft = await read();
  expect(draft.mediaOrder).toEqual([draft.gallery[0].id,draft.videos[0].id,draft.gallery[1].id]);
  await expect.poll(mixedKinds).toEqual(['image','video','image']);
  const readiness = await page.request.get(admin+'/catalog/drafts/'+id+'/website-status');
  expect(readiness.status()).toBe(200);
  expect((await readiness.json()).issues).toContain('pricing');
  const staged = await page.request.patch(admin+'/catalog/drafts/'+id,{headers,data:{
    revision:draft.revision,slug:draft.slug,destination:draft.destination,
    nameVi:draft.nameVi,nameKo:'미디어 테스트 상품',
    summaryVi:'Tóm tắt tour thử nghiệm',summaryKo:'테스트 상품 요약',
    overviewVi:'<p>Giới thiệu tour thử nghiệm.</p>',overviewKo:'<p>테스트 상품 소개.</p>',
    content:[{id:'cab432e1-de4a-44a0-9dea-fe75875907c3',kind:'section',headingKo:'일정',headingVi:'Lịch trình',bodyKo:'테스트',bodyVi:'Kiểm thử'}],
    placements:['homepage','marketplace','destination'],
    pricing:{mode:'quote-only',currency:'KRW',minGuests:1,maxGuests:4,fixed:null,tiers:[]},
  }});
  expect(staged.status(),await staged.text()).toBe(200);
  const ready = await staged.json();
  const publication = await page.request.get(admin+'/catalog/drafts/'+id+'/website-status');
  expect(publication.status()).toBe(200);
  expect((await publication.json()).issues).toEqual([]);
  const publish = await page.request.post(admin+'/catalog/products/'+id+'/publish',{headers,data:{revision:ready.revision}});
  expect(publish.status(),await publish.text()).toBe(200);
  const published = await publish.json();
  const api = process.env.SUPEREZ_ADMIN_E2E_BASE_URL ? origin : 'http://127.0.0.1:'+(process.env.SUPEREZ_ADMIN_API_PORT??'3103');
  const catalog = api+'/api/v1/catalog';
  const productUrl = catalog+'/products/'+published.slug;
  const initialOrder = [published.gallery[0].url,published.videos[0].url,published.gallery[1].url];
  expect(published.mediaOrder).toEqual(draft.mediaOrder);
  const publicOrder = async () => {
    const response = await request.get(productUrl);
    expect(response.status()).toBe(200);
    return (await response.json()).media.map((item:{url:string})=>item.url);
  };
  expect(await publicOrder()).toEqual(initialOrder);
  if (process.env.SUPEREZ_ADMIN_E2E_BASE_URL && process.env.SUPEREZ_NOTIFICATION_CUSTOMER_URL) {
    const customerPage=await page.context().newPage();
    try {
      await customerPage.goto(new URL('/marketplace/products/'+published.slug,process.env.SUPEREZ_NOTIFICATION_CUSTOMER_URL).href);
      const tiles=customerPage.locator('.pd-mosaic button[data-media-id]');
      await expect(tiles).toHaveCount(3);
      expect(await tiles.evaluateAll(items=>items.map(item=>item.getAttribute('data-media-id')))).toEqual(published.mediaOrder);
      await expect(tiles.nth(1)).toHaveAttribute('data-media-kind','video');
    } finally {
      await customerPage.close();
    }
  }
  const hidden = await page.request.post(admin+'/catalog/products/'+id+'/unpublish',{headers,data:{revision:published.revision}});
  expect(hidden.status(),await hidden.text()).toBe(200);
  expect((await request.get(productUrl)).status()).toBe(404);
  const republished = await page.request.post(admin+'/catalog/products/'+id+'/publish',{headers,data:{revision:(await hidden.json()).revision}});
  expect(republished.status(),await republished.text()).toBe(200);
  expect(await publicOrder()).toEqual(initialOrder);
  const clone = await page.request.post(admin+'/catalog/tours/'+id+'/duplicate',{headers,data:{revision:(await republished.json()).revision}});
  expect(clone.status(),await clone.text()).toBe(201);
  const cloned = await clone.json();
  expect(cloned.gallery.map((item:{url:string})=>item.url)).toEqual(published.gallery.map((item:{url:string})=>item.url));
  expect(cloned.mediaOrder).toEqual([cloned.gallery[0].id,cloned.videos[0].id,cloned.gallery[1].id]);
  const clonedPath = admin+'/catalog/drafts/'+cloned.id;
  const legacyBody = {
    revision:cloned.revision,slug:cloned.slug,destination:cloned.destination,
    nameVi:cloned.nameVi,nameKo:cloned.nameKo,summaryVi:cloned.summaryVi,summaryKo:cloned.summaryKo,
  };
  const incomplete = await page.request.patch(clonedPath,{headers,data:{...legacyBody,mediaOrder:[cloned.gallery[0].id]}});
  expect(incomplete.status()).toBe(422);
  expect((await incomplete.json()).error.code).toBe('INVALID_CATALOG_MEDIA_ORDER');
  const legacy = await page.request.patch(clonedPath,{headers,data:{
    ...legacyBody,galleryOrder:cloned.gallery.map((item:{id:string})=>item.id),
    addVideos:[{url:'https://vimeo.com/987654321',titleVi:'Video cũ',titleKo:'이전 영상'}],
  }});
  expect(legacy.status(),await legacy.text()).toBe(200);
  const savedLegacy = await legacy.json();
  expect(savedLegacy.mediaOrder).toEqual([...cloned.mediaOrder,savedLegacy.videos[1].id]);
  expect(savedLegacy.coverUrl).toBe(cloned.coverUrl);

  await page.reload();
  await mediaTab.click();
  await button('Gỡ ảnh đại diện').click();
  const pick = page.getByRole('dialog',{name:'Chọn ảnh đại diện'});
  await expect(pick.getByText(/Chọn ảnh đại diện thay thế/)).toBeVisible();
  await pick.getByRole('button',{name:/tour-media-second/}).click();
  await expect(cards).toHaveCount(1);
  await button('Lưu thay đổi').click();
  await expect(page.getByText('Đã lưu thay đổi.',{exact:true})).toBeVisible();
  const updated = await read();
  expect(updated.coverUrl).toBe(published.gallery[0].url);
  expect(updated.gallery).toHaveLength(1);
  const originalAsset = await page.request.get(origin+published.coverUrl.replace('/v1/catalog/','/v1/admin/catalog/'));
  expect(originalAsset.status()).toBe(200);
  const cloneDraft = await page.request.get(admin+'/catalog/drafts/'+cloned.id);
  expect((await cloneDraft.json()).coverUrl).toBe(published.coverUrl);

  const detail = await (await request.get(catalog+'/products/'+updated.slug)).json();
  expect(detail.cover.url).toBe(updated.coverUrl);
  expect(detail.media.map((item:{url:string})=>item.url)).toEqual([updated.gallery[0].url,updated.videos[0].url]);
  for (const path of ['/products/featured?placement=homepage','/products/featured?placement=marketplace',
    '/products/featured?placement=destination&destination=da-nang','/products?destination=da-nang']) {
    const response = await request.get(catalog+path);
    expect(response.status(),path).toBe(200);
    expect((await response.json()).items).toContainEqual(expect.objectContaining({id,cover:expect.objectContaining({url:updated.coverUrl})}));
  }

  const customer = process.env.SUPEREZ_NOTIFICATION_CUSTOMER_URL;
  if (customer) {
    if (!process.env.SUPEREZ_ADMIN_E2E_BASE_URL) await page.route('**/api/v1/catalog/**',async route=>{
      const url = new URL(route.request().url());
      await route.fulfill({response:await route.fetch({url:api+url.pathname+url.search})});
    });
    await page.goto(new URL('/marketplace/products/'+updated.slug,customer).href);
    await expect(page.locator(`.pd-gallery img[src="${updated.coverUrl}"]:visible`).first()).toBeVisible();
    await page.getByRole('button',{name:/Video 2\/2|영상 2\/2/}).filter({visible:true}).first().click();
    await expect(page.getByRole('dialog').getByRole('link')).toHaveAttribute('href','https://vimeo.com/123456789');
  }

  await page.goto(origin+'/admin/products/private-tours/'+id);
  await mediaTab.click();
  await cards.getByRole('button',{name:'Menu thao tác ảnh'}).click();
  await page.getByRole('menuitem',{name:'Thay thế ảnh'}).click();
  const library = page.getByRole('dialog',{name:'Thay thế hình ảnh'});
  await library.getByPlaceholder('Tìm theo tên tệp…').fill(published.gallery[1].filename);
  const replacement = published.gallery[1].url.replace('/v1/catalog/','/v1/admin/catalog/');
  await library.getByRole('button').filter({has:page.locator(`img[src="${replacement}"]`)}).click();
  await button('Menu thao tác video').click();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('menuitem',{name:'Gỡ khỏi sản phẩm'}).click();
  await button('Lưu thay đổi').click();
  await expect(page.getByText('Đã lưu thay đổi.',{exact:true})).toBeVisible();
  const final = await read();
  expect(final.coverUrl).toBe(published.coverUrl);
  expect(final.gallery.map((item:{url:string})=>item.url)).toEqual([published.coverUrl]);
  expect(final.videos).toHaveLength(0);
});
