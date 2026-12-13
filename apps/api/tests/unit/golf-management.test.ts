import test from 'node:test';
import assert from 'node:assert/strict';
import {golfDocument,point} from '../../src/modules/admin/golf.ts';

const name={vi:'Tên',ko:'이름'},id='a'.repeat(64);
const make=()=>({name,destination:'da-nang',overview:name,coverId:id,gallery:[{id,key:'cover'}],
  course:{facts:{holes:18,par:72,terrain:name},location:{address:name},
    packages:[{title:name,key:'round',price:{amount:300},supplier:'private',cost:100,profit:1},
      {title:name,key:'off',price:{amount:50},active:false}],facilities:[]}});
test('Public Golf excludes inactive offers, suppliers and internal amounts at every depth',()=>{
  const data=golfDocument(make(),true);
  assert.equal(data.document.course.packages[0].profit,200);
  assert.equal(data.golf.packages.length,1);
  assert.equal(data.minimum,300);
  assert.doesNotMatch(JSON.stringify(data.golf),/supplier|private|profit|cost|off"/);
  assert.equal(data.golf.coverAssetId,'cover');
});
test('Partial draft, duplicate facilities, missing cover and invalid pin',()=>{
  assert.equal(golfDocument({destination:'da-nang',course:{}},false).minimum,null);
  assert.throws(()=>golfDocument({destination:'da-nang',course:{}},true));
  const x=make();
  assert.throws(()=>golfDocument({...x,coverId:'b'.repeat(64)},true));
  assert.throws(()=>golfDocument({...x,course:{...x.course,facilities:[{title:name,key:'a'},{title:name,key:'b'}]}},true));
  assert.throws(()=>point({lat:91,lng:50}));
  assert.equal(point(null),null);
});
