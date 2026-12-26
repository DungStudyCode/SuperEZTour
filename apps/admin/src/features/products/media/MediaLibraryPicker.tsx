import {useContext,useRef,useState,useEffect} from 'react';
import {Check,ChevronLeft,ChevronRight,CloudUpload,Eye,Film,Image as Picture,Search,X,GripVertical,RotateCcw} from 'lucide-react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {MediaScope,mediaParams,readMedia,legacyIndex,coverIndex,localPage,destinations,categories} from './mediaQuery';
import {useLocale} from '../../../app/locale';
import {useSession} from '../../../app/session';
import {ErrorMessage,Modal} from '../../../ui/components';

import type {MediaAsset,MediaImageItem} from './types';
import {adminMediaUrl,formatBytes,IMAGE_ACCEPT,VIDEO_ACCEPT,uploadErrorMessage,uploadMediaFile} from './uploadService';
import './library.css';

interface MediaLibraryPickerProps {
  title: string;
  description: string;
  mode: 'single' | 'multi';
  kind?: 'image' | 'video';
  /** Optional current product gallery items shown as quick-pick tab (e.g., for Cover picker) */
  galleryItems?: MediaImageItem[];
  onChooseAssets: (assets: MediaAsset[]) => void;
  onChooseGalleryItem?: (item: MediaImageItem) => void;
  onUploadingChange?: (uploading:boolean) => void;
  close: () => void;
}


const base='/catalog/media';
const src=(id:string)=>'/api/v1/admin/catalog/media/'+id;
const isVideo=(a:MediaAsset)=>a.mime?.startsWith('video/');
type Details=MediaAsset&{usage:{id:string;label:string;area:string}[]};
type Task={id:string;file:File;progress:number;error?:string;result?:string};

export function MediaLibraryPicker(props:MediaLibraryPickerProps){
 const {t}=useLocale();
 const [busy,setBusy]=useState(false);
 return <Modal title={props.title} description={props.description} closeLabel={t('Đóng','닫기')} close={()=>{if(!busy)props.close()}}>
   <MediaBrowser {...props} kind={props.kind??'image'} onUploadingChange={active=>{setBusy(active);props.onUploadingChange?.(active)}}/>
 </Modal>;
}

export function LibraryButton({choose,mode='multi',kind='image',label,disabled}:{choose:(items:MediaAsset[])=>void;mode?:'single'|'multi';kind?:'image'|'video';label?:string;disabled?:boolean}){
 const {t}=useLocale();
 const [open,show]=useState(false);
 return <><button type="button" disabled={disabled} className="ml-launch" onClick={()=>show(true)}>
   {kind==='image'?<Picture size={17}/>:<Film size={17}/>}{label??t('Chọn từ Thư viện Media','미디어 라이브러리에서 선택')}</button>
   {open&&<MediaLibraryPicker title={t('Thư viện Media','미디어 라이브러리')} description={t('Chọn tệp đã có hoặc kéo tệp mới vào cửa sổ.','기존 파일을 선택하거나 새 파일을 끌어오세요.')}
     mode={mode} kind={kind} close={()=>show(false)} onChooseAssets={choose}/>}</>;
}

function Thumb({asset}:{asset:MediaAsset}){
 const ref=useRef<HTMLVideoElement>(null);
 useEffect(()=>{
   const video=ref.current;if(!video)return;
   const observer=new IntersectionObserver(entries=>{
     if(entries[0].isIntersecting){video.src=src(asset.id)+'#t=0.1';observer.disconnect()}
   });
   observer.observe(video);return ()=>observer.disconnect();
 },[asset.id]);
 return isVideo(asset)?<video ref={ref} preload="metadata" muted playsInline/>:
   <img draggable={false} loading="lazy" decoding="async" src={src(asset.id)+(asset.revision==null?'':'/thumbnail')} alt={asset.altVi||asset.filename}
    onError={e=>{if(e.currentTarget.src.endsWith('/thumbnail'))e.currentTarget.src=src(asset.id)}}/>;
}

