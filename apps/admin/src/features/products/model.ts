import { marketCategories } from '@superez/contracts/marketplace';
export const categories = marketCategories.map(({id,name})=>[id,name.vi] as const);
export const destinations = ['Hà Nội','Đà Nẵng','Sa Pa','Hạ Long','Ninh Bình','Huế','Nha Trang','Đà Lạt','Hồ Chí Minh','Phú Quốc'];
export const publication = {draft:'Nháp',published:'Công khai',hidden:'Đã ẩn',archived:'Lưu trữ',unknown:'Chưa cập nhật'} as const;
export const saleStatus = {open:'Mở bán',paused:'Tạm ngừng',quote:'Liên hệ báo giá',closed:'Đóng bán',unknown:'Chưa cập nhật'} as const;
export const priceUnits:Record<string,string>={person:'người',group:'nhóm','room-night':'phòng/đêm','vehicle-trip':'chuyến','vehicle-day':'xe/ngày','person-round':'người/vòng',ticket:'vé',session:'buổi','person-cruise':'khách/chuyến','guide-day':'ngày hướng dẫn',service:'dịch vụ'};
export type Category = typeof categories[number][0];
export type ProductKind = 'private-tours' | 'accommodation';
export type RecordFields = Record<string,string>;
export type Product = {
  id:string; kind:Category; name:string; destination:string; price:string; currency:string;
  source:'catalog'|'illustrative'|'prototype';
  publication:keyof typeof publication; sale:keyof typeof saleStatus; updated:string;
  fields:RecordFields; records:Record<string,RecordFields[]>;
};
export function categoryName(id:string){return categories.find(([key])=>key===id)?.[1]??({experiences:'Trải nghiệm',dining:'Ẩm thực'} as Record<string,string>)[id]??'Sản phẩm';}
export function isEditorKind(id:string):id is ProductKind{return id==='private-tours'||id==='accommodation';}
export function newProduct(kind:ProductKind):Product{
  return {id:crypto.randomUUID(),kind,name:'',destination:'',price:'',currency:'',source:'prototype',publication:'draft',sale:'unknown',
    updated:new Date().toISOString(),fields:{},records:{}};
}
export function displayPrice(product:Product,lang:'Vi'|'Ko'='Vi'){
  if(product.fields.priceMode==='quote-only')return lang==='Ko'?'요금 문의':'Liên hệ báo giá';
  if(!product.price||!product.currency)return lang==='Ko'?'미등록':'Chưa cập nhật';
  const price=new Intl.NumberFormat(lang==='Ko'?'ko-KR':'vi-VN',{style:'currency',currency:product.currency}).format(Number(product.price));
  return (product.fields.priceMode==='starting'?(lang==='Ko'?'최저 ':'Từ '):'')+price;
}
