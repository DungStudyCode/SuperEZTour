import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {Link,useSearchParams,useNavigate} from 'react-router-dom';
import {LayoutGrid,Tag,Route,BookOpen,ListChecks,PanelRightClose,PanelRightOpen,CheckCircle2,Layers,ImageIcon,ArrowLeft,AlertCircle,Ellipsis,Eye,Globe,Save} from 'lucide-react';
import {useLocale} from '../../app/locale';
import {AdminError} from '../../api/client';
import {focusPublicationField,publicationLabel,ProductIdentity,WebsiteBadges,type RecordState,type Action} from './WebsiteControls';
import {EditorLifecycleActions} from './Lifecycle';
import {Modal} from '../../ui/components';
import {useSession} from '../../app/session';
import './productEditorLayout.css';
import {ProductReuse,type ReuseProps} from './ProductReuse';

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
 reuse?:ReuseProps; searchName?:string;
 record:RecordState; title:string; home:string; dirty:boolean; disabled:boolean;
 back?:()=>void; listState?:unknown; preview?:string|(()=>void); save:()=>void;
 archive?:()=>void; duplicate?:string; saveDisabled?:boolean; publishDisabled?:boolean; inquiry?:boolean; displayOnly?:boolean;
 onAction?:(a:Action)=>void; extra?:ReactNode; notice?:ReactNode;
 issues?:string[]; openIssue?:(key:string)=>void;
 draftValues?:unknown; restoreDraft?:(raw:string)=>void; saving?:boolean; saveError?:unknown;
};
function View({target,saved=false}:{target:Props['preview'];saved?:boolean}){
 const {t}=useLocale();
 const label=<><Eye size={15}/>{saved?t('Xem bản đã lưu','저장본 보기'):t('Xem trước','미리보기')}</>;
 return typeof target==='function'?<button type="button" onClick={target}>{label}</button>:
 target?<a href={target} target="_blank" rel="noopener noreferrer">{label}</a>:null;
}
export function useCopyOmissions(){
 const [params]=useSearchParams();
 return params.get('omit')??'';
}
function CopySelection({path,close}:{path:string;close:()=>void}){
 const {t}=useLocale(),navigate=useNavigate();
 const [omit,setOmit]=useState<string[]>([]);
 const golf=path.includes('/golf/');
 const options=[
   ['story',t('Mô tả và tổng quan','요약 및 소개')],
   ['policy',t('Quyền lợi và chính sách','혜택 및 정책')],
   golf?['packages',t('Gói dịch vụ và giá','패키지 및 요금')]:['days',t('Lịch trình','일정')]
 ];
 return <Modal title={t('Nhân bản sản phẩm','상품 복제')} close={close}
   description={t('Giữ thông tin cơ bản và ảnh. Chọn nội dung mang sang bản nháp mới.','기본 정보와 사진 외에 새 초안에 포함할 내용을 선택하세요.')}>
   <div className="pe-library stack">
    {options.map(([key,label])=><label key={key}><input type="checkbox" checked={!omit.includes(key)}
       onChange={e=>setOmit(e.target.checked?omit.filter(k=>k!==key):[...omit,key])}/>{label}</label>)}
    <button type="button" className="primary" onClick={()=>{close();navigate(path+'&omit='+omit.join(',')+'&attempt='+crypto.randomUUID())}}>
      {t('Tạo bản sao','사본 만들기')}</button>
   </div>
 </Modal>
}
function ProductActionMenu({props,href}:{props:Props;href:string}){
 const {t}=useLocale(),ref=useRef<HTMLDetailsElement>(null);
 const {record,dirty,disabled,onAction,extra,preview,inquiry,displayOnly}=props;
 const [message,setMessage]=useState('');
 const [copying,copy]=useState(false);
 const active=['open','inquiry'].includes(record.salesStatus||'');
 const locked=disabled||dirty;
 if(!record.id)return null;
 return <><details ref={ref} className="pe-menu" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false}}
   onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus()}}}>
  <summary aria-label={t('Thao tác sản phẩm','상품 작업')} onClick={()=>setMessage('')}><Ellipsis size={19}/></summary>
  <div onClick={e=>{if((e.target as Element).closest('button:not([data-copy]),a')&&ref.current)ref.current.open=false}}>
   {href&&<button type="button" data-copy onClick={async()=>{
    try{await navigator.clipboard.writeText(new URL(href,location.origin).href);setMessage(t('Đã sao chép','복사 완료'))}
    catch{setMessage(t('Không thể sao chép','복사 실패'))}
   }}>{message||t('Sao chép liên kết','링크 복사')}</button>}
   {href&&preview&&<View target={preview} saved/>}
   {props.duplicate&&!locked&&<button type="button" onClick={()=>copy(true)}>{t('Nhân bản sản phẩm','상품 복제')}</button>}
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
 {copying&&props.duplicate&&<CopySelection path={props.duplicate} close={()=>copy(false)}/>}</>
}
export function useUnsavedProductWarning(dirty:boolean){
  useEffect(()=>{
    if(!dirty)return;
    const unload=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',unload);
    return ()=>window.removeEventListener('beforeunload',unload);
  },[dirty]);
}