function Inspector({asset,close,changed}:{asset:MediaAsset;close:()=>void;changed:(patch:Details)=>void}){
 const {api}=useSession(),{t,locale}=useLocale();
 const path=base+'/'+asset.id+'/details';
 const info=useQuery({queryKey:['media-detail',asset.id],enabled:asset.revision!=null,queryFn:({signal})=>api.get<Details>(path,'media_details',signal),refetchOnWindowFocus:false});
 const [busy,setBusy]=useState(false),[error,fail]=useState<unknown>(),[saved,mark]=useState(false);
 const [expanded,expand]=useState(false);
 const data=info.data;
 async function submit(action:string,form?:FormData){
   if(!data||busy)return;
   if(action==='remove'&&!confirm(t('Chuyển tệp này vào thùng rác Media? Có thể khôi phục sau.','파일을 휴지통으로 이동할까요? 복원할 수 있습니다.')))return;
   setBusy(true);fail(null);mark(false);
   try{
     const {data:next}=await api.write<Details>(path,'media_details',{action,revision:data.revision,...(form?Object.fromEntries(form):{})});
     changed(next);mark(true);if(action!=='save')close();else await info.refetch();
   }catch(e){fail(e)}finally{setBusy(false)}
 }
 const preview=isVideo(asset)?<video src={src(asset.id)} controls playsInline/>:<img src={src(asset.id)} alt={asset.filename}/>;
 return <aside className="ml-detail">
   <header><strong>{asset.filename}</strong><button type="button" aria-label={t('Đóng chi tiết','상세 닫기')} onClick={close}><X size={16}/></button></header>
   <div className="ml-preview">{preview}</div>
   <button type="button" onClick={()=>expand(true)}><Eye size={16}/>{t('Xem kích thước lớn','크게 보기')}</button>
   {expanded&&<Modal title={asset.filename} description={asset.mime??''} close={()=>expand(false)}><div className="ml-full">{preview}</div></Modal>}
   <p>{asset.width} × {asset.height} · {formatBytes(asset.bytes)} · {asset.mime}</p>
   <code title={asset.id}>{asset.id}</code>
   {asset.revision==null&&<p>{t('Phiên bản thư viện hiện tại chỉ hỗ trợ xem trước tệp này.','현재 라이브러리에서는 이 파일을 미리 볼 수 있습니다.')}</p>}
   <ErrorMessage error={info.error||error}/>
   {data&&<>
   <h4>{t('Đang sử dụng','사용 중')} ({data.usage.length})</h4>
   {data.usage.map(u=><p key={u.id+u.area}>{u.label} · {u.area}</p>)}
   <form key={data.revision} onChange={()=>mark(false)} onSubmit={e=>{e.preventDefault();e.stopPropagation();void submit('save',new FormData(e.currentTarget))}}>
     {([['altVi','Mô tả VI','설명 VI',600],['altKo','Mô tả KO','설명 KO',600],['tags','Thẻ, từ khóa, địa điểm','태그, 키워드, 위치',500],
        ['source','Nguồn','출처',1000],['author','Tác giả','작가',200],['license','Giấy phép','라이선스',400]] as const).map(([key,vi,ko,max])=>
       <label key={key}>{t(vi,ko)}<input name={key} defaultValue={data[key]??''} maxLength={max}/></label>)}
     <label>{t('Điểm đến','여행지')}<select name="destination" defaultValue={data.destination??''}><option value="">—</option>{destinations.map(([id,n])=><option key={id} value={id}>{n[locale]}</option>)}</select></label>
     <label>{t('Phân loại','유형')}<select name="category" defaultValue={data.category??''}><option value="">—</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name[locale]}</option>)}</select></label>
     <button disabled={busy} className="ml-primary">{saved?t('Đã lưu','저장됨'):t('Lưu thông tin','정보 저장')}</button>
   </form>
   <button type="button" disabled={busy||(!data.removedAt&&!!data.usage.length)} onClick={()=>submit(data.removedAt?'restore':'remove')}>
     {data.removedAt?t('Khôi phục','복원'):data.usage.length?t('Đang sử dụng · Không thể xóa','사용 중 · 삭제 불가'):t('Chuyển vào thùng rác Media','미디어 휴지통으로 이동')}</button>
   </>}
 </aside>;
}

