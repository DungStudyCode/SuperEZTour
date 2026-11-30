import { validators } from 'virtual:admin-schemas';
export {apiQuery,item} from './params';
export class AdminError extends Error {
  constructor(public status:number,public code:string,public reference?:string,public retryAfter?:number) {super(code);}
}
type Options={method?:'GET'|'POST'|'PATCH';body?:Record<string,unknown>;version?:string;signal?:AbortSignal;anonymous?:boolean};
const base='/api/v1/admin';
export class AdminClient {
  private csrf:string|undefined;
  private revision=0;
  private pending:Promise<string>|undefined;
  onSessionLost?:()=>void;
  clear(){this.revision++;this.csrf=undefined;this.pending=undefined;}
  async token(anonymous=false):Promise<string>{
    if(anonymous){this.clear();return (await this.get<{csrfToken:string}>('/auth/csrf','auth_csrf',undefined,true)).csrfToken;}
    if(this.csrf)return this.csrf;
    if(this.pending)return this.pending;
    const revision=this.revision;
    const promise=this.get<{csrfToken:string}>('/auth/csrf','auth_csrf').then(({csrfToken})=>{
      if(revision!==this.revision)throw new AdminError(0,'OBSOLETE');
      this.csrf=csrfToken;return csrfToken;
    }).finally(()=>{if(this.pending===promise)this.pending=undefined;});
    this.pending=promise;return promise;
  }
  get<T>(path:string,schema:string,signal?:AbortSignal,anonymous=false){return this.read<T>(path,schema,{signal,anonymous}).then(r=>r.data);}
  async write<T>(path:string,schema:string,body:Record<string,unknown>,options:Options&{csrf?:string}={}){
    const revision=this.revision;
    const csrf=options.csrf??await this.token();
    if(revision!==this.revision)throw new AdminError(0,'OBSOLETE');
    return this.read<T>(path,schema,{...options,method:options.method??'POST',body},csrf);
  }
  private async read<T>(path:string,schema:string,options:Options,csrf?:string):Promise<{data:T;etag:string|null}>{
    const revision=this.revision;
    const timeout=AbortSignal.timeout(12000);
    const signal=options.signal?AbortSignal.any([timeout,options.signal]):timeout;
    let response:Response;
    try{
      response=await fetch(base+path,{method:options.method??'GET',credentials:'same-origin',cache:'no-store',signal,
        headers:{Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{}),
          ...(csrf?{'X-CSRF-Token':csrf}:{}),...(options.version?{'If-Match':options.version}:{})},
        ...(options.body?{body:JSON.stringify(options.body)}:{})});
    }catch{
      throw new AdminError(0,options.signal?.aborted?'OBSOLETE':timeout.aborted?'TIMEOUT':'NETWORK');
    }
    if(revision!==this.revision)throw new AdminError(0,'OBSOLETE');
    if(response.status===204&&response.ok&&schema==='empty')return {data:undefined as T,etag:null};
    let data:unknown;
    try{data=await response.json();}catch{if(response.ok)throw new AdminError(0,'UNEXPECTED_RESPONSE');}
    if(revision!==this.revision)throw new AdminError(0,'OBSOLETE');
    if(!response.ok){
      const value=(data as {error?:{code?:unknown;requestId?:unknown}}|undefined)?.error;
      const code=typeof value?.code==='string'&&/^[A-Z0-9_]{1,60}$/.test(value.code)?value.code:'HTTP_ERROR';
      const reference=typeof value?.requestId==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(value.requestId)?value.requestId:undefined;
      if(response.status===401&&!options.anonymous&&code!=='INVALID_CREDENTIALS')this.onSessionLost?.();
      if(response.status===403&&/CSRF/.test(code)){this.csrf=undefined;}
      const retry=Number(response.headers.get('Retry-After'));
      throw new AdminError(response.status,code,reference,retry>0?retry:undefined);
    }
    if(!validators[schema]?.(data))throw new AdminError(0,'UNEXPECTED_RESPONSE');
    return {data:data as T,etag:response.headers.get('ETag')};
  }
}
