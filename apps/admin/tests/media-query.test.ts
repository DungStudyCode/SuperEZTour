import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mediaParams,localPage,legacyIndex} from '../src/features/products/media/mediaQuery.ts';
import type {AdminClient} from '../src/api/client.ts';

test('media query sends only valid non-empty fields',()=>{
 assert.equal(mediaParams({destination:'',category:'x',kind:'all',from:'2026-02-30',to:'',trash:'0'},'  ',0).toString(),'page=1');
 const p=mediaParams({category:'private-tours',destination:'phu-quoc',kind:'video',from:'2026-02-01'},' biển ',3,'image','ha-noi');
 assert.deepEqual(Object.fromEntries(p),{page:'3',kind:'image',q:'biển',category:'private-tours',destination:'phu-quoc',from:'2026-02-01'});
});
test('old API pages use only page and kind, preserve unknown assets and apply priority before slicing',async()=>{
 const items=Array.from({length:63},(_,i)=>({id:String(i),filename:i===60?'Phu_Quoc_beach.jpg':'photo-'+i+'.png',
   width:20,height:20,bytes:1024,createdAt:i===60?'2026-01-31T17:00:00Z':'2026-01-31T16:59:59Z'}));
 function batch(n:number){return {items:items.slice((n-1)*30,n*30),totals:{count:items.length,bytes:'64512'},hasMore:n<3}}
 const urls:string[]=[];
 const api={get:async(path:string)=>{urls.push(path);return batch(Number(new URL(path,'https://local.invalid').searchParams.get('page')))}} as unknown as AdminClient;
 const result=await legacyIndex(api,batch(1),'image',new AbortController().signal);
 assert.deepEqual(urls,['/catalog/media?page=2&kind=image','/catalog/media?page=3&kind=image']);
 const scope={destination:'phu-quoc',category:'private-tours',ids:['61']};
 const filter=(filters:Record<string,string>,q='',page=1)=>localPage(result,mediaParams(filters,q,page,'image',scope.destination),scope);
 assert.equal(filter({}).totals.count,63);
 assert.deepEqual(filter({}).items.slice(0,2).map(x=>x.id),['60','61']);
 assert.equal(filter({},'',3).items.length,3);
 assert.equal(filter({destination:'phu-quoc',category:'private-tours'}).items[0].id,'61');
 assert.equal(filter({from:'2026-02-01',to:'2026-02-01'},'Phú Quốc').items[0].id,'60');
 assert.equal(filter({},'photo-29').items[0].id,'29');
 assert.equal(filter({to:'2026-01-31'}).totals.count,62);
});