type BrowserProps=Partial<MediaLibraryPickerProps>&{onSupport?:(supported:boolean)=>void};
export function MediaBrowser({onSupport,mode,kind,galleryItems,onChooseGalleryItem,onChooseAssets,onUploadingChange,close}:BrowserProps){
 const {api,state}=useSession(),{t,locale}=useLocale(),cache=useQueryClient();
 const [gallery,toggle]=useState(Boolean(galleryItems?.length&&onChooseGalleryItem));
 const [selected,select]=useState<MediaAsset[]>([]),[focus,inspect]=useState<MediaAsset>();
 const [search,searchFor]=useState(''),[q,commit]=useState(''),[page,go]=useState(1);
 const [filters,filter]=useState<Record<string,string>>({});
 const [jobs,setJobs]=useState<Task[]>([]),[busy,setBusy]=useState(false),[over,drag]=useState(false);
 const file=useRef<HTMLInputElement>(null);
 useEffect(()=>{const timer=setTimeout(()=>{commit(search.trim());go(1)},250);return()=>clearTimeout(timer)},[search]);
 function update(key:string,v:string){filter(prev=>({...prev,[key]:v}));go(1);inspect(undefined)}
 const scope=useContext(MediaScope);
 const identity=state.kind==='ready'?state.identity.id:null;
 const [priority,setPriority]=useState(true);
 const prefer=priority?scope.destination:undefined;
 const params=mediaParams(filters,q,page,kind,prefer);
 const type=params.get('kind');
 const initial=mediaParams({},'',1,type??undefined);
 const invalidDate=Boolean((filters.from&&!params.has('from'))||(filters.to&&!params.has('to'))||
   (filters.from&&filters.to&&filters.from>filters.to));
 const first=useQuery({queryKey:['media-library',identity,'first',type],enabled:!gallery,
   queryFn:({signal})=>readMedia(api,initial,signal),staleTime:60000});
 const advanced=first.data?.filtersVersion===1;
 useEffect(()=>{if(first.data)onSupport?.(advanced)},[first.data,advanced,onSupport]);
 const ready=!gallery&&!invalidDate&&!!first.data;
 const local=ready&&!advanced&&['destination','category','prefer','from','to','q'].some(k=>params.has(k));
 const needRefs=local&&['destination','category','prefer','q'].some(k=>params.has(k));
 const index=useQuery({queryKey:['media-library',identity,'index',type,first.data?.items[0]?.id,first.data?.totals.count],enabled:local,
   queryFn:({signal})=>legacyIndex(api,first.data!,type,signal),staleTime:300000,gcTime:300000});
 const covers=useQuery({queryKey:['media-library',identity,'covers'],enabled:needRefs,
   queryFn:({signal})=>coverIndex(api,signal),staleTime:60000});
 const direct=useQuery({queryKey:['media-library',identity,'page',params.toString()],
   enabled:ready&&!local&&initial.toString()!==params.toString(),
   queryFn:({signal})=>readMedia(api,params,signal)});
 const query=!ready||initial.toString()===params.toString()?first:local?{
   data:localPage(index.data??first.data!.items,params,scope,covers.data),
   isPending:index.isPending||(needRefs&&covers.isPending),isFetching:index.isFetching||(needRefs&&covers.isFetching),
   error:index.error||(needRefs?covers.error:null)
 }:direct;
 function choose(asset:MediaAsset){
   if(!mode||filters.trash){inspect(asset);return}
   select(prev=>prev.some(p=>p.id===asset.id)?prev.filter(p=>p.id!==asset.id):mode==='single'?[asset]:[...prev,asset]);
 }
 const refresh=()=>cache.invalidateQueries({queryKey:['media-library']});
 async function upload(files:File[],retry?:string){
   if(!files.length||busy)return;
   const batch=files.map(f=>({id:retry??crypto.randomUUID(),file:f,progress:0}));
   setJobs(prev=>[...prev.filter(j=>j.id!==retry&&(!j.result||j.error)),...batch]);
   setBusy(true);onUploadingChange?.(true);toggle(false);filter({});searchFor('');go(1);
   try{
    for(const job of batch){
      const patch=(change:Partial<Task>)=>setJobs(prev=>prev.map(j=>j.id===job.id?{...j,...change}:j));
      try{
        const type=kind??(job.file.type.startsWith('video/')||/\.(mp4|webm)$/i.test(job.file.name)?'video':'image');
        const asset=await uploadMediaFile(api,job.file,type,undefined,n=>patch({progress:n}));
        patch({progress:100,result:asset.duplicate?t('Đã dùng lại','재사용'):t('Đã tải','업로드 완료')});
        if(mode)select(prev=>mode==='single'?[asset]:prev.some(x=>x.id===asset.id)?prev:[...prev,asset]);
      }catch(e){patch({error:t(...uploadErrorMessage((e as {code?:string}).code??(e as Error).message))})}
    }
    await refresh();
   }finally{setBusy(false);onUploadingChange?.(false)}
 }
 const count=query.data?.totals.count??0;
 useEffect(()=>{
   if(!gallery&&!invalidDate&&query.data&&!query.isFetching&&!query.isPending&&!query.data.hasMore&&!query.data.items.length&&page>1)
     go(Math.max(1,Math.min(page-1,Math.ceil(count/30))));
 },[gallery,invalidDate,query.data,query.isPending,query.isFetching,page,count]);
 return <div className={'ml-browser'+(over?' ml-over':'')} onKeyDown={e=>{if(e.key==='Enter'&&e.target instanceof HTMLInputElement){e.preventDefault();e.stopPropagation()}}}
   onDragOver={e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();drag(true)}}}
   onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))drag(false)}} onDrop={e=>{
     if(e.dataTransfer.files.length){e.preventDefault();e.stopPropagation();drag(false);void upload(Array.from(e.dataTransfer.files))}
   }}>
  <div className="ml-tools">
    {galleryItems?.length&&onChooseGalleryItem?<button type="button" onClick={()=>{toggle(!gallery);inspect(undefined)}}>{gallery?t('Thư viện Media','미디어 라이브러리'):t('Bộ sưu tập','갤러리')}</button>:null}
    {!gallery&&<label className="ml-search"><Search size={17}/><input type="search" maxLength={100} value={search} placeholder={t('Tên, thẻ, địa điểm, sản phẩm…','파일명, 태그, 위치, 상품…')} onChange={e=>searchFor(e.target.value)}/></label>}
    {!mode&&advanced&&<button type="button" aria-pressed={!!filters.trash} onClick={()=>update('trash',filters.trash?'':'1')}>{filters.trash?t('Tất cả Media','전체 미디어'):t('Thùng rác','휴지통')}</button>}
    <button type="button" disabled={busy} className="ml-primary" onClick={()=>file.current?.click()}><CloudUpload size={18}/>{t('Tải tệp lên','파일 업로드')}</button>
    <input hidden ref={file} type="file" multiple={mode!=='single'} accept={kind==='image'?IMAGE_ACCEPT:kind==='video'?VIDEO_ACCEPT:IMAGE_ACCEPT+','+VIDEO_ACCEPT}
     onChange={e=>{void upload(Array.from(e.target.files??[]));e.target.value=''}}/>
  </div>
  {!gallery&&<div className="ml-filters">
    {scope.destination&&<button type="button" aria-pressed={priority&&!filters.destination}
       onClick={()=>{setPriority(!priority||!!filters.destination);update('destination','')}}>
       {priority&&!filters.destination?t('Xem tất cả','전체 보기'):t('Ưu tiên điểm đến','여행지 우선')}</button>}
    <select aria-label={t('Điểm đến','여행지')} value={filters.destination??''} onChange={e=>update('destination',e.target.value)}><option value="">{t('Mọi điểm đến','모든 여행지')}</option>{destinations.map(([id,n])=><option key={id} value={id}>{n[locale]}</option>)}</select>
    <select aria-label={t('Loại sản phẩm','상품 유형')} value={filters.category??''} onChange={e=>update('category',e.target.value)}><option value="">{t('Mọi loại sản phẩm','모든 상품')}</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name[locale]}</option>)}</select>
    {!kind&&<select aria-label="Media" value={filters.kind??''} onChange={e=>update('kind',e.target.value)}><option value="">{t('Ảnh và video','이미지 및 영상')}</option><option value="image">{t('Hình ảnh','이미지')}</option><option value="video">Video</option></select>}
    {['from','to'].map((k,i)=><label key={k}>{i?t('Đến','종료'):t('Từ','시작')}<input type="date" value={filters[k]??''} onChange={e=>update(k,e.target.value)}/></label>)}
    <button type="button" aria-label={t('Đặt lại','초기화')} onClick={()=>{filter({});setPriority(false);searchFor('');commit('');go(1);inspect(undefined)}}><RotateCcw size={16}/></button>
  </div>}
  {invalidDate&&<small role="alert">{t('Ngày bắt đầu phải hợp lệ và không sau ngày kết thúc.','시작일과 종료일을 확인하세요.')}</small>}
  {!!jobs.length&&<div className="ml-jobs" aria-live="polite">{jobs.map(j=><div key={j.id}><span>{j.file.name}</span>
    {j.error?<><strong>{j.error}</strong><button type="button" disabled={busy} onClick={()=>upload([j.file],j.id)}>{t('Thử lại','재시도')}</button></>:j.result??<progress value={j.progress} max={100}/>}
    {(j.result||j.error)&&<button type="button" aria-label={t('Đóng','닫기')} onClick={()=>setJobs(prev=>prev.filter(x=>x.id!==j.id))}><X size={13}/></button>}</div>)}</div>}
  <div className="ml-content">
   {(!invalidDate||gallery)&&<>
    <div className="ml-scroll" key={params.toString()+gallery}>
      {!gallery&&<small>{query.isFetching?t('Đang tải…','로딩…'):count+t(' tệp','개 파일')} · {t('Kéo thả tệp vào đây để tải lên','파일을 여기에 끌어 업로드하세요')}</small>}
      <ErrorMessage error={query.error}/>
      {!gallery&&!query.isPending&&!count&&!query.error&&<p>{t('Không tìm thấy tệp phù hợp.','일치하는 파일이 없습니다.')}</p>}
      <div className="ml-grid">
        {gallery?galleryItems?.map((item,i)=><button type="button" className="ml-tile" key={item.id} onClick={()=>{onChooseGalleryItem?.(item);close?.()}}>
          <img src={adminMediaUrl(item.url)} loading="lazy" alt={item.altVi}/><span>{item.filename||item.altVi||i+1}</span></button>):
        !invalidDate&&query.data?.items.map(asset=>{
          const index=selected.findIndex(s=>s.id===asset.id);
          return <article key={asset.id} className="ml-asset">
            <button type="button" className="ml-tile" aria-label={asset.filename} aria-pressed={index>=0||focus?.id===asset.id} onClick={()=>choose(asset)}
              onDoubleClick={()=>{if(mode==='single'&&!busy&&!filters.trash&&onChooseAssets){onChooseAssets([asset]);close?.()}}}>
              <Thumb asset={asset}/><span>{asset.filename}</span>
              <small>{isVideo(asset)?'Video':asset.width+' × '+asset.height} · {formatBytes(asset.bytes)}</small>
              {index>=0&&<b>{index+1}</b>}
            </button>
            <button type="button" className="ml-eye" aria-label={t('Xem ','보기 ')+asset.filename} onClick={()=>inspect(asset)}><Eye size={17}/></button>
          </article>
        })}
      </div>
    </div>
    {focus&&<Inspector key={focus.id} asset={focus} close={()=>inspect(undefined)} changed={patch=>{
       select(items=>patch.removedAt?items.filter(i=>i.id!==focus.id):items.map(i=>i.id===focus.id?{...i,...patch}:i));void refresh()
    }}/>}
   </>}
  </div>
  <footer>
    {!gallery&&!invalidDate&&<div className="ml-pages">
     <button type="button" aria-label={t('Trang trước','이전')} disabled={invalidDate||page<=1} onClick={()=>go(page-1)}><ChevronLeft size={16}/></button>
     {page} / {Math.max(1,Math.ceil(count/30))}
     <button type="button" aria-label={t('Trang sau','다음')} disabled={query.isPending||invalidDate||page>=9999||!query.data?.hasMore} onClick={()=>go(page+1)}><ChevronRight size={16}/></button>
    </div>}
    {mode&&<><div className="ml-tray">{selected.map((s,i)=><button type="button" key={s.id} draggable title={s.filename}
     onDragStart={e=>e.dataTransfer.setData('application/x-media',s.id)} onDragOver={e=>e.preventDefault()}
     onDrop={e=>{const id=e.dataTransfer.getData('application/x-media');if(!id)return;e.preventDefault();select(prev=>{const next=[...prev],from=next.findIndex(x=>x.id===id);if(from>=0)next.splice(i,0,...next.splice(from,1));return next})}}
     onClick={()=>choose(s)}><GripVertical size={12}/>{i+1}<Thumb asset={s}/><X size={12}/></button>)}</div>
     <button type="button" className="ml-primary" disabled={busy||!selected.length} onClick={()=>{onChooseAssets?.(selected);close?.()}}>
       <Check size={16}/>{t('Xác nhận','선택 완료')} ({selected.length})</button></>}
  </footer>
 </div>;
}
