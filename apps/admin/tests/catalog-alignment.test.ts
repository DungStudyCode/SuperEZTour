import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mapCatalog} from '../src/features/products/catalog.ts';
import {displayPrice,newProduct} from '../src/features/products/model.ts';

const card:Parameters<typeof mapCatalog>[0]={
 id:'test-id',slug:'catalog-alignment',categoryId:'accommodation',
 name:{vi:'Phòng thử hợp đồng',ko:''},summary:{vi:'',ko:'설명'},
 cover:{url:'/assets/test.webp'},destinationIds:['da-nang'],serviceFormat:'flexible',
 durationMinutes:null,price:{currency:'KRW',amount:182000,unit:'room-night',mode:'starting'},
 salesStatus:'closed',illustrative:true,
};
test('illustrative Catalog prices and missing fields remain distinct',()=>{
 const product=mapCatalog(card);
 assert.equal(product.source,'illustrative');
 assert.equal(product.publication,'unknown');
 assert.equal(product.sale,'closed');
 assert.equal(product.fields.nameKo,'');
 assert.equal(product.fields.stars,undefined);
 assert.equal(product.records.rooms,undefined);
 assert.equal(product.currency,'KRW');
 assert.equal(product.fields.priceUnit,'room-night');
 assert.equal(product.price,'182000');
 assert.match(displayPrice(product,'Ko'),/182,000/);
});
test('unregistered draft prices do not imply currency or a quotation policy',()=>{
 const product=newProduct('private-tours');
 assert.equal(product.currency,'');
 assert.equal(product.sale,'unknown');
 assert.equal(displayPrice(product),'Chưa cập nhật');
});
