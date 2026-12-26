import {test} from 'node:test';
import assert from 'node:assert/strict';
import {honeymoonDocument} from '../../src/modules/catalog/honeymoon.ts';

const draft={
  destination:'da-nang',nights:0,maxLength:250,labels:{},
  stays:[],occasions:[],gallery:[],days:[],highlights:[],experiences:[],
  includes:[],excludes:[],policies:[],faq:[],
};
test('Honeymoon keeps plain descriptions and sanitizes formatted KO/VI content',()=>{
  const original={ko:'둘만의 여행',vi:'Kỳ nghỉ cho hai người'};
  const parse=(ko:string)=>honeymoonDocument({...draft,overview:{...original,ko}},false).overview;
  assert.deepEqual(parse(original.ko),original);
  const safe='<p><strong>허니문</strong></p>';
  assert.equal(parse(safe+'<script>bad()</script>').ko,safe);
  assert.throws(()=>parse('<script>bad()</script>'));
  assert.throws(()=>parse('a'.repeat(5001)));
  assert.throws(()=>honeymoonDocument({...draft,name:{ko:safe}},false));
});

test('Honeymoon draft accepts nights before itinerary without creating days or stays',()=>{
  const saved=honeymoonDocument({...draft,nights:3},false);
  assert.equal(saved.nights,3);
  assert.deepEqual(saved.days,[]);
  assert.deepEqual(saved.stays,[]);
  assert.throws(()=>honeymoonDocument(saved,true),(error:unknown)=>{
    assert.ok(error instanceof Error&&'fields' in error&&Array.isArray(error.fields));
    const paths=error.fields.map(field=>field.path);
    for(const path of ['days','nights','name','subtitle','gallery','faq','overview','experiences']){
      assert.ok(paths.includes(path),path);
    }
    assert.equal(paths.length,new Set(paths).size);
    return true;
  });
  for(const nights of [-1,1.5,31]){
    assert.throws(()=>honeymoonDocument({...draft,nights},false),{
      status:422,fields:[{path:'nights',code:'INVALID_HONEYMOON'}]
    });
  }
});
