import { createHmac, timingSafeEqual } from 'node:crypto';
import { ApiError } from '../../shared/errors.ts';

export const leadStates=['NEW','CONTACTED','CONSULTING','QUOTED','CONFIRMED','CLOSED'] as const;
export interface Principal { id:string; role:'ADMIN'|'CONSULTANT'; sessionId:string; sessionDigest:string; restricted:boolean }
export function requireLeadPrincipal(p:Principal, admin=false) {
  if(p.restricted) throw new ApiError(403,'PASSWORD_CHANGE_REQUIRED');
  if(admin && p.role!=='ADMIN') throw new ApiError(403,'PERMISSION_DENIED');
}
export const etag=(version:number)=>'"lead-v'+version+'"';
export function checkVersion(header:string|undefined,version:number){
  if(!header)throw new ApiError(428,'PRECONDITION_REQUIRED');
  if(header!==etag(version))throw new ApiError(412,'STALE_LEAD_VERSION');
}
const segmenter=new Intl.Segmenter('ko',{granularity:'grapheme'});
export function mask(name:string|null,contact:string|null,method:string|null) {
  const first=name && segmenter.segment(name)[Symbol.iterator]().next().value?.segment;
  return {
    nameMasked:first ? first+'***' : null,
    contactMasked:contact && method ? method==='phone' ? '***'+contact.slice(-2) : method==='email' ? '***@***' : '***' : null,
  };
}
function invalidCursor():never {throw new ApiError(422,'INVALID_CURSOR');}
export interface Boundary { stamp:string; id:string }
export function encodeCursor(key:Buffer,scope:string,boundary:Boundary) {
  const encoded=Buffer.from(JSON.stringify({v:1,scope,...boundary})).toString('base64url');
  return encoded+'.'+createHmac('sha256',key).update(encoded).digest('base64url');
}
export function decodeCursor(key:Buffer,scope:string,token:string|undefined):Boundary|null {
  if(!token)return null;
  const m=/^([A-Za-z0-9_-]{1,980})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if(!m)return invalidCursor();
  const supplied=Buffer.from(m[2],'base64url');
  const expected=createHmac('sha256',key).update(m[1]).digest();
  if(supplied.length!==expected.length||supplied.toString('base64url')!==m[2]||!timingSafeEqual(supplied,expected))return invalidCursor();
  let payload;
  try{payload=JSON.parse(Buffer.from(m[1],'base64url').toString());}catch{return invalidCursor();}
  if(!payload||payload.v!==1||payload.scope!==scope||typeof payload.stamp!=='string'
    ||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z$/.test(payload.stamp)
    ||typeof payload.id!=='string'||!(/^[0-9]+$|^[a-f0-9-]{36}$/.test(payload.id)))return invalidCursor();
  return {stamp:payload.stamp,id:payload.id};
}
export function dateWindow(from:string|undefined,to:string|undefined,defaults=false) {
  const date=(input:string)=> {
    const value=new Date(input+'T00:00:00+09:00');
    if(!Number.isFinite(value.valueOf())||new Date(value.valueOf()+32400000).toISOString().slice(0,10)!==input)
      throw new ApiError(422,'INVALID_REPORTING_WINDOW');
    return value;
  };
  const day=86400000;
  if(defaults && !to)to=new Date(Date.now()+32400000+day).toISOString().slice(0,10);
  if(defaults && !from && to)from=new Date(date(to).valueOf()+32400000-30*day).toISOString().slice(0,10);
  if(Boolean(from)!==Boolean(to))throw new ApiError(422,'INVALID_REPORTING_WINDOW');
  const start=from?date(from):null,end=to?date(to):null;
  if(start&&end&&(end.valueOf()<=start.valueOf()||end.valueOf()-start.valueOf()>(defaults?90:365)*day))
    throw new ApiError(422,'INVALID_REPORTING_WINDOW');
  return {from,to,start,end};
}
export function safeText(input:string|undefined,max:number,required=false) {
  const value=input?.trim();
  if((required&&!value)||(input!==undefined&&(!value||[...value].length>max||/[\u0000-\u0008\u000b-\u001f\u007f]/u.test(value))))
    throw new ApiError(422,'INVALID_TEXT');
  return value??null;
}
