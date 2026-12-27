export type Recovery={tag:string;key:string};
type Entry={tag:string;op:string;expires:number;iv:Uint8Array<ArrayBuffer>;data:ArrayBuffer};
async function store<T>(mode:IDBTransactionMode,fn:(s:IDBObjectStore)=>IDBRequest<T>){
 const db=await new Promise<IDBDatabase>((resolve,reject)=>{
  const r=indexedDB.open('sez-outbox',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('pending',{keyPath:'op'});
  r.onsuccess=()=>resolve(r.result);
  r.onerror=()=>reject(r.error);
 });
 try{
  return await new Promise<T>((resolve,reject)=>{
   const tx=db.transaction('pending',mode);
   const request=fn(tx.objectStore('pending'));
   tx.oncomplete=()=>resolve(request.result);
   tx.onabort=()=>reject(tx.error);
  });
 }finally{db.close()}
}
// The key comes from a successful sync and is never persisted in the browser.
const key=(r:Recovery)=>crypto.subtle.importKey('raw',Uint8Array.from(r.key.match(/../g)!,x=>parseInt(x,16)),'AES-GCM',false,['encrypt','decrypt']);
export async function enqueue(r:Recovery,payload:Record<string,unknown>){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(r),new TextEncoder().encode(JSON.stringify(payload)));
 await store('readwrite',s=>s.put({op:payload.op,expires:Date.now()+86400000,tag:r.tag,iv,data}));
}
export const removePending=(op:string)=>store('readwrite',s=>s.delete(op));
export async function restore(r:Recovery){
 const rows:Entry[]=await store('readonly',s=>s.getAll());
 for(const row of rows){
  if(row.expires<=Date.now()){await removePending(row.op);continue}
  if(row.tag!==r.tag)continue;
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:row.iv},await key(r),row.data);
  const payload=JSON.parse(new TextDecoder().decode(data));
  if(payload.owner===r.tag&&payload.op===row.op&&payload.action==='send')return payload as Record<string,unknown>;
 }
 return null;
}