const {build}=require('esbuild');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
(async()=>{
 const bundle=await build({stdin:{resolveDir:resolve(__dirname,'../../web/src/features/commerce/product-detail'),loader:'jsx',contents:`
 import {createRoot} from 'react-dom/client';
 import {MemoryRouter} from 'react-router-dom';
 import Daily from './daily-tour/DailyTourExperience';
 import Couple from './Honeymoon';
 import Tour from './SignatureItineraryViewer';
 import './SignatureItineraryViewer.css';
 const name={vi:'Bãi biển',ko:'해변'};
 const gallery=Array.from({length:40},(_,i)=>({id:String(i).padStart(64,'0'),url:'/assets/'+i,alt:name,caption:name}));
 const root=createRoot(document.getElementById('app'));
 window.showCase=(kind,l)=>{
   const rows=[0,1,3,kind==='daily'?40:12].map((n,i)=>{
     const images=gallery.slice(0,n).map(x=>x.id);
     return {key:String(i),id:String(i),time:'10:00',title:name,titleVi:name.vi,titleKo:name.ko,description:name,period:'morning',images,
      image:n?gallery[0]:null,assetId:images[0],extraAssetIds:images.slice(1)};
   });
   const day={dayNumber:1,title:name,titleVi:name.vi,titleKo:name.ko,summary:name,images:[],activities:rows};
   const product={id:'product',name,summary:name,destinationIds:[],cover:gallery[0],media:gallery,itinerary:[day],
    honeymoon:{name,summary:name,subtitle:name,overview:name,days:[day],gallery,labels:new Proxy({},{get:()=>name}),stays:[],occasions:[],highlights:[],experiences:[],includes:[],excludes:[],faq:[],policies:[]},
    dailyTour:{itinerary:rows,meal:name,tiers:[],pickupZones:[],highlights:[],includes:[],excludes:[],policies:[],faq:[]}};
   const View={daily:Daily,hm:Couple,tour:Tour}[kind];
   root.render(<MemoryRouter key={kind+l}><View product={product} locale={l} tr={(ko,vi)=>l==='ko'?ko:vi} preview /></MemoryRouter>);
 };
 `},bundle:true,jsx:'automatic',write:false,outdir:'out',format:'iife',define:{'import.meta.env':'{}'},
 plugins:[{name:'offline',setup(b){
   b.onResolve({filter:/DailyTourRequest$/},()=>({path:'request',namespace:'offline'}));
   b.onLoad({filter:/.*/,namespace:'offline'},()=>({contents:'export default function Request(){return null}'}));
 }}]});
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>console.error(e.message));
  await page.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<!doctype html><style>*{box-sizing:border-box}body{margin:0}</style><div id="app"></div>'}):r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"/>'}));
  await page.goto('https://qa.invalid/');
  for(const f of bundle.outputFiles)await(f.path.endsWith('.css')?page.addStyleTag({content:f.text}):page.addScriptTag({content:f.text}));
  for(const kind of ['daily','hm','tour'])for(const locale of ['ko','vi']){
   console.log(kind,locale);
   await page.evaluate(args=>window.showCase(...args),[kind,locale]);
   const rows=page.locator({daily:'li.step',hm:'.hm-activity',tour:'.siv-act'}[kind]);
   if(kind==='hm')await page.locator('.hm-day summary').click();
   await rows.last().waitFor();
   for(const width of [1440,768,390]){
    await page.setViewportSize({width,height:900});
    await page.evaluate(async()=>{await Promise.all([...document.querySelectorAll('img')].map(img=>{img.loading='eager';return img.decode()}))});
    const counts=await rows.evaluateAll(nodes=>nodes.map(el=>{
     const imgs=[...el.querySelectorAll('img')];
     for(const img of imgs){
       const b=img.getBoundingClientRect();
       if(!b.width||!b.height||b.right>innerWidth+1||b.left< -1)throw Error('image overflow '+JSON.stringify(b));
     }
     return imgs.length;
    }));
    assert.deepEqual(counts,kind==='tour'?[0,1,1,1]:[0,1,3,kind==='daily'?40:12]);
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
