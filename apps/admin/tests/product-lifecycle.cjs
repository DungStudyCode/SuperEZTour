const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const dist=process.env.ADMIN_TEST_DIST||'apps/admin/dist';
(async()=>{const browser=await chromium.launch({channel:'chrome'});
try{for(const width of [1440,768,390]){
 const page=await browser.newPage({viewport:{width,height:870}});
 page.setDefaultTimeout(4000);
 let deleted=false,writes=0;
 const id='12345678-1234-4321-8123-123456789abc';
 const row={id,productCode:'PT-DAD-0001',grid:{kind:'private-tours',placements:[],completion:100,checks:{},price:{automatic:[],child:{}}},category:'private-tours',slug:'qa-tour',destination:'da-nang',nameVi:'QA Tour',nameKo:'QA',summaryVi:null,summaryKo:null,publication:'draft',revision:1,updatedAt:new Date().toISOString(),salesStatus:'closed',editable:true,needsReview:false};
 const info={id,name:'QA Tour',code:'QA01',category:row.category,revision:1,publication:'draft',cover:'/assets/test.jpg',deletedAt:null,actor:null,canPurge:false};
 await page.route('**/*',async r=>{
 const p=new URL(r.request().url()).pathname;
 if(p.startsWith('/api/')){
 let json={items:[]};
 if(p.endsWith('/auth/me'))json={id,displayName:'QA',role:'ADMIN',passwordChangeRequired:false};
 if(p.endsWith('/csrf'))json={csrfToken:'x'.repeat(43)};
 if(p.endsWith('/inventory'))json={metrics:{all:1,open:0,needsReview:0,closedPublished:0,closed:1},items:deleted?[]:[row],total:deleted?0:1,counts:{draft:1,published:0,unpublished:0,archived:0}};
 if(p.endsWith('/info'))json=[info];
 if(p.endsWith('/trash'))json=deleted?[{...info,deletedAt:new Date().toISOString(),actor:'QA',revision:2,canPurge:true}]:[];
 if(/\/(delete|restore|purge)$/.test(p)){writes++;deleted=p.endsWith('/delete');return r.fulfill({status:204})}
 return r.fulfill({json})}
 if(p.startsWith('/admin/assets/'))return r.fulfill({path:dist+'/'+p.slice(7)});
 if(p.startsWith('/admin/'))return r.fulfill({path:dist+'/index.html'});
 return r.abort()});
 page.on('pageerror',e=>console.log(e.message.slice(0,80)));
 try{
 await page.goto('https://qa.invalid/admin/products',{waitUntil:'domcontentloaded'});
 const click=label=>page.getByRole('button',{name:label,exact:true}).last().click();
 await page.locator('.pg header a[href$="/products/trash"] + .pg-main').waitFor();
 const open=async()=>{
   await page.locator('tbody .pg-tools button').first().click();
   await page.locator('.pg-options > .product-trash-action:last-child button').click();
   await page.getByText('QA01').waitFor();
   await page.getByRole('dialog').getByText('QA Tour',{exact:true}).waitFor();
   assert.equal(await page.getByRole('button',{name:'Xóa vĩnh viễn'}).count(),0);
 };
 await open();assert.equal(writes,0);await click('Hủy');assert.equal(writes,0);
 await open();await click('Chuyển vào thùng rác');
 await page.locator('tbody .pg-tools button').waitFor({state:'detached'});
 await page.getByTitle('Thùng rác',{exact:true}).first().click();
 await click('Khôi phục');await page.getByText('QA01').waitFor();await click('Khôi phục');
 await page.locator('article').waitFor({state:'detached'});assert.equal(writes,2);
 await page.goto('https://qa.invalid/admin/products',{waitUntil:'domcontentloaded'});
 await open();await click('Chuyển vào thùng rác');await page.locator('tbody .pg-tools button').waitFor({state:'detached'});
 await page.getByTitle('Thùng rác',{exact:true}).first().click();
 await click('Xóa vĩnh viễn');await page.getByText('QA01').waitFor();assert.equal(writes,3);
 await click('Xóa vĩnh viễn');await page.locator('article').waitFor({state:'detached'});assert.equal(writes,4);
 console.log('PASS',width)
 }catch(e){console.log((await page.locator('body').innerText()).slice(-360));throw e}
 await page.close()
}}finally{await browser.close()}})()
