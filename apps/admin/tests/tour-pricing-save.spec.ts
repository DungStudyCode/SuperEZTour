import { expect, test } from '@playwright/test';

test('private tour pricing reports field errors and persists optional pricing rules', async ({page}) => {
  const button = (name: string) => page.getByRole('button', {name, exact:true});
  const pricingTab = page.getByRole('navigation', {name:'Các nhóm chỉnh sửa'})
    .getByRole('button', {name:'Quản lý giá', exact:true});
  await page.goto('login');
  await page.getByLabel('Email công việc').fill(process.env.SUPEREZ_ADMIN_E2E_EMAIL!);
  await page.getByLabel('Mật khẩu', {exact:true}).fill(process.env.SUPEREZ_ADMIN_E2E_PASSWORD!);
  await button('Đăng nhập').click();
  await expect(page.getByRole('heading', {name:'Tổng quan'})).toBeVisible();
  await page.goto('products/private-tours');
  await button('Thêm tour mới').click();
  const dialog = page.getByRole('dialog', {name:'Thêm tour mới'});
  await dialog.locator('select[name="destination"]').selectOption('ha-noi');
  await dialog.getByLabel('Tên tour', {exact:true}).fill('Tour kiểm thử cấu hình giá');
  await dialog.getByLabel('Số giờ').fill('3');
  await button('Tạo tour và tiếp tục').click();
  await expect(page).toHaveURL(/\/products\/private-tours\/[0-9a-f-]{36}$/);
  await pricingTab.click();
  await page.getByRole('radio', {name:'Giá cố định trên mỗi khách'}).check();
  await page.getByLabel('Giá bán trên mỗi khách KRW', {exact:true}).fill('31000');
  await page.getByLabel('Giá bán trên mỗi khách VND', {exact:true}).fill('500000');
  const saved = page.getByText('Đã lưu thay đổi.', {exact:true});
  await button('Lưu nháp').click();
  await expect(saved).toBeVisible();

  const group = (name: string) => page.locator(`details[data-pricing-group="${name}"]`);
  const open = async (name: string) => {
    const details = group(name);
    if (!await details.evaluate(el => (el as HTMLDetailsElement).open)) {
      await details.locator('summary').click();
    }
  };
  await open('childRules');
  await button('Thêm mức giá trẻ em').click();
  await group('childRules').getByLabel('Từ tuổi').fill('0');
  await group('childRules').getByLabel('Đến tuổi').fill('0');
  await group('childRules').getByLabel('Cách tính').selectOption('free');
  await open('surcharges');
  await button('Thêm phụ thu').click();
  await open('packages');
  await button('Gói Tiêu chuẩn').click();
  const packageName = group('packages').locator('[data-pricing-field="pricing.packages.0.nameVi"]');
  await packageName.fill('');
  await group('packages').locator('summary').click();
  await open('seasons');
  await button('Thêm mùa áp dụng').click();
  await open('notes');
  const tax = group('notes').getByRole('checkbox');
  await tax.uncheck();

  const nextPatch = () => page.waitForResponse(r => r.request().method() === 'PATCH' && r.url().includes('/catalog/drafts/'));
  const rejected = nextPatch();
  await button('Lưu nháp').click();
  const invalid = await rejected;
  expect(invalid.status()).toBe(422);
  expect((await invalid.json()).error.fields).toContainEqual({path:'pricing.packages.0.nameVi',code:'REQUIRED'});
  await expect(packageName).toBeFocused();
  await expect(packageName).toHaveAccessibleDescription('Vui lòng nhập giá trị.');
  await expect(packageName).toHaveValue('');
  await expect(group('childRules').getByLabel('Từ tuổi')).toHaveValue('0');
  await expect(tax).not.toBeChecked();

  await packageName.fill('Gói kiểm thử');
  const accepted = nextPatch();
  await button('Lưu nháp').click();
  const success = await accepted;
  expect(success.status()).toBe(200);
  const {id, pricing} = await success.json();
  expect(pricing).toMatchObject({
    fixedPrices:{KRW:31000,VND:500000},
    childRules:[{ageFrom:0,ageTo:0,pricingType:'free',value:0}],
    surcharges:[{kind:'weekend',dateFrom:null,dateTo:null}],
    packages:[{nameVi:'Gói kiểm thử',adjustmentType:'included',adjustmentValue:0}],
    seasons:[{adjustmentType:'percent',adjustmentValue:15}],
    notes:{taxIncluded:false},
  });
  await expect(saved).toBeVisible();
  const reread = page.waitForResponse(r => r.request().method() === 'GET' && r.url().endsWith('/catalog/drafts/'+id));
  await page.reload();
  expect((await (await reread).json()).pricing).toEqual(pricing);
  await pricingTab.click();
  await open('childRules');
  await expect(group('childRules').getByLabel('Từ tuổi')).toHaveValue('0');
  await expect(group('childRules').getByLabel('Cách tính')).toHaveValue('free');
  await open('packages');
  await expect(packageName).toHaveValue('Gói kiểm thử');
  await open('notes');
  await expect(tax).not.toBeChecked();
});
