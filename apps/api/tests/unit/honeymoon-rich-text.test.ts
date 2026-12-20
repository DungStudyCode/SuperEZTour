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