// A new product has no server revision. Keep the unfinished input in this tab
// until creation is acknowledged, without issuing a second POST on reload.
export function useNewProductBackup(home:string){
 const {state}=useSession();
 const copy=useCopySource();
 const [params]=useSearchParams();
 const attempt=params.get('attempt');
 const key=state.kind==='ready'?copy?attempt?JSON.stringify(['product-copy-v1',state.identity.id,home,copy,attempt]):'':
   JSON.stringify(['new-product-v1',state.identity.id,home]):'';
 function clear(){
   if(key)try{sessionStorage.removeItem(key)}catch{/* Storage may be unavailable. */}
 }
 return {key,clear};
}
export function useDraftStatus(props:Props){
 const {record,dirty,disabled,saveDisabled,saving,saveError,save}=props;
 const {t,locale}=useLocale();
 const {state}=useSession();
 const fresh=useNewProductBackup(props.home);
 const key=!props.draftValues?'':!record.id?fresh.key:state.kind==='ready'&&Number.isInteger(record.revision)
   ? JSON.stringify(['product-recovery-v1',state.identity.id,record.id,record.revision]):'';
 const snapshot=dirty&&key?JSON.stringify(props.draftValues):null;
 const attemptedCopy=useRef('');
 const [backup,setBackup]=useState<{key:string;raw:string}>();
 const [storageError,setStorageError]=useState(false);
 const [conflict,setConflict]=useState<{key:string;raw:string}>();
 const [viewConflict,setViewConflict]=useState(false);
 useLayoutEffect(()=>{
   if(!key)return;
   try{
     setConflict(undefined);
     setViewConflict(false);
     if(record.id&&state.kind==='ready'){
       const prefix=JSON.stringify(['product-recovery-v1',state.identity.id,record.id]).slice(0,-1)+',';
       const older=Object.keys(sessionStorage).filter(k=>k.startsWith(prefix)&&k!==key)
         .sort((a,b)=>Number(b.slice(prefix.length,-1))-Number(a.slice(prefix.length,-1)))[0];
       const stale=older&&sessionStorage.getItem(older);
       if(stale)setConflict({key:older,raw:JSON.stringify(JSON.parse(stale),null,2)});
     }
     const raw=sessionStorage.getItem(key);
     setBackup(raw?{key,raw}:undefined);
   }catch{setStorageError(true)}
 },[key,record.id,state]);
 useEffect(()=>{
   if(!snapshot||!key)return;
   try{
     if(key.startsWith('["product-copy-v1"')&&attemptedCopy.current!==key){
       attemptedCopy.current=key;
       const prior=sessionStorage.getItem(key);
       if(prior&&prior!==snapshot&&props.restoreDraft){
         props.restoreDraft(prior);
         return;
       }
     }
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
 const caret=useRef<{el:HTMLInputElement|HTMLTextAreaElement,start:number|null,end:number|null}|null>(null);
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
   const target=caret.current;
   if(!saving)caret.current=null;
   if(confirmed&&target&&document.activeElement===document.body&&target.el.isConnected&&!target.el.matches(':disabled')){
     const {el,start,end}=target;
     el.focus({preventScroll:true});
     if(start!==null&&end!==null)el.setSelectionRange(start,end);
   }
   if(confirmed&&record.id&&record.id===before.id&&(record.revision??0)>(before.revision??0)&&!dirty){
     if(oldKey)try{
       sessionStorage.removeItem(oldKey);
       setConflict(value=>value?.key===oldKey?undefined:value);
     }catch{setStorageError(true)}
     setLast({id:record.id,time:new Date()});
   }
 },[record,dirty,key,saving,saveError]);
 useEffect(()=>{
   if(!snapshot){attempted.current=null;return}
   if(!record.id||record.publication!=='draft'||disabled||saveDisabled||saving||saveError||snapshot===attempted.current)return;
   const timer=window.setTimeout(()=>{
     attempted.current=snapshot;
     const el=document.activeElement;
     caret.current=(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement)&&el.closest('.pe-layout')
       ?{el,start:el.selectionStart,end:el.selectionEnd}:null;
     latest.current();
   },1500);
   return ()=>window.clearTimeout(timer);
 },[key,record.id,record.publication,snapshot,disabled,saveDisabled,saving,saveError]);
 const status=saving?t('Đang lưu…','저장 중…'):dirty&&saveError?t('Lỗi lưu','저장 실패'):
   dirty&&!record.id&&key&&!storageError?t('Đã lưu tạm trong tab','탭에 임시 저장됨'):
   dirty?t('Chưa lưu','저장 전'):last&&last.id===record.id?t('Đã lưu','저장됨'):props.notice;
 if(backup&&backup.key===key&&!dirty&&props.restoreDraft)return <>
   <button type="button" disabled={disabled} onClick={()=>{
     try{props.restoreDraft?.(backup.raw);setBackup(undefined)}catch{setStorageError(true)}
   }}>{t('Khôi phục thay đổi','변경 복구')}</button>
   <button type="button" disabled={disabled} onClick={()=>{
     try{sessionStorage.removeItem(key);setBackup(undefined)}catch{setStorageError(true)}
   }}>{t('Bỏ bản tạm','임시본 삭제')}</button>
 </>;
 return <>{status}{conflict&&<>
   <button type="button" onClick={()=>setViewConflict(!viewConflict)}>{t('Xem bản xung đột','충돌한 변경 보기')}</button>
   {viewConflict&&<Modal title={t('Bản xung đột','충돌한 변경')} close={()=>setViewConflict(false)}
     description={t('Phiên bản đã thay đổi. Sao chép nội dung cần giữ trước khi bỏ bản tạm.','버전이 변경되었습니다. 임시본을 삭제하기 전에 필요한 내용을 복사하세요.')}>
     <textarea rows={14} style={{width:'100%'}} readOnly aria-label={t('Thay đổi chưa lưu','저장하지 않은 변경')} value={conflict.raw}/>
     <button type="button" onClick={()=>{
       if(!confirm(t('Bỏ bản tạm cũ?','이전 임시본을 삭제할까요?')))return;
       try{sessionStorage.removeItem(conflict.key);setConflict(undefined)}catch{setStorageError(true)}
     }}>{t('Bỏ bản tạm cũ','이전 임시본 삭제')}</button>
   </Modal>}
 </>}{storageError&&dirty&&t(' · Không thể sao lưu trong tab',' · 탭 백업 불가')}{last&&last.id===record.id&&<> · {last.time.toLocaleTimeString(locale)}</>}</>;
}
export function ProductEditorHeader(props:Props){
 const status=useDraftStatus(props);
 const pendingIssue=useRef<string>();
 const [showIssues,setShowIssues]=useState(false);
 const issues=[...new Set([...(props.issues??[]),...(props.saveError instanceof AdminError?
   props.saveError.fields.map(field=>field.path):[])])];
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
   <ProductReuse category={home.split('/').at(-1)!} id={record.id} name={dirty||!record.id?props.searchName??'':''} disabled={disabled||archived} reuse={props.reuse}/>
   {!!issues.length&&<>
    <button type="button" disabled={disabled} onClick={()=>setShowIssues(true)}>
     <AlertCircle size={15}/>{t('Cần bổ sung','확인 필요')} ({issues.length})
    </button>
    {showIssues&&<Modal title={t('Cần bổ sung','확인 필요')} close={()=>setShowIssues(false)}
      restoreFocus={()=>{
        const key=pendingIssue.current;
        pendingIssue.current=undefined;
        if(!key)return false;
        props.openIssue?.(key);
        focusPublicationField(key);
        return true;
      }}
      description={t('Chọn một mục để sửa.','수정할 항목을 선택하세요.')}>
      <div className="stack">{issues.map(key=><button key={key} type="button" onClick={()=>{
        pendingIssue.current=key;
        setShowIssues(false);
      }}>{t(...publicationLabel(key))}</button>)}</div>
    </Modal>}
   </>}
   {href?<a href={href} target="_blank" rel="noopener noreferrer"><Eye size={15}/>{t('Xem sản phẩm','상품 보기')}</a>:<View target={preview}/>}
   <button type="button" disabled={archived||disabled||props.saveDisabled} onClick={save}><Save size={15}/>{!record.id||record.publication==='draft'?t('Lưu nháp','초안 저장'):t('Lưu thay đổi','변경 저장')}</button>
   {!published&&!archived&&onAction&&<button type="button" className="pe-primary" disabled={disabled||props.publishDisabled} onClick={()=>onAction('publish')}><Globe size={15}/>
    {displayOnly?t('Công khai','공개'):inquiry?t('Công khai & nhận tư vấn','공개 및 상담 접수'):t('Công khai & mở bán','공개 및 판매 시작')}</button>}
   <ProductActionMenu props={props} href={href}/>
  </div>
 </header>
}
function SectionIcon({label}:{label:string}){
 const Icon=/giá|요금|가격/i.test(label)?Tag:/ảnh|미디어|이미지/i.test(label)?ImageIcon:
 /lịch trình|일정/i.test(label)?Route:/website|웹사이트/i.test(label)?Globe:
 /tổng quan|개요/i.test(label)?LayoutGrid:/chính sách|정책/i.test(label)?BookOpen:
 /bao gồm|포함/i.test(label)?ListChecks:Layers;
 return <Icon size={15}/>
}
import {productPreviewUrl} from './drafts';
type PreviewData={
 category:string;record?:RecordState|null;
 days?:{id?:string;images?:string[];title:{ko:string;vi:string};summary?:{ko:string;vi:string};activities:{id?:string;images?:string[];period?:string;time?:string|null;end?:string|null;title:{ko:string;vi:string};description?:{ko:string;vi:string}}[]}[];
 name:{vi?:string;ko?:string};summary?:{vi?:string;ko?:string};overview?:{vi?:string;ko?:string};cover?:string|null;
 price?:(currency:'KRW'|'VND',lang:'ko'|'vi')=>ReactNode; detail?:ReactNode|((lang:'ko'|'vi')=>ReactNode);
};
function EditorPreview({data}:{data:PreviewData}){
 const {locale,t}=useLocale();
 const [lang,language]=useState<'ko'|'vi'>(locale);
 const [currency,money]=useState<'KRW'|'VND'>('KRW');
 const [closed,collapse]=useState(false);
 const record=data.record;
 const [live,showLive]=useState(false);
 const frame=useRef<HTMLIFrameElement>(null);
 const message=live&&!closed?JSON.stringify({type:'editor-copy',id:record?.id,name:data.name,summary:data.summary,overview:data.overview,days:data.days}):'';
 useEffect(()=>{
   if(!live||closed||!record?.id)return;
   const send=()=>frame.current?.contentWindow?.postMessage(JSON.parse(message),location.origin);
   function ready(event:MessageEvent){
     if(event.origin===location.origin&&event.source===frame.current?.contentWindow&&event.data?.type==='editor-ready'&&event.data.id===record?.id)send();
   }
   window.addEventListener('message',ready);
   send();
   return ()=>window.removeEventListener('message',ready);
 },[message,record?.id,live,closed,lang,currency]);
 const url=record?.id?record.publication==='published'&&record.slug?
   '/marketplace/products/'+encodeURIComponent(record.slug)+'?lang='+lang+'&currency='+currency:
   productPreviewUrl(data.category,record.id,lang)+'&currency='+currency:'';
 const Icon=closed?PanelRightOpen:PanelRightClose;
 return <aside className="pe-customer" data-closed={closed} aria-label={t('Xem trước','미리보기')}>
  <div className="pe-tools">{!closed&&<><strong>{t('Xem trước','미리보기')}</strong>
   <div>{(['ko','vi'] as const).map(l=><button type="button" aria-pressed={lang===l} key={l} onClick={()=>language(l)}>{l.toUpperCase()}</button>)}</div></>}
   <button type="button" aria-expanded={!closed} aria-label={closed?t('Mở xem trước','미리보기 열기'):t('Thu gọn','접기')} onClick={()=>collapse(!closed)}><Icon size={17}/></button>
  </div>
  {!closed&&<>{data.cover?<img src={data.cover} alt=""/>:<div className="pe-empty"><ImageIcon size={28}/>{t('Chưa có ảnh bìa','대표 이미지 없음')}</div>}
   <section lang={lang}><strong>{data.name[lang]||t('Thiếu tên','이름 없음')+' · '+lang.toUpperCase()}</strong>
    {data.price&&<div className="pe-cost">{data.price(currency,lang)}<button type="button" onClick={()=>money(currency==='KRW'?'VND':'KRW')}>{currency} ⇄</button></div>}
    <p>{data.summary?.[lang]||t('Thiếu mô tả','설명 없음')+' · '+lang.toUpperCase()}</p>
    {typeof data.detail==='function'?data.detail(lang):data.detail}
    {data.days?.map((day,index)=><details key={index} open={index===0}>
      <summary>{lang==='vi'?'Ngày '+(index+1):(index+1)+'일차'} · {day.title[lang]}</summary>
      {day.activities.map((activity,i)=><p key={i}><time>{activity.time}</time> {activity.title[lang]}</p>)}
    </details>)}
    {record?.id&&<>
     <button type="button" className="pe-live-toggle" aria-expanded={live} onClick={()=>showLive(!live)}>
       {t('Xem nội dung đang nhập','작성 중인 내용 보기')}
     </button>
     {live&&<iframe ref={frame} className="pe-live" title={t('Trang chi tiết khách hàng','고객 상세 페이지')}
       src={productPreviewUrl(data.category,record.id,lang)+'&view=live&currency='+currency}/>}
    </>}
    {url&&<a className="pe-full" href={url+'&view=editor'} target="_blank" rel="noopener noreferrer"><Eye size={15}/>{t('Xem toàn bộ bản đã lưu','저장본 전체 보기')}</a>}
   </section></>}
 </aside>
}
export function ProductEditorNavigation({labels,active,select,warnings=[],icons=[],customer}:{
 customer:PreviewData;
 labels:string[];active:number;select:(index:number)=>void;warnings?:number[];icons?:ReactNode[];
}){
 const {t}=useLocale();
 const count=labels.filter((_,i)=>!warnings.includes(i)).length;
 return <><EditorPreview data={customer}/><nav className="pe-nav" aria-label={t('Nhóm chỉnh sửa','편집 항목')}><div className="pe-progress"><b>{count===labels.length?t('Không có cảnh báo','경고 없음'):t('Mục đã đủ thông tin','입력 완료 항목')}</b><b>{count}/{labels.length}</b><progress value={count} max={labels.length}/></div>{labels.map((label,i)=>
  <button key={i} type="button" aria-pressed={active===i} onClick={e=>{
    const main=e.currentTarget.parentElement?.nextElementSibling;
    select(i);requestAnimationFrame(()=>{
      const header=main?.parentElement?.parentElement?.querySelector('.pe-header');
      if(main&&header)window.scrollBy({top:main.getBoundingClientRect().top-header.getBoundingClientRect().bottom-12});
    });
  }}>{icons[i]??<SectionIcon label={label}/>}{label}{warnings.includes(i)?<AlertCircle size={15} aria-label={t('Cần kiểm tra','확인 필요')}/>:<CheckCircle2 className="pe-ok" size={14}/>}</button>)}</nav></>
}

export function BilingualFields({path,label,long,field}:{
 path:string;label:string;long:boolean;field:(path:string,label:string,type:string)=>ReactNode;
}){
 const type=long?'textarea':'text';
 return <fieldset><legend>{label}</legend><div className="daily-pair">
   {field(path+'.ko','한국어',type)}{field(path+'.vi','Tiếng Việt',type)}
 </div></fieldset>
}
