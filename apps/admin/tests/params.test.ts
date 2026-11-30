import assert from 'node:assert/strict';
import {test} from 'node:test';
import {apiQuery,item,isUuid} from '../src/api/params.ts';

test('Admin query parameters omit blanks and preserve opaque cursor content',()=>{
  assert.equal(apiQuery({}), '');
  const query=apiQuery({reference:'',sort:'oldest',cursor:'a+b/c?&='});
  const value=new URLSearchParams(query);
  assert.deepEqual([...value],[['sort','oldest'],['cursor','a+b/c?&=']]);
});

test('Admin object parameters use UUIDs and reject path-like input',()=>{
  const uuid='D0DEE559-D73A-45E4-8EAD-4283800AB6E1';
  assert.equal(item(uuid),uuid.toLowerCase());
  for(const invalid of ['..','../../auth/me','id?path=x','x','']){
    assert.equal(isUuid(invalid),false);
    assert.throws(()=>item(invalid));
  }
});
