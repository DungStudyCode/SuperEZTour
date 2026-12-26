import {useCallback,useId,useLayoutEffect,useRef,useState} from 'react';
import {ChevronDown,ChevronsDown,ChevronsUp,Plus} from 'lucide-react';
import {useLocale} from '../../../app/locale';
import './activityControls.css';

export function useActivityPanels(){
  const prefix=useId();
  const [closed,setClosed]=useState<Set<string>>(()=>new Set());
  const pending=useRef<string>();
  const id=(key:string)=>prefix+'-'+key;
  function fold(keys:string[],collapse:boolean){
    setClosed(previous=>{
      const next=new Set(previous);
      for(const key of keys)collapse?next.add(key):next.delete(key);
      return next;
    });
  }
  function added(key:string,completed?:string){
    pending.current=key;
    if(completed)fold([completed],true);
    fold([key],false);
  }
  useLayoutEffect(()=>{
    if(!pending.current)return;
    const panel=document.getElementById(id(pending.current));
    pending.current=undefined;
    const first=panel?.querySelector<HTMLElement>('input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled)');
    if(first){
      first.focus({preventScroll:true});
      if(first instanceof HTMLInputElement&&first.type==='text')first.select();
      first.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  });
  const expand=useCallback(()=>setClosed(previous=>previous.size ? new Set<string>() : previous),[]);
  return {closed,fold,added,expand,
    body:(key:string,add?:()=>void)=>({id:id(key),hidden:closed.has(key),'data-activity-body':'',
      onKeyDown:(event:React.KeyboardEvent<HTMLDivElement>)=>{
        if(!add||event.defaultPrevented||event.repeat||event.nativeEvent.isComposing||
          event.key!=='Enter'||!(event.ctrlKey||event.metaKey)||
          !event.currentTarget.contains(event.target as Node))return;
        event.preventDefault();
        add();
      }
    })};
}
type Panels=ReturnType<typeof useActivityPanels>;

export function ActivityActions({panels,keys,add,disabled,bottom=false}:{
  panels:Panels;keys:string[];add:()=>void;disabled?:boolean;bottom?:boolean;
}){
  const {t}=useLocale();
  if(bottom&&!keys.length)return null;
  return <div className={'act-controls'+(bottom?' act-bottom':'')}>
    {!bottom&&keys.length>0&&<>
      <button type="button" disabled={!keys.some(k=>panels.closed.has(k))} onClick={()=>panels.fold(keys,false)}>
        <ChevronsDown size={15}/>{t('Mở rộng tất cả','모두 펼치기')}
      </button>
      <button type="button" disabled={keys.every(k=>panels.closed.has(k))} onClick={()=>panels.fold(keys,true)}>
        <ChevronsUp size={15}/>{t('Thu gọn tất cả','모두 접기')}
      </button>
    </>}
    <button className="act-add" title="Ctrl / ⌘ + Enter" type="button" disabled={disabled} onClick={add}>
      <Plus size={16}/>{t('Thêm hoạt động','활동 추가')}{bottom&&<kbd>Ctrl ↵</kbd>}
    </button>
  </div>;
}

export function ActivityToggle({panels,itemKey,index,title,time,image,timeError}:{
  panels:Panels;itemKey:string;index:number;title?:string;time?:string;image?:string;timeError?:boolean;
}){
  const {t}=useLocale();
  const collapsed=panels.closed.has(itemKey);
  const name=t('Hoạt động ','활동 ')+(index+1);
  return <button type="button" className="act-toggle" aria-expanded={!collapsed} aria-controls={panels.body(itemKey).id}
    aria-label={(collapsed?t('Mở rộng','펼치기'):t('Thu gọn','접기'))+' '+name+' '+(title||'')}
    onClick={()=>panels.fold([itemKey],!collapsed)}>
    <ChevronDown size={16} aria-hidden="true"/>
    {collapsed&&image&&<img src={image} loading="lazy" alt="" draggable={false}/>}
    <span><b>{name}{time?' · '+time:''}</b>
      {collapsed&&timeError&&<small role="alert">{t('Kiểm tra giờ hoạt động','활동 시간 확인')}</small>}
      {collapsed&&<span>{title||t('Chưa có tên','제목 없음')}</span>}
    </span>
  </button>;
}

export function ActivityPhotos({ids,src,onChange,disabled}:{
  ids:string[];src:(id:string)=>string;onChange:(ids:string[])=>void;disabled?:boolean;
}){
  const {t}=useLocale();
  if(!ids.length)return null;
  function move(index:number,to:number){
    const next=ids.slice();
    next.splice(to,0,...next.splice(index,1));
    onChange(next);
  }
  return <div className="act-photos">{ids.map((id,i)=><div key={id}>
    <img src={src(id)} loading="lazy" alt={t('Ảnh ','사진 ')+(i+1)}/>
    <button type="button" disabled={disabled||i===0} aria-label={t('Đưa ảnh lên trước ','사진 앞으로 ')+(i+1)} onClick={()=>move(i,i-1)}>←</button>
    <button type="button" disabled={disabled||i===ids.length-1} aria-label={t('Đưa ảnh ra sau ','사진 뒤로 ')+(i+1)} onClick={()=>move(i,i+1)}>→</button>
    <button type="button" disabled={disabled} aria-label={t('Gỡ ảnh ','사진 제외 ')+(i+1)} onClick={()=>{if(confirm(t('Gỡ ảnh này khỏi mục đang nhập?','이 항목에서 사진을 제외할까요?')))onChange(ids.filter(x=>x!==id))}}>×</button>
  </div>)}</div>;
}
