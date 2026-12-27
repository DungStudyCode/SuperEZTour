import {test} from 'node:test';
import assert from 'node:assert/strict';
import {marketCategories,productRegistry,requiredProductCapabilities,marketCategory,pricedCategory} from '@superez/contracts/marketplace';
import {tripFields} from '@superez/contracts/my-trip';

// Keep the regression baseline independent of the registry that generates the entries.
const baseline = 'identity productTier list search filter sort pagination editor header actions media validation publication sales placements trash restore completion revision localization card detail myTrip consultation responsive accessibility tokens'.split(' ');
function verifyFoundation(id:string, capabilities:Record<string,string>){
  for(const key of new Set([...baseline,...requiredProductCapabilities]))
    assert.equal(capabilities[key],'REQUIRED',id+'.'+key);
}
test('a missing or downgraded foundation capability fails for each editor',()=>{
  assert.equal(marketCategories.length,10);
  for(const {id,capabilities} of marketCategories){
    for(const key of baseline){
      const copy:Record<string,string>={...capabilities};
      delete copy[key];
      assert.throws(()=>verifyFoundation(id,copy),{code:'ERR_ASSERTION'});
      copy[key]='OPTIONAL';
      assert.throws(()=>verifyFoundation(id,copy),{code:'ERR_ASSERTION'});
    }
  }
});

test('product registry covers storage categories and display variants',()=>{
  assert.deepEqual(Object.keys(productRegistry).sort(),[...Object.keys(tripFields).filter(id=>!['experiences','dining'].includes(id)),'daily-tours','honeymoon'].sort());
  assert.equal(marketCategories.length,Object.keys(productRegistry).length);
  assert.equal(marketCategory({categoryId:'experiences',serviceFormat:'day'}),'daily-tours');
  assert.equal(marketCategory({categoryId:'private-tours',styles:['honeymoon']}),'honeymoon');
});
for(const entry of marketCategories)test('capabilities: '+entry.id,()=>{
  const {id,capabilities:c}=entry;
  assert.ok(entry.name.ko&&entry.name.vi);
  assert.ok(['tour','daily','couple','golf','stay','catalog'].includes(entry.editor));
  assert.ok(['none','clock','period'].includes(entry.schedule));
  verifyFoundation(id,c);
  for(const key of ['create','pricing','itinerary','timeValidation','packageTier','homepage','quickPreview']){
    assert.ok(['REQUIRED','OPTIONAL','NOT_APPLICABLE','LOCKED'].includes(c[key]),key);
    if(['LOCKED','NOT_APPLICABLE'].includes(c[key]))assert.ok(entry.exceptions[key],key);
  }
  assert.equal(pricedCategory(id),['private-tours','golf','daily-tours','honeymoon','attraction-tickets','cruises'].includes(id));
  assert.equal(c.create,'REQUIRED');
  assert.equal(c.packageTier==='REQUIRED',['private-tours','golf','honeymoon'].includes(id));
  assert.equal(c.timeValidation==='REQUIRED',['private-tours','daily-tours','cruises'].includes(id));
});
