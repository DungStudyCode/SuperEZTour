import {ProductIdentity} from './WebsiteControls';
import {DeleteProduct} from './Lifecycle';
import { marketPrice } from '@superez/contracts/marketplace';
import {readInventory,type InventoryPage} from './drafts';
import {TRAVEL_STYLES} from '@superez/contracts';
import {adminMediaUrl} from './MediaLibrary';
import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {Download,Ellipsis,Pencil,Plus,SlidersHorizontal} from 'lucide-react';
import {Link,useLocation} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,Heading,Modal,StateView} from '../../ui/components';
import {useInventory} from './drafts';
import {PrivateTourStart} from './PrivateTourStart';
import {DuplicateTourDialog} from './DuplicateTourDialog';
import type {InventoryItem} from './drafts';
import css from './products.module.css';

const places=[
  ['ha-noi','Hà Nội','하노이'],['da-nang','Đà Nẵng','다낭'],['sa-pa','Sa Pa','사파'],['ha-long','Hạ Long','하롱'],
  ['ninh-binh','Ninh Bình','닌빈'],['hue','Huế','후에'],['nha-trang','Nha Trang','나트랑'],['da-lat','Đà Lạt','달랏'],
  ['ho-chi-minh','Hồ Chí Minh','호찌민'],['phu-quoc','Phú Quốc','푸꾸옥'],
];
const tourPath='/products/private-tours';
const options:{[key:string]:string[][]}={
  publication:[['draft','Nháp','초안'],['published','Công khai','공개'],['unpublished','Đã gỡ','비공개'],['archived','Lưu trữ','보관']],
  sales:[['open','Mở bán','판매 중'],['inquiry','Nhận tư vấn','상담 가능'],['closed','Đóng bán','판매 종료']],
  format:[['day','Tour trong ngày','당일 투어'],['multi-day','Tour nhiều ngày','다일 투어'],['flexible','Theo yêu cầu','맞춤 일정'],['half-day','Nửa ngày','반일']],
  review:[['needed','Cần hoàn thiện','검토 필요'],['verified','Đã xác minh','검증 완료']],
  sort:[['recent','Mới cập nhật','최근 수정순'],['oldest','Cũ nhất','오래된 순'],['title','Tên VI A–Z','베트남어 이름순']],
  style:TRAVEL_STYLES.map(({id,vi,ko})=>[id,vi,ko]),
};
const xml=(value:string)=>value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]??c));
function downloadWorkbook(rows:string[][]){
  const body=rows.map(row=>'<Row>'+row.map(cell=>'<Cell><Data ss:Type="String">'+xml(cell)+'</Data></Cell>').join('')+'</Row>').join('');
  const file=new Blob(['<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>',
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
    '<Worksheet ss:Name="Private tours"><Table>',body,'</Table></Worksheet></Workbook>'],{type:'application/xml;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;link.download='super-ez-private-tours.xml';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function PrivateTourList(){
  const {t,locale}=useLocale(),{api}=useSession(),cache=useQueryClient();
  const restore=useLocation().state?.tourList;
  const [query,setQuery]=useState<Record<string,string>>(()=>restore?.query??{}),[search,setSearch]=useState<string>(()=>restore?.search??'');
  const [page,setPage]=useState<number>(()=>restore?.page??1),[limit,setLimit]=useState<number>(()=>restore?.limit??20),
    [advanced,setAdvanced]=useState<boolean>(()=>restore?.advanced??false);
  const editorState={tourList:{query,search,page,limit,advanced}};
  const [selected,setSelected]=useState<Map<string,InventoryItem>>(()=>new Map());
  const [creating,setCreating]=useState(false);
  const [duplicateSource,setDuplicateSource]=useState<InventoryItem|null>(null);
  const [publicationChange,setPublicationChange]=useState<{rows:InventoryItem[];action:'publish'|'unpublish'}|null>(null);
  const [salesChange,setSalesChange]=useState<InventoryItem|null>(null);
  const [menu,setMenu]=useState<string|null>(null),[preview,setPreview]=useState<InventoryItem|null>(null);
  const [archive,setArchive]=useState<InventoryItem[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>();
  const filters={...query,category:'private-tours',page:String(page),limit:String(limit)};
  const result=useInventory(filters),data=result.data,rows=data?.items??[];
  const label=(entries:string[][],value:string)=>{const row=entries.find(item=>item[0]===value);return row?t(row[1],row[2]):value;};
  const name=(row:InventoryItem)=>t(row.nameVi||row.nameKo||row.slug,row.nameKo||row.nameVi||row.slug);
  const unset=t('Chưa thiết lập','미설정');
  const money=(row:InventoryItem)=>new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN',{
    style:'currency',currency:row.priceCurrency??'KRW',
  }).format(row.priceAmount!);
  const price=(row:InventoryItem)=>!marketPrice(row)?t('Liên hệ báo giá','요금 문의'):
    row.priceAmount?(row.priceMode==='starting'?t('Từ ','최저 '):'')+money(row)+(row.priceUnit==='person'?t(' / khách',' / 인'):row.priceUnit==='group'?t(' / nhóm',' / 팀'):''):unset;
  const duration=(row:InventoryItem)=>{
    if(row.serviceFormat==='flexible')return t('Theo yêu cầu','맞춤 일정');
    const minutes=row.durationMinutes;
    if(!minutes)return row.serviceFormat==='day'?t('Trong ngày','당일'):unset;
    if(minutes>=1440&&minutes%1440===0){
      const days=minutes/1440;
      if(days>=2&&row.durationNights!=null)return t(`${days} ngày ${row.durationNights} đêm`,`${row.durationNights}박 ${days}일`);
      return days===1?t('1 ngày','1일'):t(`${days} ngày`,`${days}일`);
    }
    return [Math.floor(minutes/60)?t(`${Math.floor(minutes/60)} giờ`,`${Math.floor(minutes/60)}시간`):'',minutes%60?t(`${minutes%60} phút`,`${minutes%60}분`):''].filter(Boolean).join(' ');
  };
  const updated=(row:InventoryItem)=>new Intl.DateTimeFormat(locale==='ko'?'ko-KR':'vi-VN',{dateStyle:'short',timeZone:'Asia/Seoul'}).format(new Date(row.updatedAt));
  const change=(key:string,value:string)=>{setQuery(previous=>({...previous,[key]:value,...(key==='publication'?{closedPublished:'',nonPublic:''}:{})}));setPage(1);};
  const choose=(publication='',closedPublished='')=>{setQuery(previous=>({...previous,publication,closedPublished,nonPublic:''}));setPage(1);};
  const toggle=(items:InventoryItem[],checked:boolean)=>setSelected(previous=>{
    const next=new Map(previous);for(const row of items)if(checked)next.set(row.id,row);else next.delete(row.id);
    return next;
  });
  const selector=(key:string,title:string,entries:string[][],all=true)=><label>{title}
    <select value={query[key]??(key==='sort'?'recent':'')} onChange={event=>change(key,event.target.value)}>
      {all&&<option value="">{t('Tất cả','전체')}</option>}
      {entries.map(([value,vi,ko])=><option key={value} value={value}>{t(vi,ko)}</option>)}
    </select></label>;
  const columns=[t('Sản phẩm','상품'),t('Điểm đến','여행지'),t('Thời lượng','소요 시간'),t('Giá bán tham chiếu','참고 판매가'),
    t('Công khai','공개 상태'),t('Kinh doanh','판매 상태'),t('Cập nhật','수정일')];
  async function exportRows(onlySelected:boolean){
    setBusy(true);setError(undefined);
    try{
      const items=onlySelected?[...selected.values()]:[];
      if(!onlySelected){
        for(let current=1;current<=9999;current++){
          const params=new URLSearchParams(Object.entries({...filters,page:String(current),limit:'100'}).filter(([,value])=>value));
          const response=await readInventory(api,params);
          items.push(...response.items);
          if(items.length>=response.total||!response.items.length)break;
        }
      }
      downloadWorkbook([columns,...items.map(row=>[name(row),label(places,row.destination),duration(row),price(row),
        label(options.publication,row.publication),label(options.sales,row.salesStatus),updated(row)])]);
    }catch(cause){setError(cause);}finally{setBusy(false);}
  }
  async function archiveDraft(){
    if(!archive.length)return;
    setBusy(true);setError(undefined);
    try{
      await api.write('/catalog/tours/archive','catalog_bulk_archive',{items:archive.map(row=>({id:row.id,revision:row.revision}))});
      toggle(archive,false);setArchive([]);
      await cache.invalidateQueries({queryKey:['catalog-inventory']});
      await cache.invalidateQueries({queryKey:['catalog-draft']});
    }catch(cause){setError(cause);}finally{setBusy(false);}
  }
  function confirmPublication(rows:InventoryItem[],action:'publish'|'unpublish'){
    setMenu(null);
    setError(undefined);
    setPublicationChange({rows,action});
  }
  async function setTourPublication(){
    if(!publicationChange||busy)return;
    const {rows:rowsToUpdate,action}=publicationChange;
    setBusy(true);setError(undefined);
    const updatedRows:InventoryItem[]=[];
    try{
      for(const row of rowsToUpdate){
        const endpoint=action==='publish'?'/catalog/products/'+row.id+'/publish':'/catalog/products/'+row.id+'/unpublish';
        await api.write(endpoint,'catalog_draft',{revision:row.revision});
        updatedRows.push(row);
      }
    }catch(cause){setError(cause);}finally{
      toggle(updatedRows,false);
      setPublicationChange(null);
      await cache.invalidateQueries({queryKey:['catalog-inventory']});
      await cache.invalidateQueries({queryKey:['catalog-draft']});
      setBusy(false);
    }
  }
  async function updateSales(){
    if(!salesChange||busy)return;
    const {id,revision,salesStatus}=salesChange;
    setBusy(true);setError(undefined);
    try{
      await api.write('/catalog/tours/'+id+'/sales','catalog_draft',{revision,active:salesStatus==='closed'});
      toggle([salesChange],false);
    }catch(cause){setError(cause);}finally{
      setSalesChange(null);
      await cache.invalidateQueries({queryKey:['catalog-inventory']});
      await cache.invalidateQueries({queryKey:['catalog-draft']});
      setBusy(false);
    }
  }
  const salesAction=(row:InventoryItem)=>row.salesStatus==='closed'?t('Mở lại kinh doanh','판매 재개'):t('Tạm ngừng kinh doanh','판매 중지');
  const total=data?.total??0,pages=Math.max(1,Math.ceil(total/limit));
  return <>
    <Heading title={t('Quản lý tour riêng','프라이빗 투어 관리')} subtitle={t('Quản lý các chương trình tour thiết kế theo yêu cầu, tour trong ngày và nhiều ngày.','맞춤형 투어, 당일 투어 및 다일 투어를 관리합니다.')}
      action={<div className="actions"><button disabled={busy||result.isPending||result.isError} onClick={()=>void exportRows(false)}><Download size={16}/> {t('Xuất Excel','엑셀 내보내기')}</button>
        <button type="button" className="primary" onClick={()=>setCreating(true)}><Plus size={16}/> {t('Thêm tour mới','새 투어 추가')}</button></div>}/>
    {creating&&<PrivateTourStart listContext={editorState} close={()=>setCreating(false)}/>}
    {duplicateSource&&<DuplicateTourDialog source={duplicateSource} listContext={editorState} close={()=>setDuplicateSource(null)}/>}
    {data?.metrics&&<div className={css.tourMetrics}>{[
      [t('Tổng tour riêng','전체 투어'),data.metrics.all,()=>{setQuery({});setSearch('');setPage(1);}],
      [t('Đang kinh doanh','판매 중'),data.metrics.open,()=>{setQuery({sales:'open'});setSearch('');setPage(1);}],
      [t('Chưa công khai','비공개'),data.counts.draft+data.counts.unpublished,()=>{setQuery({nonPublic:'true'});setSearch('');setPage(1);}],
      [t('Tạm ngừng kinh doanh','판매 중지'),data.metrics.closedPublished,()=>{setQuery({closedPublished:'true'});setSearch('');setPage(1);}],
    ].map(([title,count,action])=><button key={String(title)} onClick={action as ()=>void}><span>{String(title)}</span><strong>{String(count)}</strong></button>)}</div>}
    <section className={css.tourPanel}>
      <div className={css.tabs} aria-label={t('Trạng thái','상태')}>
        <button onClick={()=>choose()} aria-pressed={!query.publication&&!query.closedPublished&&!query.nonPublic}>{t('Tất cả','전체')} {data?.metrics?data.metrics.all:''}</button>
        {['draft','published','paused','archived'].map(status=><button key={status}
          aria-pressed={status==='paused'?Boolean(query.closedPublished):query.publication===status&&!query.closedPublished}
          onClick={()=>status==='paused'?choose('','true'):choose(status)}>
          {status==='paused'?t('Tạm ngừng','판매 중지'):label(options.publication,status)} {status==='paused'?data?.metrics?.closedPublished:data?.counts[status as keyof InventoryPage['counts']]}
        </button>)}
      </div>
      <div className={css.tourToolbar}>
        <form onSubmit={event=>{event.preventDefault();change('q',search.trim());}}>
          <label>{t('Tên, mã tour hoặc UUID','투어명, 코드 또는 UUID')}<input type="search" value={search} maxLength={120} onChange={event=>setSearch(event.target.value)}/></label>
          <button>{t('Tìm','검색')}</button>
        </form>
        {selector('destination',t('Điểm đến','여행지'),places)}
        {selector('publication',columns[4],options.publication)}
        {selector('sales',columns[5],options.sales)}
        <button aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={15}/> {t('Bộ lọc khác','추가 필터')}</button>
        {selector('sort',t('Sắp xếp','정렬'),options.sort,false)}
      </div>
      {advanced&&<div className={css.tourToolbar}>
        {selector('format',t('Loại tour','투어 유형'),options.format)}
        {selector('style',t('Phong cách','여행 스타일'),options.style)}
        {selector('review',t('Hoàn thiện','검토 상태'),options.review)}
        {([['minMinutes',t('Phút từ','최소 소요 시간')],['maxMinutes',t('Phút đến','최대 소요 시간')],
          ['minPrice',t('KRW từ','최소 KRW')],['maxPrice',t('KRW đến','최대 KRW')]]).map(([key,title])=>
          <label key={key}>{title}<input type="text" inputMode="numeric" value={query[key]??''} maxLength={key.endsWith('Price')?9:5}
            onChange={event=>change(key,event.target.value.replace(/\D/g,''))}/></label>)}
      </div>}
      {(Object.values(query).some(Boolean)||search)&&<div className={css.toolbar}><button onClick={()=>{setSearch('');setQuery({});setPage(1);}}>{t('Xóa bộ lọc','필터 초기화')}</button></div>}
      {selected.size>0&&<div className={css.bulk}><strong>{t('Đã chọn','선택됨')} {selected.size}</strong>
        <button disabled={busy} onClick={()=>void exportRows(true)}>{t('Xuất danh sách đã chọn','선택 항목 내보내기')}</button>
        {[...selected.values()].some(row=>row.publication==='draft'||row.publication==='unpublished')&&
          <button disabled={busy} onClick={()=>confirmPublication([...selected.values()].filter(row=>row.publication==='draft'||row.publication==='unpublished'),'publish')}>{t('Công khai đã chọn','선택 항목 공개')}</button>}
        {[...selected.values()].some(row=>row.publication==='published')&&
          <button disabled={busy} onClick={()=>confirmPublication([...selected.values()].filter(row=>row.publication==='published'),'unpublish')}>{t('Ngừng hiển thị đã chọn','선택 항목 비공개')}</button>}
        {[...selected.values()].every(row=>row.editable&&row.publication==='draft')&&selected.size<=100&&
          <button disabled={busy} onClick={()=>{setError(undefined);setArchive([...selected.values()]);}}>{t('Lưu trữ đã chọn','선택 항목 보관')}</button>}
        <button onClick={()=>setSelected(new Map())}>{t('Bỏ chọn','선택 해제')}</button></div>}
      {Boolean(error)&&archive.length===0&&<div className="pad"><ErrorMessage error={error}/></div>}
      {result.isPending?<StateView kind="loading" message={t('Đang tải tour…','투어를 불러오는 중…')}/>:
        result.isError?<div className="pad"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>{t('Thử lại','다시 시도')}</button></div>:
        !rows.length?<StateView kind="empty" message={t('Không có tour phù hợp.','조건에 맞는 투어가 없습니다.')}/>:
        <div className="scroll-table"><table className={css.table}>
          <thead><tr><th><input type="checkbox" aria-label={t('Chọn trang này','이 페이지 선택')} checked={rows.every(row=>selected.has(row.id))}
            onChange={event=>toggle(rows,event.target.checked)}/></th>{columns.map(column=><th key={column}>{column}</th>)}<th>{t('Thao tác','작업')}</th></tr></thead>
          <tbody>{rows.map(row=>{
            const edit=tourPath+'/'+row.id;
            const title=<>{row.coverUrl&&<img src={adminMediaUrl(row.coverUrl)} alt="" loading="lazy"/>}<span>{name(row)}
              {row.needsReview&&<small>{t('Cần hoàn thiện','검토 필요')}</small>}</span></>;
            return <tr key={row.id}><td><input type="checkbox" aria-label={t('Chọn ','선택 ')+name(row)}
              checked={selected.has(row.id)} onChange={event=>toggle([row],event.target.checked)}/></td>
              <td>{row.editable?<Link className={css.tourProduct} to={edit} state={editorState}>{title}</Link>:<span className={css.tourProduct}>{title}</span>}<ProductIdentity record={row}/></td>
              <td>{label(places,row.destination)}{row.additionalDestinations?.length?` (+${row.additionalDestinations.length})`:''}</td><td>{duration(row)}</td><td>{price(row)}</td>
              <td><span className={css.status} data-value={row.publication}>{label(options.publication,row.publication)}</span></td>
              <td><span className={css.status} data-value={row.salesStatus}>{label(options.sales,row.salesStatus)}</span></td>
              <td>{updated(row)}</td><td><div className={css.rowTools}>
                {row.editable&&<Link to={edit} state={editorState} aria-label={t('Chỉnh sửa ','수정 ')+name(row)}><Pencil size={15}/></Link>}
                <button type="button" aria-label={t('Thao tác ','작업 ')+name(row)} aria-expanded={menu===row.id}
                  onClick={()=>setMenu(menu===row.id?null:row.id)}><Ellipsis size={17}/></button>
                {menu===row.id&&<div className={css.rowMenu} onKeyDown={event=>{if(event.key==='Escape')setMenu(null);}}>
                  {row.editable&&<Link to={edit} state={editorState}>{t('Chỉnh sửa','수정')}</Link>}
                  {(row.publication==='draft'||row.publication==='unpublished')&&
                    <button disabled={busy} onClick={()=>confirmPublication([row],'publish')}>{t('Công khai','공개')}</button>}
                  {row.publication==='published'&&
                    <button disabled={busy} onClick={()=>confirmPublication([row],'unpublish')}>{t('Gỡ công khai','비공개 전환')}</button>}
                  {row.publication==='published'&&<a href={'/marketplace/products/'+encodeURIComponent(row.slug)} target="_blank" rel="noopener noreferrer"
                    onClick={()=>setMenu(null)}>{t('Xem trên website','웹사이트에서 보기')}</a>}
                  {row.publication==='published'&&<button disabled={busy} onClick={()=>{setSalesChange(row);setError(undefined);setMenu(null);}}>
                    {salesAction(row)}
                  </button>}
                  <button onClick={()=>{setPreview(row);setMenu(null);}}>{t('Xem thông tin','정보 보기')}</button>
                  <button disabled={busy} onClick={()=>{setDuplicateSource(row);setMenu(null);}}>{t('Nhân bản tour','투어 복제')}</button>
                  <DeleteProduct id={row.id}/>{row.editable&&row.publication==='draft'&&<button onClick={()=>{setArchive([row]);setMenu(null);setError(undefined);}}>{t('Lưu trữ','보관')}</button>}
                </div>}
              </div></td></tr>;
          })}</tbody>
        </table></div>}
      <div className={css.tourToolbar}>
        <span>{total?Math.min((page-1)*limit+1,total):0}–{Math.min(page*limit,total)} / {total}</span>
        <label>{t('Mỗi trang','페이지당')} <select value={limit} onChange={event=>{setLimit(Number(event.target.value));setPage(1);}}>
          {[10,20,50,100].map(size=><option key={size}>{size}</option>)}</select></label>
        <button disabled={page<=1} onClick={()=>setPage(page-1)}>{t('Trang trước','이전')}</button>
        <span>{page} / {pages}</span><button disabled={page>=pages} onClick={()=>setPage(page+1)}>{t('Trang sau','다음')}</button>
      </div>
    </section>
    {preview&&<Modal title={name(preview)} description={t('Thông tin lưu trong Catalog','저장된 상품 정보')} close={()=>setPreview(null)}>
      {preview.coverUrl&&<img src={adminMediaUrl(preview.coverUrl)} width="240" alt=""/>}
      <p>{t(preview.summaryVi??'',preview.summaryKo??'')}</p><p>{t(preview.overviewVi??'',preview.overviewKo??'')}</p>
    </Modal>}
    {salesChange&&<Modal title={salesAction(salesChange)} description={name(salesChange)}
      close={()=>{if(!busy)setSalesChange(null);}}>
      <div className={css.dialogActions}>
        <button disabled={busy} onClick={()=>setSalesChange(null)}>{t('Hủy','취소')}</button>
        <button className="primary" disabled={busy} onClick={()=>void updateSales()}>{busy?t('Đang lưu…','저장 중…'):t('Xác nhận','확인')}</button>
      </div>
    </Modal>}
    {publicationChange&&<Modal
      title={publicationChange.action==='publish'?t('Công khai tour','투어 공개'):t('Gỡ công khai tour','투어 비공개 전환')}
      description={publicationChange.rows.length===1?name(publicationChange.rows[0]):
        t(`${publicationChange.rows.length} tour đã chọn`,`선택한 투어 ${publicationChange.rows.length}개`)}
      close={()=>{if(!busy)setPublicationChange(null);}}>
      <div className={css.dialogActions}>
        <button disabled={busy} onClick={()=>setPublicationChange(null)}>{t('Hủy','취소')}</button>
        <button className="primary" disabled={busy} onClick={()=>void setTourPublication()}>{busy?t('Đang lưu…','저장 중…'):t('Xác nhận','확인')}</button>
      </div>
    </Modal>}
    {archive.length>0&&<Modal title={t('Lưu trữ tour','투어 보관')}
      description={archive.length===1?name(archive[0]):t(`Lưu trữ ${archive.length} tour đã chọn?`,`선택한 투어 ${archive.length}개를 보관할까요?`)}
      close={()=>{if(!busy)setArchive([]);}}>
      <ErrorMessage error={error}/><button disabled={busy} onClick={()=>void archiveDraft()}>{t('Xác nhận lưu trữ','보관 확인')}</button>
    </Modal>}
  </>;
}
