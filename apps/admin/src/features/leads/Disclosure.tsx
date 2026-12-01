import {useEffect,useRef,useState} from 'react';
import {useSession} from '../../app/session';
import type {Reveal} from '../../api/types';
import {ErrorMessage,Modal} from '../../ui/components';
import {disclosureReasons} from '../../ui/format';
const fields={FULL_NAME:'Họ tên đầy đủ',PHONE:'Số điện thoại',EMAIL:'Email'};
export function Disclosure({path,contactMethod,special,close}:{path:string;contactMethod:string|null;special:boolean;close:()=>void}){
 const {api}=useSession();
 const [reason,setReason]=useState(''),[result,setResult]=useState<Reveal>(),[error,setError]=useState<unknown>(),[busy,setBusy]=useState(false);
 const active=useRef<AbortController>();
 const closeRef=useRef(close);closeRef.current=close;
 useEffect(()=>{
  const hide=()=>{if(document.hidden||!document.hasFocus())closeRef.current();};
  const pagehide=()=>closeRef.current();
  window.addEventListener('blur',hide);window.addEventListener('pagehide',pagehide);document.addEventListener('visibilitychange',hide);
  return()=>{window.removeEventListener('blur',hide);window.removeEventListener('pagehide',pagehide);document.removeEventListener('visibilitychange',hide);active.current?.abort();};
 },[]);
 useEffect(()=>{if(result){const timer=window.setTimeout(()=>closeRef.current(),60000);return()=>window.clearTimeout(timer);}},[result]);
 return <Modal title={special?'Mở yêu cầu đặc biệt':'Mở thông tin liên hệ'} description="Chỉ mở dữ liệu cần dùng. Hệ thống ghi lại lý do và người thao tác." close={close}>
 {result?<div className="stack"><div className="secret" aria-live="polite">{result.value}</div><p className="muted">Thông tin tự ẩn sau 60 giây hoặc khi rời cửa sổ.</p><button onClick={close}>Ẩn thông tin</button></div>:
 <form onSubmit={async e=>{
  e.preventDefault();if(active.current)return;
  const form=new FormData(e.currentTarget);const controller=new AbortController();active.current=controller;setBusy(true);setError(null);
  const explanation=String(form.get('explanation')??'').trim();
  try{
    const {data}=await api.write<Reveal>(path+(special?'/special-requests-reveal':'/contact-reveal'),'lead_revealed',
      {reasonCode:reason,...(explanation?{explanation}:{}),...(special?{}:{field:String(form.get('field'))})},{signal:controller.signal});
    if(!controller.signal.aborted)setResult(data);
  }catch(e){if(!controller.signal.aborted)setError(e);}
  finally{if(!controller.signal.aborted)setBusy(false);active.current=undefined;}
 }}>
 {!special&&<label>Trường cần mở<select name="field" required>
 {Object.entries(fields).filter(([k])=>k==='FULL_NAME'||k.toLowerCase()===contactMethod).map(([id,label])=><option key={id} value={id}>{label}</option>)}
 </select></label>}
 <label>Lý do<select value={reason} onChange={e=>setReason(e.target.value)} required><option value="">Chọn lý do</option>{Object.entries(disclosureReasons).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
 {reason==='OTHER'&&<label>Giải thích<textarea name="explanation" maxLength={500} required aria-describedby="reveal-explanation-guidance"/><small id="reveal-explanation-guidance">Chỉ ghi lý do nghiệp vụ. Tránh nhập tên, thông tin liên hệ hoặc yêu cầu riêng của khách.</small></label>}
 <ErrorMessage error={error}/><div className="actions"><button className="primary" disabled={busy}>Xác nhận mở</button><button type="button" onClick={close}>Hủy</button></div>
 </form>}
 </Modal>;
}
