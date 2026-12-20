// Display groups only. Catalog IDs remain authoritative for configuration and storage.
const definitions = [
  ['private-tours', 'Tour riêng', '프라이빗 투어', true, 'tour', 'clock', true],
  ['golf', 'Golf', '골프', true, 'golf', 'none', true],
  ['daily-tours', 'Daily Tour', '데이 투어', true, 'daily', 'clock', false],
  ['honeymoon', 'Honeymoon theo gói', '허니문 패키지', true, 'couple', 'period', true],
  ['attraction-tickets', 'Vé tham quan', '관광지 입장권', true, 'catalog', 'none', false],
  ['cruises', 'Du thuyền', '크루즈', true, 'catalog', 'clock', false],
  ['accommodation', 'Lưu trú', '숙소', false, 'stay', 'none', false],
  ['private-transport', 'Xe', '차량', false, 'catalog', 'none', false],
  ['spa-wellness', 'Spa', '스파', false, 'catalog', 'none', false],
  ['local-guides', 'Hướng dẫn viên', '가이드', false, 'catalog', 'none', false],
  ['dining', 'Ẩm thực', '다이닝', false, 'catalog', 'none', false],
  ['experiences', 'Trải nghiệm', '체험', false, 'catalog', 'none', false],
];

export const requiredProductCapabilities = Object.freeze([
  'identity','productTier','list','search','filter','sort','pagination','editor','header','actions',
  'media','validation','publication','sales','placements','trash','restore','completion','revision',
  'localization','card','detail','myTrip','consultation','responsive','accessibility','tokens'
]);
const shared = Object.fromEntries(requiredProductCapabilities.map(key=>[key,'REQUIRED']));
export const marketCategories = definitions.map(([id, vi, ko, priced, editor, schedule, packages], index) => ({
  id, name:{vi, ko}, priced, order:(index+1)*10, editor, schedule,
  capabilities:Object.freeze({...shared, create:'REQUIRED',
    pricing:priced?'REQUIRED':'NOT_APPLICABLE', packageTier:packages?'REQUIRED':'NOT_APPLICABLE',
    itinerary:schedule==='none'?'NOT_APPLICABLE':'REQUIRED',
    timeValidation:schedule==='clock'?'REQUIRED':'NOT_APPLICABLE',
    homepage:['tour','couple'].includes(editor)?'OPTIONAL':'NOT_APPLICABLE', quickPreview:'OPTIONAL'}),
  exceptions:{
    ...(!priced&&{pricing:'Inquiry only'}),
    ...(!packages&&{packageTier:'No independent service package model'}),
    ...(schedule==='none'&&{itinerary:'No structured itinerary in the current contract'}),
    ...(schedule!=='clock'&&{timeValidation:schedule==='period'?'Day periods only':'No timed activity list'}),
    ...(!['tour','couple'].includes(editor)&&{homepage:'No supported homepage placement'})
  }
}));
export const productRegistry = Object.freeze(Object.assign(Object.create(null),Object.fromEntries(marketCategories.map(row=>[row.id,row]))));

export function marketCategory(product) {
  const id = product?.categoryId ?? product?.category;
  const slug = product?.slug ?? product?.displaySnapshot?.slug ?? '';
  if (id === 'private-tours' || id === 'experiences') {
    if (product.styles?.includes('honeymoon') || /(^|-)honeymoon(-|$)/i.test(slug)) return 'honeymoon';
    if (['day','half-day'].includes(product.serviceFormat) || product.subtype === 'DAILY_TOUR' ||
        /(^|-)(day|daily)-tour(-|$)/i.test(slug)) return 'daily-tours';
  }
  return id;
}

export function pricedCategory(id) {
  return marketCategories.some(c => c.id === id && c.priced);
}

export function marketPrice(product) {
  if (!pricedCategory(marketCategory(product)) || product.illustrative || product.isIllustrative ||
      ['closed','paused'].includes(product.salesStatus)) return null;
  const price = product.catalogPrice ?? product.price ?? {
    amount:product.priceAmount, currency:product.priceCurrency, mode:product.priceMode, unit:product.priceUnit,
  };
  return ['fixed','starting'].includes(price.mode) && Number.isSafeInteger(price.amount) &&
    price.amount > 0 && ['VND','KRW','USD'].includes(price.currency) ? price : null;
}

export function priceFallback(product, locale) {
  if (marketCategory(product) === 'accommodation' && !product.illustrative) {
    if (product.salesStatus === 'inquiry') return locale === 'ko' ? '견적 문의' : 'Liên hệ báo giá';
    if (product.salesStatus === 'closed') return locale === 'ko' ? '판매 종료' : 'Ngừng bán';
  }
  if (!pricedCategory(marketCategory(product))) return locale === 'ko' ? '상담 전용' : 'Chỉ tư vấn';
  return locale === 'ko' ? '요금 문의' : 'Liên hệ báo giá';
}

