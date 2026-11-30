import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {apiQuery} from '../../api/client';
import type {Activity,Note,Page} from '../../api/types';
import {useSession} from '../../app/session';
import {ErrorMessage,Pager,StateView} from '../../ui/components';
import {dateTime,statusLabel} from '../../ui/format';
import style from './leads.module.css';

export function Notes({path,canWrite,changed,dirty}:{path:string;canWrite:boolean;changed:()=>void;dirty:(value:boolean)=>void}){
 const {api}=useSession();
 const [cursor,setCursor]=useState(''),[stack,setStack]=useState<string[]>([]),[value,setValue]=useState(''),[result,setResult]=useState<Page<Note>>();
 const [error,setError]=useState<unknown>(),[submitError,setSubmitError]=useState<unknown>(),[busy,setBusy]=useState(false),[refresh,setRefresh]=useState(0),[loading,setLoading]=useState(true);
 const pending=useRef<{id:string;body:string}>();
 const save=useRef<AbortController>();
 useEffect(()=>{const c=new AbortController();setLoading(true);setError(null);setResult(undefined);
  void api.get<Page<Note>>(path+'/notes'+apiQuery({cursor}),'lead_notes',c.signal).then(data=>{if(!c.signal.aborted)setResult(data);},err=>{if(!c.signal.aborted)setError(err);}).finally(()=>{if(!c.signal.aborted)setLoading(false);});
  return()=>c.abort();},[api,path,cursor,refresh]);
 useEffect(()=>()=>save.current?.abort(),[]);
 return <div className="stack">
 {loading?<StateView kind="loading"/>:error?<><ErrorMessage error={error}/><button onClick={()=>setRefresh(i=>i+1)}>Tải lại ghi chú</button></>:result&&!result.items.length?<StateView kind="empty" message="Chưa có ghi chú."/>:
 <ul className={style.records}>{result?.items.map(note=><li key={note.id}><small>{dateTime(note.createdAt)}</small><p>{note.body}</p></li>)}</ul>}
 <Pager previous={stack.length?()=>{setCursor(stack.at(-1)!);setStack(stack.slice(0,-1));}:undefined} next={result?.nextCursor?()=>{setStack([...stack,cursor]);setCursor(result.nextCursor!);}:undefined}/>
 {canWrite&&<form onSubmit={async e=>{
  e.preventDefault();const body=value.trim();if(!body||save.current)return;
  if(!pending.current||pending.current.body!==body)pending.current={id:crypto.randomUUID(),body};
  const c=new AbortController();save.current=c;setBusy(true);setSubmitError(null);
  try{await api.write(path+'/notes','lead_note',{operationId:pending.current.id,body},{signal:c.signal});
   if(!c.signal.aborted){pending.current=undefined;setValue('');dirty(false);setCursor('');setStack([]);setRefresh(i=>i+1);changed();}
  }catch(e){if(!c.signal.aborted)setSubmitError(e);}
  finally{save.current=undefined;if(!c.signal.aborted)setBusy(false);}
 }}><label>Ghi chú nội bộ<textarea value={value} maxLength={2000} onChange={e=>{setValue(e.target.value);dirty(!!e.target.value.trim());}} required/></label><small>{value.length}/2.000 ký tự</small><ErrorMessage error={submitError}/><div><button className="primary" disabled={busy||!value.trim()}>Thêm ghi chú</button></div></form>}
 </div>;
}
const eventLabel:Record<string,string>={LEAD_RECEIVED:'Đã tiếp nhận',LEAD_ASSIGNMENT_CHANGED:'Đã đổi phân công',LEAD_STATUS_CHANGED:'Đã đổi trạng thái',LEAD_CLOSED:'Đã đóng lead',LEAD_REOPENED:'Đã mở lại lead',LEAD_NOTE_CREATED:'Đã thêm ghi chú'};
export function History({path}:{path:string}){
 const {api,state}=useSession(),[cursor,setCursor]=useState(''),[stack,setStack]=useState<string[]>([]);
 const q=useQuery({queryKey:['activity',state.kind==='ready'?state.identity.id:'',path,cursor],queryFn:({signal})=>api.get<Page<Activity>>(path+'/activity'+apiQuery({cursor}),'lead_activity',signal)});
 return <div className="stack">{q.isPending?<StateView kind="loading"/>:q.isError?<><ErrorMessage error={q.error}/><button onClick={()=>void q.refetch()}>Thử lại</button></>:!q.data?.items.length?<StateView kind="empty"/>:
 <ul className={style.records}>{q.data.items.map(row=><li key={row.id}><small>{dateTime(row.createdAt)}</small><p>{eventLabel[row.eventType]??'Cập nhật lead'} {row.toStatus&&<>· {statusLabel[row.toStatus]}</>}</p></li>)}</ul>}
 <Pager previous={stack.length?()=>{setCursor(stack.at(-1)!);setStack(stack.slice(0,-1));}:undefined} next={q.data?.nextCursor?()=>{setStack([...stack,cursor]);setCursor(q.data!.nextCursor!);}:undefined}/></div>;
}
