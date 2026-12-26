import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowLeft,AlertCircle,Ellipsis,Eye,Globe,Save} from 'lucide-react';
import {useLocale} from '../../app/locale';
import {ProductIdentity,WebsiteBadges,type RecordState,type Action} from './WebsiteControls';
import {EditorLifecycleActions} from './Lifecycle';
import {useSession} from '../../app/session';
import './productEditorLayout.css';

// Only the editable document goes into a new draft. Identity and status come from the new editor.
export function useCopySource(id?:string){
 const [params]=useSearchParams();
 const copy=params.get('copy');
 return !id&&copy&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(copy)?copy:undefined;
}
export function copyDocument<T extends {name:{vi:string;ko:string}}>(source:T){
 const doc=structuredClone(source);
 doc.name.vi+=' (bản sao)';
 doc.name.ko+=' (복사)';
 return doc;
}

type Props={
 record:RecordState; title:string; home:string; dirty:boolean; disabled:boolean;
 back?:()=>void; listState?:unknown; preview?:string|(()=>void); save:()=>void;
 archive?:()=>void; duplicate?:string; saveDisabled?:boolean; publishDisabled?:boolean; inquiry?:boolean; displayOnly?:boolean;
 onAction?:(a:Action)=>void; extra?:ReactNode; notice?:ReactNode;
 draftValues?:unknown; restoreDraft?:(raw:string)=>void; saving?:boolean; saveError?:unknown;
};
function View({target,saved=false}:{target:Props['preview'];saved?:boolean}){
 const {t}=useLocale();
 const label=<><Eye size={15}/>{saved?t('Xem bản đã lưu','저장본 보기'):t('Xem trước','미리보기')}</>;
 return typeof target==='function'?<button type="button" onClick={target}>{label}</button>:
 target?<a href={target} target="_blank" rel="noopener noreferrer">{label}</a>:null;
}
function ProductActionMenu({props,href}:{props:Props;href:string}){
 const {t}=useLocale(),ref=useRef<HTMLDetailsElement>(null);
 const {record,dirty,disabled,onAction,extra,preview,inquiry,displayOnly}=props;
 const [message,setMessage]=useState('');
 const active=['open','inquiry'].includes(record.salesStatus||'');
 const locked=disabled||dirty;
 if(!record.id)return null;
 return <details ref={ref} className="pe-menu" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false}}
   onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus()}}}>
  <summary aria-label={t('Thao tác sản phẩm','상품 작업')} onClick={()=>setMessage('')}><Ellipsis size={19}/></summary>
  <div onClick={e=>{if((e.target as Element).closest('button:not([data-copy]),a')&&ref.current)ref.current.open=false}}>
   {href&&<button type="button" data-copy onClick={async()=>{
    try{await navigator.clipboard.writeText(new URL(href,location.origin).href);setMessage(t('Đã sao chép','복사 완료'))}
    catch{setMessage(t('Không thể sao chép','복사 실패'))}
   }}>{message||t('Sao chép liên kết','링크 복사')}</button>}
   {href&&preview&&<View target={preview} saved/>}
   {props.duplicate&&!locked&&<Link to={props.duplicate}>{t('Nhân bản sản phẩm','상품 복제')}</Link>}
   {extra}
   {record.publication==='published'&&onAction&&<>
    {!displayOnly&&<button type="button" disabled={locked} onClick={()=>onAction(active?'pause':'resume')}>
     {inquiry?(active?t('Tạm ngừng tư vấn','상담 일시 중지'):t('Nhận tư vấn trở lại','상담 재개')):(active?t('Tạm ngừng bán','판매 일시 중지'):t('Mở bán lại','판매 재개'))}</button>}
    <button type="button" disabled={locked} onClick={()=>onAction('hide')}>{t('Ẩn sản phẩm','상품 숨기기')}</button>
   </>}
   {record.publication==='draft'&&props.archive&&<button type="button" disabled={locked} onClick={props.archive}>{t('Lưu trữ','보관')}</button>}
   <EditorLifecycleActions id={record.id} archive={!props.archive&&record.publication==='draft'} disabled={locked}/>
  </div>
 </details>
}
export function useUnsavedProductWarning(dirty:boolean){
  useEffect(()=>{
    if(!dirty)return;
    const unload=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',unload);
    return ()=>window.removeEventListener('beforeunload',unload);
  },[dirty]);
}

