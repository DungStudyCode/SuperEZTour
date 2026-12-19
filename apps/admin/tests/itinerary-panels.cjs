const {build}=require('esbuild');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
(async()=>{
 const bundle=await build({stdin:{resolveDir:resolve(__dirname,'../src'),loader:'tsx',contents:`
   import React,{useState} from 'react';
   import {createRoot} from 'react-dom/client';
   import {MemoryRouter} from 'react-router-dom';
   import {QueryClientProvider,QueryClient} from '@tanstack/react-query';
   import {TourItineraryBuilder} from './features/products/itinerary/TourItineraryBuilder';
   import {createEmptyDay,createEmptyActivity} from './features/products/itinerary/tourItineraryModel';
   import {DailyTourEditor} from './features/products/daily-tour/DailyTour';
   import {HoneymoonEditor} from './features/products/Honeymoon';
   import './app/styles.css';
   function Tour(){
     const [value,onChange]=useState(()=>({days:[createEmptyDay(1,{activities:[createEmptyActivity({
       titleVi:'Bãi biển',titleKo:'해변',startTime:'09:00',endTime:'14:30',
       image:{id:'qa',url:'/photo.png',altVi:'',altKo:''}
     })]})]}));
     window.model=value;
     return <TourItineraryBuilder value={value} onChange={onChange} productGallery={[]} issues={[]} serviceFormat="day" durationMinutes={480}/>;
   }
   createRoot(document.body.appendChild(document.createElement('main'))).render(
    <MemoryRouter><QueryClientProvider client={new QueryClient()}>
     {location.pathname==='/daily'?<DailyTourEditor/>:location.pathname==='/hm'?<HoneymoonEditor/>:<Tour/>}
    </QueryClientProvider></MemoryRouter>);
 `},bundle:true,jsx:'automatic',write:false,outdir:'out',format:'iife',loader:{'.module.css':'local-css'},
 plugins:[{name:'offline',setup(b){
   b.onResolve({filter:/media\/MediaLibraryPicker$/},args=>/DailyTour.tsx|Honeymoon.tsx/.test(args.importer)?{path:args.path,namespace:'picker'}:undefined);
   b.onLoad({filter:/.*/,namespace:'picker'},()=>({resolveDir:__dirname,loader:'jsx',contents:"export function MediaLibraryPicker(){return null} export function LibraryButton({choose}){return <button data-qa-choose onClick={()=>choose(['a','b','c'].map(id=>({id})))}>Choose</button>}"}));
   b.onResolve({filter:/virtual:admin-schemas|app\/session$/},args=>({path:args.path,namespace:'offline'}));
   b.onLoad({filter:/.*/,namespace:'offline'},()=>({contents:"export const validators={};export const useSession=()=>({state:{kind:'anonymous'},api:{}})"}));
 }}]});
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const route of ['tour','daily','hm']){
   const page=await browser.newPage({viewport:{width:route==='hm'?390:1280,height:740}});
   page.setDefaultTimeout(3500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}):r.abort());
   await page.goto('https://qa.invalid/'+route);
   for(const f of bundle.outputFiles)await(f.path.endsWith('.css')?page.addStyleTag({content:f.text}):page.addScriptTag({content:f.text}));
   try{
    if(route!=='tour'){
      await page.getByText(/^(4[.] )?Lịch trình$/).first().click();
      if(route==='hm')await page.locator('[data-add=days]').click();
      await page.locator('.act-add').first().click();
      await page.waitForFunction(()=>document.activeElement.closest('[data-activity-body]'));
      if(route==='daily'){
        await page.locator('.sez-clock input').first().fill('0900');
        await page.locator('.sez-clock input').nth(1).fill('1430');
      }
      for(const el of await page.locator('[data-activity-body] input:not(.sez-clock input),[data-activity-body] textarea').all())await el.fill('Beach');
    }
    const toggles=page.locator('.act-toggle'),bodies=page.locator('[data-activity-body]');
    assert.equal(await page.locator('.act-add').count(),2);
    await page.locator('.act-bottom .act-add').click();
    await page.waitForFunction(()=>document.activeElement.closest('[data-activity-body]')===document.querySelectorAll('[data-activity-body]')[1]);
    await page.waitForFunction(()=>{const b=document.activeElement.getBoundingClientRect();return b.top>=0 && b.bottom<=innerHeight});
    assert.equal(await toggles.first().getAttribute('aria-expanded'),'false');
    if(route!=='hm'){
      assert.equal(await page.evaluate(()=>document.activeElement.value),'14:30');
      assert.match(await toggles.first().innerText(),/09:00.*14:30/);
    }
    if(route!=='hm'){
      const start=bodies.nth(1).locator('.sez-clock input').first();
      await start.fill('1429');
      assert.equal(await start.getAttribute('aria-invalid'),'true');
      await start.press('ArrowDown');
      const panel=bodies.nth(1).locator('.sez-clock-panel:visible');
      assert.ok(await panel.locator('select').first().locator('option').nth(13).evaluate(el=>el.disabled));
      assert.ok(await panel.locator('select').last().locator('option').nth(29).evaluate(el=>el.disabled));
      assert.ok(await panel.locator('.sez-clock-quick button').nth(1).evaluate(el=>el.disabled));
      await panel.locator('.sez-clock-quick button').nth(2).click();
      assert.equal(await start.inputValue(),'14:30');
      assert.equal(await start.getAttribute('aria-invalid'),'false');
    }
    if(route==='tour'){
      await page.waitForFunction(()=>{const b=document.activeElement.getBoundingClientRect();return b.top>=0 && b.bottom<=innerHeight});
    assert.equal(await toggles.first().locator('img').count(),1);
      const before=await page.evaluate(()=>JSON.stringify(window.model));
      await page.getByText('Thu gọn tất cả').click();
      assert.equal(await bodies.locator('input:visible').count(),0);
      await page.getByText('Mở rộng tất cả').click();
      assert.equal(await page.evaluate(()=>JSON.stringify(window.model)),before);
      await page.getByRole('button',{name:'Sao chép',exact:true}).first().click();
      assert.equal(await toggles.count(),3);
      assert.ok(await bodies.locator('input[aria-invalid=true]').count()>0);
      const ids=()=>page.evaluate(()=>window.model.days[0].activities.map(a=>a.id));
      const [a,b,c]=await ids();
      await page.getByRole('button',{name:'Đưa hoạt động 1 xuống'}).click();
      assert.deepEqual(await ids(),[b,a,c]);
      await toggles.nth(1).click();
      const rows=page.locator('[data-drag-over][draggable=true]');
      const handles=rows.locator('[title="Kéo để sắp xếp"]');
      await toggles.first().click();
      await handles.first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const from=await handles.nth(1).boundingBox(),to=await handles.first().boundingBox();
      await page.mouse.move(from.x+6,from.y+6);
      await page.mouse.down();
      await page.mouse.move(to.x+6,to.y+6,{steps:16});
      await page.mouse.up();
      assert.deepEqual(await ids(),[a,b,c]);
      assert.equal(await toggles.first().getAttribute('aria-expanded'),'false');
      await rows.nth(1).getByRole('button',{name:'Xóa',exact:true}).click();
      assert.deepEqual(await ids(),[a,c]);
      await page.locator('.act-add').first().click();
      assert.equal(await toggles.nth(1).getAttribute('aria-expanded'),'true');
    }else{
      await toggles.first().click();
      assert.equal(await bodies.first().locator('textarea').first().inputValue(),'Beach');
      await page.getByText('Thu gọn tất cả').click();
      await page.getByText('Mở rộng tất cả').click();
    }
    if(route!=='tour'){
      const first=bodies.first();
      await first.locator('[data-qa-choose]').click();
      const photos=first.locator('.act-photos');
      const order=()=>photos.locator('img').evaluateAll(xs=>xs.map(x=>x.src.split('/').pop()).join(''));
      assert.equal(await order(),'abc');
      await photos.locator('button').nth(1).click();
      assert.equal(await order(),'bac');
      await photos.locator('button').nth(2).click();
      assert.equal(await order(),'ac');
      await toggles.first().click();
      assert.ok((await toggles.first().locator('img').getAttribute('src')).endsWith('/a'));
    }
    if(route!=='hm'){
      await page.getByText('Mở rộng tất cả').evaluate(b=>b.click());
      if(await bodies.count()===2)await page.locator('.act-bottom .act-add').click();
      const middle=bodies.nth(1).locator('.sez-clock input');
      await middle.first().fill('1430');
      await middle.last().fill('1530');
      await bodies.nth(2).locator('.sez-clock input').first().fill('1530');
      await middle.last().fill('1531');
      assert.equal(await middle.last().getAttribute('aria-invalid'),'true');
      assert.equal(await bodies.nth(2).locator('.sez-clock input').first().inputValue(),'15:30');
      await middle.last().fill('1430');
      assert.equal(await middle.last().getAttribute('aria-invalid'),'true');
      await middle.last().fill('1530');
      assert.equal(await middle.last().getAttribute('aria-invalid'),'false');
    }
    assert.deepEqual(errors,[]);
    console.log(route,'OK');
   }catch(e){console.error(errors.slice(0,2),(await page.locator('body').innerText()).slice(-320));throw e}
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
