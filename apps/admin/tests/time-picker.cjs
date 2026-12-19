const assert=require('node:assert/strict');
const {build}=require('esbuild');
const {chromium}=require('playwright');
const {resolve}=require('node:path');

(async()=>{
 const bundle=await build({
   stdin:{resolveDir:resolve(__dirname,'../../..'),loader:'tsx',contents:`
    import React,{useState} from 'react';
    import {createRoot} from 'react-dom/client';
    import {TimePicker} from './packages/ui/TimePicker';
    import {formatClock} from './packages/ui/clock';
    function Form(){
      const [time,change]=useState('13:30');
      return <form>
        <label>Start<TimePicker name="start" locale="vi" value={time} onValueChange={change}/></label>
        <label>End<TimePicker name="end" locale="ko" defaultValue="00:00"/></label>
        <TimePicker disabled locale="vi" value="23:59"/>
        <output>{time}</output>
      </form>
    }
    window.formatClock=formatClock;
    createRoot(document.body.appendChild(document.createElement('main'))).render(<Form/>);
   `},bundle:true,write:false,outdir:'out',format:'iife'
 });
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [locale,timezoneId,width] of [['en-US','America/New_York',1366],['ko-KR','Asia/Seoul',390],['vi-VN','Asia/Ho_Chi_Minh',768]]){
   const p=await browser.newPage({locale,timezoneId,viewport:{width,height:720}});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(3000);
   await p.setContent('<!doctype html><html><head></head><body></body></html>');
   for(const file of bundle.outputFiles)await (file.path.endsWith('.css')?p.addStyleTag({content:file.text}):p.addScriptTag({content:file.text}));
   const start=p.locator('[name=start]'),end=p.locator('[name=end]');
   const form=()=>p.evaluate(()=>Object.fromEntries(new FormData(document.querySelector('form'))));
   assert.equal(await start.inputValue(),'13:30');
   await start.click();
   await start.selectText();
   await start.pressSequentially('2359');
   assert.equal(await p.locator('output').textContent(),'23:59');
   await start.press('ArrowDown');
   const pick=p.locator('.sez-clock-panel:visible');
   await pick.waitFor();
   for(const [i,count] of [24,60].entries()){
     const choices=await pick.locator('select').nth(i).locator('option').allTextContents();
     assert.deepEqual(choices,Array.from({length:count},(_,n)=>String(n).padStart(2,'0')));
   }
   await pick.locator('select').first().selectOption('00');
   await pick.locator('select').last().selectOption('05');
   await pick.locator(':scope > button').click();
   assert.equal(await start.inputValue(),'00:05');
   await start.selectText();
   await start.pressSequentially('1430');
   assert.equal(await p.locator('output').textContent(),'14:30');
   await start.press('Enter');
   assert.equal(await start.inputValue(),'14:30');
   await start.press('Tab');
   assert.equal(await end.evaluate(el=>el===document.activeElement),true);
   await end.press('Shift+Tab');
   assert.equal(await start.evaluate(el=>el===document.activeElement),true);
   for(const mm of ['00','15','30','45']){
     await start.press('ArrowDown');
     await pick.locator('select').first().selectOption('09');
     await pick.getByRole('button',{name:mm,exact:true}).click();
     await pick.waitFor({state:'hidden'});
     assert.equal((await form()).start,'09:'+mm);
   }
   await start.fill('00:05');
   await start.fill('24:60');
   await start.press('Tab');
   assert.equal(await start.inputValue(),'00:05');
   await start.fill('1330');
   assert.equal((await form()).start,'13:30');
   await start.fill('13:30');
   await end.fill('2359');
   assert.deepEqual(await form(),{start:'13:30',end:'23:59'});
   await p.getByRole('button',{name:'시간 선택'}).click();
   await pick.waitFor();
   const rect=await pick.boundingBox();
   assert.ok(rect.x>=0&&rect.x+rect.width<=width&&rect.y+rect.height<=720);
   await p.keyboard.press('Escape');
   await pick.waitFor({state:'hidden'});
   await end.fill('');
   assert.equal((await form()).end,'');
   assert.deepEqual(await p.evaluate(()=>['01:30 CH','12:00 AM','오후 1:30','08:30:00','9:05 – 15:10','12:00 PM'].map(window.formatClock)),
     ['13:30','00:00','13:30','08:30','09:05 – 15:10','12:00']);
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(locale,timezoneId,width,'OK');
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