function useDraftStatus(props:Props){
 const {record,dirty,disabled,saveDisabled,saving,saveError,save}=props;
 const {t,locale}=useLocale();
 const {state}=useSession();
 const key=state.kind==='ready'&&record.id&&Number.isInteger(record.revision)&&props.draftValues
   ? JSON.stringify(['product-recovery-v1',state.identity.id,record.id,record.revision]):'';
 const snapshot=dirty&&key?JSON.stringify(props.draftValues):null;
 const [backup,setBackup]=useState<{key:string;raw:string}>();
 const [storageError,setStorageError]=useState(false);
 useLayoutEffect(()=>{
   if(!key)return;
   try{
     const raw=sessionStorage.getItem(key);
     setBackup(raw?{key,raw}:undefined);
   }catch{setStorageError(true)}
 },[key]);
 useEffect(()=>{
   if(!snapshot||!key)return;
   try{
     sessionStorage.setItem(key,snapshot);
     setBackup(undefined);
     setStorageError(false);
   }catch{setStorageError(true)}
 },[key,snapshot]);
 const editedKey=useRef('');
 useEffect(()=>{
   if(dirty)editedKey.current=key;
   else if(key&&editedKey.current===key){
     try{sessionStorage.removeItem(key);setBackup(undefined)}catch{setStorageError(true)}
     editedKey.current='';
   }
 },[dirty,key]);
 const lastKey=useRef(key);
 const wasSaving=useRef(false);
 const latest=useRef(save);
 const attempted=useRef<string|null>(null);
 const previous=useRef(record);
 const [last,setLast]=useState<{id:string;time:Date}>();
 useLayoutEffect(()=>{latest.current=save},[save]);
 useEffect(()=>{
   const before=previous.current;
   previous.current=record;
   const oldKey=lastKey.current;
   lastKey.current=key;
   const confirmed=wasSaving.current&&!saving&&!saveError;
   wasSaving.current=!!saving;
   if(confirmed&&record.id&&record.id===before.id&&(record.revision??0)>(before.revision??0)&&!dirty){
     if(oldKey)try{sessionStorage.removeItem(oldKey)}catch{setStorageError(true)}
     setLast({id:record.id,time:new Date()});
   }
 },[record,dirty,key,saving,saveError]);
 useEffect(()=>{
   if(!snapshot){attempted.current=null;return}
   if(record.publication!=='draft'||disabled||saveDisabled||saving||saveError||snapshot===attempted.current)return;
   const timer=window.setTimeout(()=>{
     attempted.current=snapshot;
     latest.current();
   },1500);
   return ()=>window.clearTimeout(timer);
 },[key,record.publication,snapshot,disabled,saveDisabled,saving,saveError]);
 const status=saving?t('Đang lưu…','저장 중…'):dirty&&saveError?t('Lỗi lưu','저장 실패'):
   dirty?t('Chưa lưu','저장 전'):last&&last.id===record.id?t('Đã lưu','저장됨'):props.notice;
 if(backup&&backup.key===key&&!dirty&&props.restoreDraft)return <>
   <button type="button" disabled={disabled} onClick={()=>{
     try{props.restoreDraft?.(backup.raw);setBackup(undefined)}catch{setStorageError(true)}
   }}>{t('Khôi phục thay đổi','변경 복구')}</button>
   <button type="button" disabled={disabled} onClick={()=>{
     try{sessionStorage.removeItem(key);setBackup(undefined)}catch{setStorageError(true)}
   }}>{t('Bỏ bản tạm','임시본 삭제')}</button>
 </>;
 return <>{status}{storageError&&dirty&&t(' · Không thể sao lưu trong tab',' · 탭 백업 불가')}{last&&last.id===record.id&&<> · {last.time.toLocaleTimeString(locale)}</>}</>;
}
export function ProductEditorHeader(props:Props){
 const status=useDraftStatus(props);
 const {t,locale}=useLocale(),ref=useRef<HTMLElement>(null);
 const {record,title,home,dirty,disabled,preview,back,save,onAction,inquiry,displayOnly}=props;
 const published=record.publication==='published',archived=record.publication==='archived';
 const href=published&&record.slug?'/marketplace/products/'+encodeURIComponent(record.slug):'';
 useLayoutEffect(()=>{
  const el=ref.current!,parent=el.parentElement!;
  function resize(){parent.style.setProperty('--pe-height',el.offsetHeight+'px')}
  resize();const observer=new ResizeObserver(resize);observer.observe(el);return ()=>observer.disconnect();
 },[]);
 const label=<><ArrowLeft size={14}/>{t('Quay lại danh sách','목록으로')}</>;
 return <header ref={ref} className="pe-header">
  <div className="pe-title"><div>{back?<button type="button" onClick={back}>{label}</button>:
    <Link to={home} state={props.listState} onClick={e=>{if(dirty&&!confirm(t('Bỏ thay đổi chưa lưu?','저장하지 않은 변경 사항을 취소할까요?')))e.preventDefault()}}>{label}</Link>}
    <small role="status">{status}</small></div>
   <h1 title={title}>{title}</h1><div><ProductIdentity record={record}/><ProductTierBadge tier={record.productTier} locale={locale}/><WebsiteBadges record={record}/></div>
  </div>
  <div className="pe-actions">
   {href?<a href={href} target="_blank" rel="noopener noreferrer"><Eye size={15}/>{t('Xem sản phẩm','상품 보기')}</a>:<View target={preview}/>}
   <button type="button" disabled={archived||disabled||props.saveDisabled} onClick={save}><Save size={15}/>{!record.id||record.publication==='draft'?t('Lưu nháp','초안 저장'):t('Lưu thay đổi','변경 저장')}</button>
   {!published&&!archived&&onAction&&<button type="button" className="pe-primary" disabled={disabled||props.publishDisabled} onClick={()=>onAction('publish')}><Globe size={15}/>
    {displayOnly?t('Công khai','공개'):inquiry?t('Công khai & nhận tư vấn','공개 및 상담 접수'):t('Công khai & mở bán','공개 및 판매 시작')}</button>}
   <ProductActionMenu props={props} href={href}/>
  </div>
 </header>
}
export function ProductEditorNavigation({labels,active,select,warnings=[],icons=[]}:{
 labels:string[];active:number;select:(index:number)=>void;warnings?:number[];icons?:ReactNode[];
}){
 const {t}=useLocale();
 return <nav className="pe-nav" aria-label={t('Nhóm chỉnh sửa','편집 항목')}>{labels.map((label,i)=>
  <button key={i} type="button" aria-pressed={active===i} onClick={e=>{
    const main=e.currentTarget.parentElement?.nextElementSibling;
    select(i);requestAnimationFrame(()=>main?.scrollIntoView({block:'start'}));
  }}>{icons[i]}{label}{warnings.includes(i)&&<AlertCircle size={15} aria-label={t('Cần kiểm tra','확인 필요')}/>}</button>)}</nav>
}

export function BilingualFields({path,label,long,field}:{
 path:string;label:string;long:boolean;field:(path:string,label:string,type:string)=>ReactNode;
}){
 const type=long?'textarea':'text';
 return <fieldset><legend>{label}</legend><div className="daily-pair">
   {field(path+'.ko','한국어',type)}{field(path+'.vi','Tiếng Việt',type)}
 </div></fieldset>
}
