import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {effectiveTiers} from '@superez/contracts/marketplace';
import assert from 'node:assert/strict';
import {marketCategories, marketCategory, marketPrice, priceFallback, tripMoney} from '@superez/contracts/marketplace';
import {listingQuery,marketSummary} from '../../pages/Marketplace/marketplaceData.js';

test('product changes and explicit clears never inherit package filter facets',()=>{
  const packages=[{packageTier:'COMFORT'},{packageTier:'PREMIUM'}];
  for(const locale of ['ko','vi']){
    for(const tier of ['COMFORT','PREMIUM','SIGNATURE','COMFORT',null,'PREMIUM']){
      const tiers=effectiveTiers(tier,packages);
      assert.ok(tiers.includes('COMFORT') && tiers.includes('PREMIUM'));
      const markup=renderToStaticMarkup(createElement(ProductTierBadge,{tier,tiers,locale,compact:true}));
      if(tier){
        assert.deepEqual(markup.match(/>EZ [A-Z]+</g),['>EZ '+tier+'<']);
        assert.doesNotMatch(markup,/hạng dịch vụ|서비스 등급/);
      } else {
        assert.equal(markup,'');
      }
    }
    const adminMarkup=renderToStaticMarkup(createElement(ProductTierBadge,{tier:'PREMIUM',tiers:['COMFORT','PREMIUM'],locale,admin:true,compact:true}));
    assert.match(adminMarkup,/hạng dịch vụ|서비스 등급/);
    const adminUnclassified=renderToStaticMarkup(createElement(ProductTierBadge,{tier:null,tiers:[],locale,admin:true,compact:true}));
    assert.match(adminUnclassified,locale==='vi'?/Chưa phân hạng/:/등급 미지정/);
  }
});
const price={amount:125000,currency:'VND',unit:'ticket',mode:'fixed'};
test('Ordered bilingual groups use the same policy on catalog DTOs and inventory rows',()=>{
  assert.deepEqual(marketCategories.map(c=>c.id),['private-tours','golf','daily-tours','honeymoon','attraction-tickets','cruises','accommodation','private-transport','spa-wellness','local-guides']);
  marketCategories.forEach(({id,name},index)=>{
    const product={categoryId:id,price};
    assert.ok(name.vi && name.ko);
    assert.equal(Boolean(marketPrice(product)),index<6);
    assert.equal(Boolean(marketPrice({category:id,priceAmount:price.amount,priceCurrency:price.currency,priceMode:price.mode})),index<6);
    for(const lang of ['vi','ko']){
      const summary=marketSummary(product,lang);
      assert.equal(summary.isQuoteRequired,index>=6);
      if(index>=6)assert.equal(summary.primaryText,priceFallback(product,lang));
    }
  });
});
test('Display groups keep non-tour activities and couples distinct',()=>{
  assert.equal(marketCategory({category:'private-tours',styles:['couple']}),'private-tours');
  assert.equal(marketCategory({category:'private-tours',slug:'sig-tour-honeymoon-sapa'}),'honeymoon');
  assert.equal(marketCategory({categoryId:'experiences',serviceFormat:'day'}),'daily-tours');
  assert.equal(marketCategory({categoryId:'experiences',slug:'esim',serviceFormat:'half-day'}),'experiences');
  assert.equal(marketCategory({categoryId:'golf',serviceFormat:'day'}),'golf');
});
test('No invented amounts and no stale price filters on consultation categories',()=>{
  for(const change of [{amount:null},{amount:0},{amount:-4},{currency:null},{mode:'quote-only'}]){
    assert.equal(marketPrice({categoryId:'golf',price:{...price,...change}}),null);
  }
  assert.equal(marketPrice({categoryId:'cruises',illustrative:true,price}),null);
  const params=new URLSearchParams('category=accommodation&basis=ticket&min=5&sort=low');
  assert.deepEqual(listingQuery(params,'vi'),{category:'accommodation',page:'1',limit:'8'});
});
test('Only confirmed fixed-price units contribute to trip totals',()=>{
  const item={quantity:3,configuration:{players:2,adults:2,childAges:[],cabinCount:1,occupancy:[{adults:2,childAges:[]}]}};
  for(const [categoryId,unit,quantity] of [['attraction-tickets','ticket',3],['golf','person-round',2],['daily-tours','person',2],['cruises','person-cruise',2]]){
    assert.deepEqual(tripMoney({categoryId,price:{...price,unit}},item),{amount:price.amount*quantity,currency:price.currency});
    assert.equal(tripMoney({categoryId,price:{...price,unit,mode:'starting'}},item),null);
  }
  assert.equal(tripMoney({categoryId:'spa-wellness',price},item),null);
  assert.equal(tripMoney({categoryId:'golf',price:{...price,unit:'person-round'}},{configuration:{}}),null);
});
