import React,{useEffect,useId,useRef,useState} from 'react';
import {formatClock} from './clock';
import './TimePicker.css';

const options=(count:number)=>Array.from({length:count},(_,n)=>String(n).padStart(2,'0'));
const hours=options(24),minutes=options(60);
const valid=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
type Props=Omit<React.InputHTMLAttributes<HTMLInputElement>,'type'|'onChange'|'value'|'defaultValue'> & {
  locale:string;
  allowed?:(time:string)=>boolean;
  value?:string;
  defaultValue?:string;
  onValueChange?:(time:string)=>void;
};

export function TimePicker({locale,value,defaultValue='',onValueChange,disabled,allowed,...attrs}:Props){
  const ko=locale==='ko';
  const input=useRef<HTMLInputElement>(null);
  const panel=useRef<HTMLSpanElement>(null);
  const id=useId();
  const [local,setLocal]=useState(defaultValue);
  const current=formatClock(value??local);
  const [draft,setDraft]=useState<string|null>(null);
  const [choice,setChoice]=useState(['00','00']);
  const [open,setOpen]=useState(false);
  const [error,setError]=useState(false);
  const title=ko?'시간 선택':'Chọn giờ';
  function commit(time:string){
    setError(false);
    setDraft(null);
    setLocal(time);
    if(time!==current)onValueChange?.(time);
  }
  function edit(text:string){
    setError(false);
    if(/^\d{4}$/.test(text))text=text.slice(0,2)+':'+text.slice(2);
    if(!text||valid.test(text))commit(text);
    else {setDraft(text);setError(text.length>=5)}
  }
  function finish(){
    if(draft==null)return;
    const time=formatClock(draft);
    if(valid.test(time))commit(time);
    else {setDraft(null);setError(true)}
  }
  function close(){
    panel.current?.hidePopover?.();
    setOpen(false);
  }
  useEffect(()=>{
    const el=panel.current!;
    if('showPopover' in el)el.setAttribute('popover','auto');
    const toggle=()=>setOpen(el.matches(':popover-open'));
    el.addEventListener('toggle',toggle);
    return ()=>el.removeEventListener('toggle',toggle);
  },[]);
  useEffect(()=>{
    if(!open)return;
    function outside(e:Event){
      if(!panel.current?.parentElement?.contains(e.target as Node))close();
    }
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    return ()=>{
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('focusin',outside);
    };
  },[open]);
  const permits=(hour:string,minute:string)=>allowed?.(hour+':'+minute)??true;
  const available=(hour:string)=>minutes.some(m=>permits(hour,m));
  function choose(hour:string,minute:string){
    setChoice([hour,permits(hour,minute)?minute:minutes.find(m=>permits(hour,m))??minute]);
  }
  function apply(minute=choice[1]){
    if(!permits(choice[0],minute))return;
    commit(choice[0]+':'+minute);
    close();
    input.current?.focus();
  }
  function show(){
    if(open){close();return}
    const box=input.current!.getBoundingClientRect(),el=panel.current!;
    const [hour,minute]=valid.test(current)?current.split(':'):['00','00'];
    choose(available(hour)?hour:hours.find(available)??hour,minute);
    setOpen(true);
    el.hidden=false;
    el.showPopover?.();
    const height=296;
    el.style.left=Math.max(6,Math.min(box.left,window.innerWidth-218))+'px';
    el.style.top=Math.max(6,Math.min(box.bottom+5,window.innerHeight-height-6,
      box.bottom+height+10>window.innerHeight&&box.top>height?box.top-height-5:Infinity))+'px';
    requestAnimationFrame(()=>{
      el.querySelector('select')?.focus({preventScroll:true});
      el.querySelectorAll('select').forEach(list=>{
        const selected=list.selectedOptions[0];
        if(selected)list.scrollTop=selected.offsetTop-list.clientHeight/2;
      });
    });
  }
  return <span className="sez-clock">
    <input {...attrs} type="text" disabled={disabled} ref={input} inputMode="numeric" autoComplete="off"
      placeholder="HH:mm" maxLength={5} pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
      value={draft??current} aria-invalid={error||attrs['aria-invalid']} aria-describedby={error?id+'-error':attrs['aria-describedby']}
      onChange={e=>edit(e.target.value)} onBlur={finish}
      onKeyDown={e=>{
        if(e.key==='Escape'){setDraft(null);setError(false)}
        if(e.key==='Enter'){e.preventDefault();e.stopPropagation();finish()}
        if(e.key==='ArrowDown'){e.preventDefault();show()}
      }}/>
    <button type="button" className="sez-clock-trigger" tabIndex={-1} disabled={disabled} aria-label={title}
      aria-keyshortcuts="ArrowDown" aria-expanded={open} aria-controls={id} onClick={show}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>
      </svg>
    </button>
    <span id={id} ref={panel} className="sez-clock-panel" hidden={!open}

      onKeyDown={e=>{
        if(e.key==='Escape'){e.stopPropagation();close();input.current?.focus()}
        if(e.key==='Enter'&&e.target instanceof HTMLSelectElement){e.preventDefault();e.stopPropagation();apply()}
      }}>
      {open&&<>
        {[hours,minutes].map((items,i)=>{
          const label=(ko?['시','분']:['Giờ','Phút'])[i];
          return <span key={i}>{label}
            <select size={6} aria-label={label} value={choice[i]}
              onChange={e=>i===0?choose(e.target.value,choice[1]):choose(choice[0],e.target.value)}>
              {items.map(v=><option key={v} disabled={i===0?!available(v):!permits(choice[0],v)}>{v}</option>)}
            </select>
          </span>
        })}
        <span className="sez-clock-quick" role="group" aria-label={ko?'빠른 분 선택':'Chọn phút nhanh'}>
          {['00','15','30','45'].map(minute=><button type="button" key={minute}
            disabled={!permits(choice[0],minute)} aria-pressed={choice[1]===minute} onClick={()=>apply(minute)}>{minute}</button>)}
        </span>
        <button type="button" disabled={!permits(choice[0],choice[1])} onClick={()=>apply()}>
          {ko?'선택':'Chọn'} {choice.join(':')}
        </button>
      </>}
    </span>
    {error&&<small role="alert" id={id+'-error'}>{ko?'시간 형식':'Nhập giờ từ'} 00:00 – 23:59</small>}
  </span>;
}