export function tripUnits(item) {
  const c=item.configuration;
  if(item.categoryId==="golf")return c.players;
  if(item.categoryId==="attraction-tickets")return item.quantity;
  if(item.categoryId==="daily-tours")return c.adults;
  if(item.categoryId==="cruises")return c.occupancy?.reduce((n,r)=>n+r.adults,0)||1;
  return 1;
}
export function tripMoney(product, item) {
  const price = marketPrice(product);
  if (!price || price.mode !== 'fixed') return null;
  const config = item.configuration;
  let count;
  if (price.unit === 'ticket' && product.categoryId === 'attraction-tickets') count = item.quantity;
  if (price.unit === 'person-round' && product.categoryId === 'golf' && !config.addOnIds?.length) count = config.players;
  if (price.unit === 'person' && marketCategory(product) === 'daily-tours' && !config.childAges?.length) count = config.adults;
  if (price.unit === 'person-cruise' && product.categoryId === 'cruises' && config.occupancy?.length &&
      config.occupancy.length === config.cabinCount && config.occupancy.every(room => !room.childAges.length)) {
    count = config.occupancy.reduce((sum, room) => sum + room.adults, 0);
  }
  const amount = price.amount * count;
  return Number.isSafeInteger(count) && count > 0 && Number.isSafeInteger(amount) ? {amount,currency:price.currency} : null;
}

// rate is VND per KRW. Round the payable unit once, then extend by quantity.
export function displayMoney(amount,currency,locale,policy,units=1){
 const source={amount,currency};
 if(!policy || !Number.isSafeInteger(amount) || amount<=0 || !Number.isSafeInteger(units) ||
   units<1 || amount%units || !['KRW','VND'].includes(currency)) return source;
 const target=locale==='ko'?'KRW':'VND';
 if(currency===target)return source;
 const rate=Math.round(policy.rate*1e6);
 if(!Number.isSafeInteger(rate)||rate<=0||![1,10,100,1000].includes(policy.step))return source;
 const step=BigInt(target==='KRW'?policy.step:1);
 const numerator=BigInt(amount/units)*BigInt(target==='KRW'?1e6:rate);
 const denominator=BigInt(target==='KRW'?rate:1e6)*step;
 const result=Number(((numerator+denominator/2n)/denominator)*step*BigInt(units));
 return Number.isSafeInteger(result)&&result>0?{amount:result,currency:target}:source;
}


// Use the catalog unit for manual pricing. Seasonal adjustments and extras
// remain denominated in the original currency.
export function priceForMarket(money,target,policy,offer,units=1){
 const {currency,amount}=money;
 if(target===currency)return {amount,currency};
 if(amount<0){const r=displayMoney(-amount,currency,target==="KRW"?"ko":"vi",policy);return {...r,amount:-r.amount}}
 if(target==='KRW'&&currency==='VND'&&offer?.krw>0&&Number.isSafeInteger(units)&&units>0){
   const delta=amount-offer.amount*units;
   if(!delta)return {amount:offer.krw*units,currency:target};
   const adjustment=displayMoney(Math.abs(delta),'VND','ko',policy);
   const total=offer.krw*units+Math.sign(delta)*adjustment.amount;
   if(adjustment.currency==='KRW'&&Number.isSafeInteger(total)&&total>0)return {amount:total,currency:target};
 }
 return displayMoney(amount,currency,target==='KRW'?'ko':'vi',policy,units);
}

// An automatic price has one authoritative input. A manual pair has two.
export function salePrices(price,policy){
 const {amount,manualKrw,method,source='VND'}=price;
 const vnd=Number.isSafeInteger(amount)&&amount>=0?amount:null;
 const krw=Number.isSafeInteger(manualKrw)&&manualKrw>=0?manualKrw:null;
 if(method==='manual')return {KRW:krw,VND:vnd};
 const convert=(value,from,to)=>{
   if(value==null||value===0)return value;
   const result=priceForMarket({amount:value,currency:from},to,policy);
   return result.currency===to&&result.amount<=2147483647?result.amount:null;
 };
 if(source==='KRW')return {KRW:krw,VND:convert(krw,'KRW','VND')};
 if(source==='VND')return {VND:vnd,KRW:convert(vnd,'VND','KRW')};
 return {VND:null,KRW:null};
}

export const productTiers = Object.freeze({
  COMFORT:{vi:'Tiện nghi trong tầm tay.',ko:'합리적인 가격으로 즐기는 알찬 여행',background:'#E8F7EF',color:'#16734B'},
  PREMIUM:{vi:'Dịch vụ cao cấp và trải nghiệm chọn lọc.',ko:'엄선된 경험과 한층 더 품격 있는 서비스',background:'#E8F3FF',color:'#1764A6'},
  SIGNATURE:{vi:'Trải nghiệm đặc quyền và cá nhân hóa.',ko:'오직 당신을 위한 특별한 맞춤 여행',background:'#F1EBFA',color:'#7042A1'},
});
export const tierKeys=Object.freeze(Object.keys(productTiers));
export const tierSchema={type:['string','null'],enum:[...tierKeys,null]};
export const isProductTier=value=>tierKeys.includes(value);
export function effectiveTiers(productTier,packages=[]){
  const visible=packages.filter(x=>x.active!==false);
  const values=visible.length?visible.map(x=>x.packageTier??productTier):[productTier];
  return tierKeys.filter(t=>values.includes(t));
}
