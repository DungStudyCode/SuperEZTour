import {useRef,useState} from 'react';
import {Upload} from 'lucide-react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {Heading,Modal} from '../../ui/components';
import css from './products.module.css';

type Asset={id:string;filename:string;width:number;height:number;bytes:number};
type Library={items:Asset[];hasMore:boolean;totals:{count:number;bytes:string}};
export function adminMediaUrl(url?:string|null){
  return url?.replace(/^\/api\/v1\/catalog\/media\//,'/api/v1/admin/catalog/media/');
}
export function MediaLibraryPage(){
  const {t}=useLocale();
  return <><Heading title={t('Thư viện Media','미디어 라이브러리')}/><LibraryContent/></>;
}
export function MediaPicker({close,choose}:{close:()=>void;choose:(ids:string[])=>void}){
  const {t}=useLocale();
  return <Modal title={t('Thư viện Media','미디어 라이브러리')} description={t('Chọn ảnh để thêm vào sản phẩm.','상품에 추가할 이미지를 선택하세요.')} close={close}>
    <LibraryContent choose={ids=>{choose(ids);close();}}/>
  </Modal>;
}
function LibraryContent({choose}:{choose?:(ids:string[])=>void}){
  const {t}=useLocale(),{api,state}=useSession(),cache=useQueryClient();
  const [search,setSearch]=useState(''),[page,setPage]=useState(1),[selected,setSelected]=useState<string[]>([]);
  const [queue,setQueue]=useState<{file:File;status:'pending'|'uploading'|'done'|'failed'|'canceled';message?:string}[]>([]);
  const [busy,setBusy]=useState(false);
  const active=useRef<AbortController|null>(null);
  const identity=state.kind==='ready'?state.identity.id:null;
  const query=useQuery({queryKey:['media-library',identity,search,page],queryFn:({signal})=>
    api.get<Library>('/catalog/media?'+new URLSearchParams({q:search,page:String(page)}),'media_library',signal)});
  async function run(files:File[]){
    if(!files.length||busy)return;
    const controller=new AbortController();
    active.current=controller;
    setBusy(true);
    const entries=files.slice(0,16).map(file=>({file,status:'pending'} as (typeof queue)[number]));
    setQueue([...entries]);
    try {
      for(const row of entries){
        if(controller.signal.aborted){row.status='canceled';setQueue([...entries]);continue;}
        row.status='uploading';setQueue([...entries]);
        try{
          if(row.file.size>5*1024*1024)throw new Error('LIMIT');
          const array=new Uint8Array(await row.file.arrayBuffer());
          let binary='';
          for(let offset=0;offset<array.length;offset+=16384)
            binary+=String.fromCharCode(...array.subarray(offset,offset+16384));
          const result=await api.write<{id:string}>('/catalog/media','media_uploaded',{filename:row.file.name,data:btoa(binary)},{signal:controller.signal});
          setSelected(previous=>previous.includes(result.data.id)?previous:[...previous,result.data.id]);row.status='done';
        }catch(error){row.status=controller.signal.aborted?'canceled':'failed';row.message=error instanceof Error&&error.message==='LIMIT'?'limit':'upload';}
        setQueue([...entries]);
      }
      await cache.invalidateQueries({queryKey:['media-library']});
    }finally{active.current=null;setBusy(false);}
  }
  const items=query.data?.items??[];
  return <div className="stack">
    <div className={css.libraryDrop} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();void run(Array.from(event.dataTransfer.files));}}>
      <Upload size={23}/><span>{t('Kéo thả ảnh PNG, JPG, WebP hoặc chọn tệp','PNG, JPG, WebP 이미지를 끌어 놓거나 파일을 선택하세요')}</span>
      <label>{t('Chọn từ máy tính','컴퓨터에서 선택')}<input type="file" accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp" multiple disabled={busy}
        onChange={event=>{void run(Array.from(event.target.files??[]));event.target.value='';}}/></label>
      <small>{t('Tối đa 5 MiB mỗi ảnh, 16 ảnh mỗi lượt.','이미지당 최대 5 MiB, 한 번에 최대 16개.')}</small>
    </div>
    {queue.length>0&&<section aria-live="polite"><span>{queue.filter(row=>row.status==='done').length} / {queue.length}</span>
      <ul>{queue.map((row,index)=><li key={index}>{row.file.name} · {row.status==='done'?t('Đã tải lên','업로드 완료'):
        row.status==='failed'?(row.message==='limit'?t('Tệp vượt quá 2 MiB','2 MiB를 초과했습니다'):t('Tải ảnh thất bại','업로드 실패')):
        row.status==='uploading'?t('Đang tải','업로드 중'):row.status==='canceled'?t('Đã hủy','취소됨'):t('Đang chờ','대기 중')}</li>)}</ul>
      {busy&&<button type="button" onClick={()=>active.current?.abort()}>{t('Hủy tải lên','업로드 취소')}</button>}
      {queue.some(row=>row.status==='failed')&&<button type="button" disabled={busy} onClick={()=>void run(queue.filter(row=>row.status==='failed').map(row=>row.file))}>{t('Thử lại ảnh lỗi','실패한 파일 다시 시도')}</button>}
    </section>}
    <label>{t('Tìm theo tên tệp','파일 이름 검색')}<input type="search" maxLength={100} value={search}
      onChange={event=>{setSearch(event.target.value);setPage(1);}}/></label>
    {query.data&&<p>{query.data.totals.count} {t('tệp','개 파일')} · {Number(query.data.totals.bytes).toLocaleString()} B</p>}
    {query.isError?<p role="alert">{t('Không đọc được thư viện.','라이브러리를 불러올 수 없습니다.')}</p>:
      query.isPending?<p>{t('Đang tải thư viện…','라이브러리를 불러오는 중…')}</p>:
        !items.length?<p>{t('Không có ảnh phù hợp.','조건에 맞는 이미지가 없습니다.')}</p>:null}
    <div className={css.mediaGrid}>{items.map(item=>{
      const url='/api/v1/admin/catalog/media/'+item.id;
      return <div className={css.mediaTile} key={item.id}><a href={url} className={css.mediaThumb} target="_blank" rel="noreferrer">
        <img src={url} alt={item.filename} loading="lazy"/></a>
        <div className={css.mediaTileBar}>
          {choose&&<input type="checkbox" className={css.libraryCheck} checked={selected.includes(item.id)} aria-label={item.filename}
            onChange={event=>setSelected(event.target.checked?[...selected,item.id]:selected.filter(id=>id!==item.id))}/>}
          <span>{item.filename}</span><small>{item.width} × {item.height} · {item.bytes.toLocaleString()} B</small>
        </div></div>;
    })}</div>
    <div className="actions">
      <button type="button" disabled={page===1} onClick={()=>setPage(page-1)}>{t('Trang trước','이전')}</button>
      <button type="button" disabled={!query.data?.hasMore} onClick={()=>setPage(page+1)}>{t('Trang sau','다음')}</button>
      {choose&&<button type="button" className="primary" disabled={!selected.length||selected.length>30||busy}
        onClick={()=>choose(selected)}>{t('Thêm ảnh đã chọn','선택한 이미지 추가')} ({selected.length})</button>}
    </div>
  </div>;
}
