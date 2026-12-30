import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {tierKeys} from '@superez/contracts/marketplace';
import {TierPicker} from './TierPicker';
import {useCallback,useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import {Link,Navigate,useParams} from 'react-router-dom';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {ArrowDown,ArrowUp,Check,ChevronLeft,ChevronRight,Columns3,Download,Ellipsis,ExternalLink,Eye,Home,MapPin,Pencil,Plus,Search,SlidersHorizontal,Store,Trash2,X} from 'lucide-react';
import {marketCategories,productRegistry} from '@superez/contracts/marketplace';
import {TRAVEL_STYLES} from '@superez/contracts';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,Modal} from '../../ui/components';
import {adminMediaUrl} from './MediaLibrary';

import {DuplicateTourDialog} from './DuplicateTourDialog';
import {ProductIdentity} from './WebsiteControls';
import {Lifecycle,DeleteProduct} from './Lifecycle';
import {productPreviewUrl,type InventoryItem,type InventoryPage} from './drafts';
import {places,downloadWorkbook} from './gridTools';
import './productGrid.css';

type Dict=Record<string,string>;
type GridRow=InventoryItem&{propertyType?:string|null;starRating?:number|null;roomTypeCount?:number|null;grid:Record<string,any> & {kind:string;completion:number;checks:Record<string,boolean>;placements:string[]}};
type Page=Omit<InventoryPage,'items'|'metrics'>&{items:GridRow[];metrics:Record<string,number>};
type Settings={widths:Record<string,number>;order:string[]};
type Report={id:string;status:string;field?:string};
const extensions:Record<string,string[]>={
 'private-tours':['duration','guests'],golf:['holes','packages'],'daily-tours':['duration','groups','zones','child'],
 honeymoon:['duration','stays'],'attraction-tickets':['format'],accommodation:['stars','property','rooms','amenities'],
 'private-transport':['format'],cruises:['duration','format'],'spa-wellness':['duration','format'],'local-guides':['format']
};
const consultation=marketCategories.filter(c=>!c.priced).map(c=>c.id);
const editors=marketCategories.filter(c=>c.capabilities.create==='REQUIRED').map(c=>c.id);
const sortable=['code','name','destination','duration','KRW','VND','completion','publication','sales','updated','images','videos','stars','rooms'];
const widths:Record<string,number>={select:42,cover:64,code:154,name:254,KRW:148,VND:155,completion:146,updated:162,actions:114,channels:124,child:168};
const icons={marketplace:Store,homepage:Home,destination:MapPin};
const channels=Object.keys(icons);
function load<T>(storage:Storage,key:string,fallback:T):T{
 try{return JSON.parse(storage.getItem(key)||'null')??fallback}catch{return fallback}
}
function remember(storage:Storage,key:string,value:unknown){
 try{storage.setItem(key,JSON.stringify(value))}catch{/* storage can be disabled */}
}
function editPath(r:GridRow){return '/products/'+r.grid.kind+'/'+r.id}
function pdp(r:GridRow){return '/marketplace/products/'+encodeURIComponent(r.slug)}
function editorState(r:GridRow,key:string){
 const section=({ko:'intro',vi:'intro',duration:'classification',review:'classification',included:'services',excluded:'services',faq:'policy',groups:'finance',packages:'finance',stays:'finance'} as Dict)[key]||key;
 const kind=r.grid.kind;
 return {editorSection:section,module:section==='media'?'media':section==='rooms'?'rooms':'info',
 tab:kind==='honeymoon'?({general:8,classification:0,media:1,intro:9,program:3,finance:11,services:4,policy:10,website:7} as Record<string,number>)[section]??0:
 section==='media'?1:section==='program'?2:section==='finance'?3:['services','policy'].includes(section)?5:0};
}
function preview(r:GridRow,lang:string){
 const k=r.grid.kind;
 return productPreviewUrl(k,r.id,lang);
}
export function ProductList(){
 const {category=''}=useParams(),{state}=useSession();
 if(category&&!productRegistry[category])return <Navigate to="/products" replace/>;
 return <Lifecycle list>{state.kind==='ready'&&state.identity.role==='ADMIN'&&<ProductGrid key={state.identity.id+category} account={state.identity.id} category={category}/>}</Lifecycle>
}
function ProductGrid({account,category}:{account:string;category:string}){
 const {locale,t}=useLocale(),{api}=useSession(),cache=useQueryClient();
 const key='sez.erp.1.'+account+'.'+(category||'all'),view=key+'.view';
 const [params,setParams]=useState<Dict>(()=>{
   const saved=load<Dict>(sessionStorage,view,{});
   if(saved.category&&!productRegistry[saved.category])delete saved.category;
   return saved;
 });
 const [search,setSearch]=useState(params.q||'');
 const [selected,select]=useState<string[]>([]),[busy,setBusy]=useState(false);
 const [dialog,show]=useState(''),[row,pick]=useState<GridRow>(),[action,ask]=useState('');
 const [targets,setTargets]=useState<GridRow[]>([]),[report,setReport]=useState<Report[]>([]),[error,fail]=useState<unknown>();
 const [bulkTier,setBulkTier]=useState<string|null>(null);
 const [slots,setSlots]=useState<string[]>([]);
 const pane=useRef<HTMLDivElement>(null),drag=useRef(''),restore=useRef(true);
 const categories=Object.fromEntries(marketCategories.map(c=>[c.id,c.name[locale]]));
 const destinations=Object.fromEntries(places.map(([k,v,h])=>[k,t(v,h)]));
 const publication={published:t('Công khai','공개'),draft:t('Bản nháp','초안'),unpublished:t('Ẩn','비공개'),archived:t('Lưu trữ','보관')};
 const sales={open:t('Đang mở bán','판매 중'),closed:t('Đóng bán','판매 종료'),inquiry:t('Nhận tư vấn','상담 접수')};
 const labels:Dict={tiers:t('Tất cả phân hạng','전체 등급'),tier:t('Đặt phân hạng','등급 지정'),grade:t('Phân hạng','상품 등급'),...publication,...sales,paused:t('Tạm ngừng','일시 중지'),all:t('Tổng sản phẩm','전체 상품'),missing:t('Chưa hoàn thiện','미완성'),
  select:t('Chọn','선택'),cover:t('Ảnh','사진'),code:t('Mã sản phẩm','상품 코드'),name:t('Tên sản phẩm','상품명'),category:t('Loại sản phẩm','상품 유형'),
  destination:t('Điểm đến','여행지'),duration:t('Thời lượng','기간'),guests:t('Quy mô đoàn','인원'),KRW:t('Giá KRW','판매가 KRW'),VND:t('Giá VND','판매가 VND'),
  completion:t('Hoàn thiện','완성도'),publication:t('Công khai','공개 상태'),sales:t('Kinh doanh','영업 상태'),channels:t('Hiển thị','노출 위치'),updated:t('Cập nhật','수정일'),actions:t('Thao tác','작업'),
  images:t('Số ảnh','사진 수'),videos:t('Số video','동영상 수'),format:t('Dịch vụ','서비스'),mode:t('Cách tính giá','가격 방식'),holes:t('Số hố','홀 수'),
  packages:t('Gói dịch vụ','패키지'),groups:t('Nhóm khách','인원 그룹'),zones:t('Khu vực đón','픽업 구역'),child:t('Giá trẻ em','아동 요금'),stays:t('Hạng lưu trú','숙소 등급'),
  stars:t('Hạng sao','성급'),property:t('Loại lưu trú','숙소 유형'),rooms:t('Hạng phòng','객실 유형'),amenities:t('Tiện nghi','편의시설'),
  ko:t('Nội dung KO','한국어 콘텐츠'),vi:t('Nội dung VI','베트남어 콘텐츠'),media:t('Hình ảnh & video','사진 및 영상'),classification:t('Phân loại','분류'),
  program:t('Lịch trình','일정'),finance:t('Quản lý giá','가격 관리'),policy:t('Chính sách','정책'),faq:'FAQ',included:t('Bao gồm','포함'),excluded:t('Không gồm','불포함'),
  review:t('Xác minh nguồn','출처 확인'),homepage:'Homepage · Signature Journeys',marketplace:'Marketplace',
  publish:t('Công khai','공개'),resume:t('Mở lại kinh doanh','판매 재개'),pause:t('Tạm ngừng','일시 중지'),hide:t('Ẩn sản phẩm','비공개 전환'),archive:t('Lưu trữ','보관'),
  channel:t('Vị trí','노출 위치'),q:t('Tìm','검색'),style:t('Phong cách','스타일'),minMinutes:t('Từ phút','최소 분'),maxMinutes:t('Đến phút','최대 분'),
  minPrice:t('Giá từ','최소 금액'),maxPrice:t('Giá đến','최대 금액'),money:t('Tiền tệ','통화'),closedPublished:t('Tạm ngừng','일시 중지')};
 const defaults=['select','cover','code','name','grade',...(!category?['category']:[]),'destination',...(extensions[category]||[]),
  ...(consultation.includes(category)?[]:['KRW','VND']),'completion','publication','sales','channels','updated','actions'];
 const available=[...new Set([...defaults,'category','format','images','videos','ko','vi',...(!consultation.includes(category)?['mode']:[])])];
 const initial={order:defaults,widths:{}};
 const [config,configure]=useState<Settings>(()=>{
   const old:Settings=load(localStorage,key,initial);
   if(!old.order.includes('grade')&&old.order.includes('name')&&!old.widths.grade){
     old.order.splice(old.order.indexOf('name')+1,0,'grade');old.widths.grade=156;
   }
   return old;
 });
 const columns=config.order.filter(k=>available.includes(k));
 const width=(k:string)=>config.widths[k]||widths[k]||132;
 const size=Number(params.limit||20),page=Number(params.page||1);
 const query=new URLSearchParams({...params,grid:'1',lang:locale,limit:String(size),page:String(page)});
 if(category)query.set('category',category);
 const result=useQuery({queryKey:['catalog-inventory',account,query.toString()],retry:false,refetchOnWindowFocus:false,
   queryFn:({signal})=>api.get<Page>('/catalog/inventory?'+query,'catalog_inventory',signal)});
 const data=result.data,rows=data?.items??[],chosen=rows.filter(r=>selected.includes(r.id)),pages=Math.max(1,Math.ceil((data?.total||0)/size));
 useEffect(()=>remember(localStorage,key,config),[key,config]);
 useEffect(()=>remember(sessionStorage,view,params),[view,params]);
 useLayoutEffect(()=>{if(data&&restore.current&&pane.current){
   const [left,top]=load(sessionStorage,view+'.pos',[0,0]);pane.current.scrollTo(left,top);restore.current=false;
 }},[data,view]);
 const change=useCallback((next:Dict,reset=false)=>{
   const updated:Dict={...(reset?{limit:String(size)}:params),page:'1',...next};
   for(const k of Object.keys(updated))if(!updated[k])delete updated[k];
   if(reset||'q' in next)setSearch(updated.q||'');
   select([]);setParams(updated);remember(sessionStorage,view+'.pos',[0,0]);pane.current?.scrollTo(0,0);
 },[params,size,view]);
 useEffect(()=>{if(data&&page>pages)change({page:String(pages)})},[data,page,pages,change]);
 useEffect(()=>{const timer=setTimeout(()=>{if(search.trim()!==(params.q||''))change({q:search.trim()})},280);return()=>clearTimeout(timer)},[search,params.q,change]);
 function move(k:string,to:string){
   if(!k||k===to||['actions','select'].includes(to))return;
   const order=columns.filter(x=>x!==k);order.splice(order.indexOf(to),0,k);configure({...config,order});
 }
 function resize(k:string,e:React.PointerEvent){
   e.stopPropagation();e.preventDefault();
   const start=e.clientX,w=width(k);
   function update(event:PointerEvent){configure(c=>({...c,widths:{...c.widths,[k]:Math.max(84,Math.min(520,w+event.clientX-start))}}))}
   function end(){window.removeEventListener('pointermove',update);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end)}
   window.addEventListener('pointermove',update);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
 }
 function close(){if(!busy){show('');fail(undefined)}}
 function confirm(k:string,items:GridRow[]){
   setBulkTier(null);setTargets(items);ask(k);setSlots(items.length===1?items[0].grid.placements:[]);show('confirm');
 }
 async function execute(){
   setBusy(true);fail(undefined);
   try{
    const response=await api.write<{results:Report[]}>('/catalog/inventory/actions','catalog_grid_result',{
      items:targets.map(({id,revision})=>({id,revision})),action,...(action==='tier'?{productTier:bulkTier}:{}),...(action==='channels'?{placements:slots}:{})});
    setReport(response.data.results);show('report');select([]);
   }catch(e){fail(e)}
   finally{setBusy(false);void cache.invalidateQueries()}
 }
 const names=(r:GridRow)=>t(r.nameVi||r.nameKo||r.slug,r.nameKo||r.nameVi||r.slug);
 const sort=(k:string)=>change({column:k,direction:params.column===k&&params.direction==='asc'?'desc':'asc'});
 const options:Record<string,Dict>={tiers:{...Object.fromEntries(tierKeys.map(k=>[k,'EZ '+k])),NONE:t('Chưa phân hạng','등급 미지정')},category:categories,destination:destinations,publication,sales:{...sales,paused:labels.paused},
  review:{needed:labels.missing,verified:t('Đã hoàn thiện','완성')},format:{day:t('Trong ngày','당일'),'half-day':t('Nửa ngày','반일'),'multi-day':t('Nhiều ngày','다일'),flexible:t('Linh hoạt','맞춤'),'single-use':t('Một lần','1회')},
  channel:{marketplace:'Marketplace',destination:labels.destination,homepage:labels.homepage},
  style:Object.fromEntries(TRAVEL_STYLES.map(s=>[s.id,s[locale]])),money:{KRW:'KRW',VND:'VND'}};
 function filter(k:string){
   const label=k==='review'?labels.completion:labels[k];
   return <select key={k} aria-label={label} value={k==='sales'&&params.closedPublished==='true'?'paused':params[k]||''}
    onChange={e=>{const v=e.target.value;change(k==='sales'?{sales:v==='paused'?'':v,closedPublished:v==='paused'?'true':v==='closed'?'false':''}:{[k]:v})}}>
    <option value="">{label}</option>{Object.entries(options[k]).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>;
 }
 const chips=Object.keys(params).filter(k=>!['column','direction','page','limit'].includes(k)&&!(k==='closedPublished'&&params[k]==='false'));
 const metrics:Record<string,[number,Dict]>={all:[data?.metrics.all||0,{}],open:[data?.metrics.open||0,{sales:'open'}],
 closed:[data?.metrics.closed||0,{sales:'closed',closedPublished:'false'}],draft:[data?.counts.draft||0,{publication:'draft'}],
 published:[data?.counts.published||0,{publication:'published'}],paused:[data?.metrics.closedPublished||0,{closedPublished:'true'}],
 missing:[data?.metrics.needsReview||0,{review:'needed'}],archived:[data?.counts.archived||0,{publication:'archived'}]};
 const actions=['tier','publish','resume','pause','hide','channels','archive'];
 function eligible(r:GridRow,k:string){
   if(!r.editable)return false;
   if(k==='publish')return r.publication!=='published';
   if(k==='archive')return r.publication==='draft';
   if(k==='tier')return r.publication!=='archived';
   if(k==='channels')return true;
   return r.publication==='published'&&(k==='hide'||(k==='resume')===r.grid.paused);
 }
 const fmt=(amount:number,code:string)=>new Intl.NumberFormat(code==='KRW'?'ko-KR':'vi-VN',{style:'currency',currency:code,maximumFractionDigits:0}).format(amount);
 function value(r:GridRow,k:string):string{
   const g=r.grid,p=g.price;
   if(k==='KRW'||k==='VND'){
     if(p.quote)return t('Liên hệ báo giá','견적 문의');
     return p[k]?fmt(p[k],k):t('Chưa thiết lập','미설정');
   }
   const minutes=r.durationMinutes||0;
   const duration=g.days||minutes>=1440&&minutes%1440===0?String(g.days||minutes/1440)+t(' ngày','일')+(g.nights?(' '+g.nights+t(' đêm','박')):''):
     minutes?minutes+t(' phút','분'):options.format[r.serviceFormat||''];
   const mode=({tiered:t('Theo số khách','인원별'),group:t('Trọn đoàn','단체'),fixed:t('Cố định','고정'),starting:t('Giá từ','최저가'),'quote-only':sales.inquiry} as Dict)[p.mode];
   const map:Record<string,unknown>={name:names(r),code:r.productCode,category:categories[g.kind],destination:destinations[r.destination]||r.destination,duration,
    guests:p.min&&p.max?p.min+'–'+p.max:p.max,publication:publication[r.publication],sales:g.paused?labels.paused:sales[r.salesStatus],
    channels:g.placements.map(s=>labels[s]).join(', '),updated:new Intl.DateTimeFormat(locale==='vi'?'vi-VN':'ko-KR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(r.updatedAt)),
    completion:g.completion+'%',property:r.propertyType,stars:r.starRating,rooms:r.roomTypeCount,format:options.format[r.serviceFormat||''],mode,
    child:['KRW','VND'].filter(c=>p.child[c]!=null).map(c=>fmt(p.child[c],c)).join(' / '),ko:g.ko+'%',vi:g.vi+'%'};
   return String((map[k]??g[k])||((map[k]??g[k])===0?'0':'—'));
 }
 function cell(r:GridRow,k:string):ReactNode{
   const g=r.grid,p=g.price,v=value(r,k),published=r.publication==='published';
   if(k==='select')return <input type="checkbox" aria-label={labels.select+' '+names(r)} checked={selected.includes(r.id)} onChange={e=>select(e.target.checked?[...selected,r.id]:selected.filter(x=>x!==r.id))}/>;
   if(k==='cover')return r.coverUrl?<img width={43} height={32} loading="lazy" alt="" src={adminMediaUrl(r.coverUrl)}/>:'—';
   if(k==='grade')return <ProductTierBadge admin locale={locale} tiers={g.tiers} tier={r.productTier}/>;
   if(k==='code')return <ProductIdentity record={r}/>;
   if(k==='name')return r.editable?<Link title={v} to={editPath(r)}>{v}</Link>:v;
   if(k==='completion')return <button className="pg-progress" onClick={()=>{pick(r);show('checks')}}><progress value={g.completion} max={100}/>{v}</button>;
   if(k==='sales'||k==='publication')return <span className="pg-badge" data-state={k==='sales'?g.paused?'paused':r.salesStatus:r.publication}>{v}</span>;
   if(k==='KRW'||k==='VND'){
     const unit=({group:t('đoàn','팀'),couple:t('cặp','커플'),person:t('khách','인'),ticket:t('vé','매'),'person-round':t('vòng','라운드'),'person-cruise':t('khách','인')} as Dict)[p.unit];
     const info=[p.starting?t('Từ','최저'):null,unit,p.automatic.includes(k)?t('Quy đổi','환산'):null].filter(Boolean).join(' · ');
     const price=<span title={v+' · '+info}><b>{v}</b>{info&&<small>{info}</small>}</span>;
     if(!p[k])return <span className="pg-muted">{v}</span>;
     return p.tiers?.length?<button className="pg-tier" title={t('Xem các khoảng giá','인원별 요금 보기')} onClick={()=>{pick(r);show('tiers')}}>{price}</button>:price;
   }
   if(k==='channels')return <div className="pg-icons">{Object.entries(icons).map(([id,Icon])=>{
     if(id==='homepage'&&productRegistry[g.kind]?.capabilities.homepage!=='OPTIONAL')return null;
     const enabled=g.placements.includes(id);
     const label=labels[id]+' · '+(!enabled?t('Chưa bật','꺼짐'):published?t('Đã bật, tùy điều kiện hiển thị','설정됨, 노출 조건 적용'):t('Đã bật, chưa công khai','설정됨, 비공개'));
     return <span key={id} aria-label={label} title={label} data-on={enabled}><Icon size={16}/></span>
   })}</div>;
   if(k==='actions'){
    const canPreview=editors.includes(g.kind)&&(g.managed||productRegistry[g.kind]?.editor==='catalog'||['private-tours','accommodation'].includes(g.kind));
    return <div className="pg-tools">
     {(published||canPreview&&r.editable)&&<a href={published?pdp(r):preview(r,locale)} target="_blank" rel="noreferrer" title={published?t('Xem website','상품 보기'):t('Xem trước','미리보기')}>{published?<ExternalLink/>:<Eye/>}</a>}
     {r.editable&&<Link title={t('Chỉnh sửa','수정')} to={editPath(r)}><Pencil/></Link>}
     <button title={labels.actions} aria-label={labels.actions+' '+names(r)} onClick={()=>{pick(r);show('row')}}><Ellipsis/></button></div>
   }
   return v;
 }
 const fields=columns.filter(k=>!['select','actions','cover'].includes(k));
 function sticky(k:string){return k==='name'?{left:width('select')}:undefined}
 const title=category?categories[category]:t('Tất cả sản phẩm','전체 상품');
 const add=t('Thêm sản phẩm','상품 추가'),clear=t('Xóa bộ lọc','필터 초기화'),custom=t('Tùy chỉnh cột','열 설정');
 const reset=()=>change({},true);
 return <section className="pg" data-compact="true">
 <header><h1>{title}</h1><div>
 <button disabled={!rows.length} title={t('Xuất Excel trang hiện tại','현재 페이지 엑셀 내보내기')} onClick={()=>downloadWorkbook([fields.map(k=>labels[k]),...(chosen.length?chosen:rows).map(r=>fields.map(k=>value(r,k)))])}><Download size={16}/> Excel</button>
 <Link to="/products/trash" title={t('Thùng rác','휴지통')}><Trash2 size={16} aria-hidden="true"/>{t('Thùng rác','휴지통')}</Link>
 {category&&editors.includes(category)?<Link className="pg-main" to={'/products/'+category+'/new'}><Plus size={16}/>{add}</Link>:!category&&<button className="pg-main" onClick={()=>show('add')}><Plus size={16}/>{add}</button>}
 </div></header>
 <div className="pg-metrics" aria-label={t('Toàn danh mục','전체 카테고리')}>{Object.entries(metrics).map(([k,[n,filter]])=>
  <button key={k} data-key={k} aria-pressed={Object.keys(filter).every(f=>params[f]===filter[f])&&chips.length===Object.keys(filter).filter(f=>filter[f]!=='false').length} onClick={()=>change(filter,true)}>
    <span>{labels[k]}</span><b>{data?n:'—'}</b></button>)}</div>
 <div className="pg-sheet">
 <div className="pg-bar">
  <label className="pg-search"><Search size={17}/><input type="search" maxLength={120} placeholder={t('Tên, mã sản phẩm hoặc UUID','상품명, 상품 코드 또는 UUID')} value={search} onChange={e=>setSearch(e.target.value)}/></label>
  {!category&&filter('category')}{filter('destination')}{filter('tiers')}{filter('publication')}{filter('sales')}{filter('review')}
  <button onClick={()=>show('filters')}><SlidersHorizontal size={16}/>{t('Nâng cao','상세 필터')}</button>
  <button onClick={()=>show('columns')} title={custom}><Columns3 size={16}/>{t('Cột','열')}</button>
  <button disabled={!chips.length} onClick={reset} title={clear} aria-label={clear}><X size={16}/></button>
 {chips.map(k=><button className="pg-chip" key={k} onClick={()=>change(k==='closedPublished'||k==='sales'?{closedPublished:'',sales:''}:{[k]:''})}>
  {k==='closedPublished'?labels.paused:k==='review'?options.review[params[k]]:labels[k]+' · '+(options[k]?.[params[k]]||params[k])}<X size={12}/></button>)}
 </div>
 {chosen.length>0&&<div className="pg-bulk"><b>{chosen.length} {t('đã chọn','개 선택')}</b>
 {actions.map(k=><button key={k} disabled={!chosen.some(r=>eligible(r,k))} onClick={()=>confirm(k,chosen)}>{labels[k]}</button>)}<button onClick={()=>select([])}><X size={15}/></button></div>}
 <div className="pg-scroll" ref={pane} onScroll={e=>{if(data)remember(sessionStorage,view+'.pos',[e.currentTarget.scrollLeft,e.currentTarget.scrollTop])}}>
 {result.isError?<div className="pg-empty"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>{t('Thử lại','재시도')}</button></div>:
 <table style={{width:columns.reduce((n,k)=>n+width(k),0)}}><colgroup>{columns.map(k=><col key={k} style={{width:width(k)}}/>)}</colgroup>
 <thead><tr>{columns.map(k=><th key={k} data-col={k} style={sticky(k)}
   onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();move(drag.current,k);drag.current=''}}>
   {k==='select'?<input type="checkbox" aria-label={t('Chọn trang hiện tại','현재 페이지 선택')} disabled={!rows.length} checked={!!rows.length&&chosen.length===rows.length} onChange={e=>select(e.target.checked?rows.map(r=>r.id):[])}/>:
   <button draggable={k!=='actions'} onDragStart={()=>{drag.current=k}} onDragEnd={()=>{drag.current=''}} onClick={()=>sortable.includes(k)&&sort(k)}>{labels[k]}
   {(params.column||'updated')===k&&(params.direction==='asc'?<ArrowUp size={13}/>:<ArrowDown size={13}/>)}</button>}
   {!['select','actions'].includes(k)&&<i onPointerDown={e=>resize(k,e)}/>}</th>)}</tr></thead>
 <tbody>{result.isPending?Array.from({length:7},(_,i)=><tr key={i}>{columns.map(k=><td key={k}><span className="pg-skeleton"/></td>)}</tr>):
 rows.map(r=><tr key={r.id} data-selected={selected.includes(r.id)}>{columns.map(k=><td key={k} data-col={k} style={sticky(k)} title={k==='completion'?Object.keys(r.grid.checks).filter(x=>!r.grid.checks[x]).map(x=>labels[x]).join(' · ')||options.review.verified:value(r,k)}>{cell(r,k)}</td>)}</tr>)}</tbody></table>}
 {!result.isError&&data&&!rows.length&&<div className="pg-empty">{t('Không tìm thấy sản phẩm','검색 결과가 없습니다')} <button onClick={reset}>{clear}</button></div>}
 </div>
 <footer><span>{data?.total?(page-1)*size+1:0}–{(page-1)*size+rows.length} / {data?.total??0}</span><span className="pg-space"/>
 <select aria-label={t('Số dòng mỗi trang','페이지 크기')} value={size} onChange={e=>change({limit:e.target.value})}>{[20,50,100].map(n=><option key={n} value={n}>{n} {t('dòng','행')}</option>)}</select>
 <button disabled={page<=1} onClick={()=>change({page:String(page-1)})}><ChevronLeft size={16}/></button>{page} / {pages}
 <button disabled={page>=pages} onClick={()=>change({page:String(page+1)})}><ChevronRight size={16}/></button></footer>
 </div>
 {dialog==='duplicate'&&row&&<DuplicateTourDialog source={row} close={close} listContext={{}}/>}
 {dialog&&dialog!=='duplicate'&&<Modal closeLabel={t('Đóng','닫기')} close={close} title={({row:labels.actions,tiers:t('Đơn giá theo số khách','인원별 1인 요금'),add,filters:t('Bộ lọc nâng cao','상세 필터'),checks:labels.completion,columns:custom,confirm:labels[action],report:t('Kết quả thao tác','처리 결과')} as Dict)[dialog]}
 description={['checks','row','tiers'].includes(dialog)&&row?names(row):title}>
 <div className="pg-options">
 {dialog==='tiers'&&row&&<>
 <table className="pg-tiers"><thead><tr><th>{labels.guests}</th><th>KRW</th><th>VND</th></tr></thead>
 <tbody>{row.grid.price.tiers.map((tier:Record<string,any>)=><tr key={tier.from}><td>{tier.from}–{tier.to}</td>
 {['KRW','VND'].map(c=><td key={c}>{tier[c]?fmt(tier[c],c):'—'}<small>{tier.manual.includes(c)?t('Đã nhập','입력가'):t('Quy đổi','환산')}</small></td>)}</tr>)}</tbody></table>
 {row.editable&&<Link to={editPath(row)} state={editorState(row,'finance')}>{labels.finance}</Link>}</>}
 {dialog==='add'&&editors.map(k=><Link key={k} to={'/products/'+k+'/new'}>{categories[k]}</Link>)}
 {dialog==='filters'&&<>{filter('format')}{filter('channel')}{filter('style')}{filter('money')}
 {['minMinutes','maxMinutes','minPrice','maxPrice'].map(k=><label key={k}>{labels[k]}<input type="number" min={0} value={params[k]||''} onChange={e=>{if(/^\d{0,9}$/.test(e.target.value))change({[k]:e.target.value})}}/></label>)}
 <button onClick={reset}>{clear}</button><button className="primary" onClick={close}>{t('Xem kết quả','결과 보기')}</button></>}
 {dialog==='columns'&&<>{available.filter(k=>!['select','actions','name'].includes(k)).map(k=><label key={k}><input type="checkbox" checked={columns.includes(k)}
 onChange={e=>configure({...config,order:e.target.checked?[...columns.slice(0,-1),k,'actions']:columns.filter(c=>c!==k)})}/>{labels[k]}</label>)}
 <button onClick={()=>configure(initial)}>{t('Khôi phục mặc định','기본값 복원')}</button><button className="primary" onClick={close}>{t('Xong','완료')}</button></>}
 {dialog==='checks'&&row&&<><p>{row.grid.completion}% · {t('Điểm nội dung. Điều kiện công khai được kiểm tra riêng trong tab Hiển thị website.','콘텐츠 완성도입니다. 공개 조건은 웹사이트 노출 탭에서 별도로 확인합니다.')}</p>
 {Object.entries(row.grid.checks).map(([k,ok])=>ok?<span key={k}><Check size={16}/>{labels[k]}</span>:<Link key={k} to={editPath(row)} state={editorState(row,k)}><X size={16}/>{labels[k]} ↗</Link>)}</>}
 {dialog==='row'&&row&&<>
 <ProductIdentity record={row} detail/>
 {row.editable&&<>
 <Link to={editPath(row)}>{t('Chỉnh sửa','수정')}</Link>
 {row.grid.kind==='private-tours'&&<button onClick={()=>show('duplicate')}>{t('Nhân bản','복제')}</button>}
 {editors.includes(row.grid.kind)&&['media',...(productRegistry[row.grid.kind]?.priced?['finance']:[])].map(k=><Link key={k} to={editPath(row)} state={editorState(row,k)}>{labels[k]}</Link>)}
 {actions.filter(k=>eligible(row,k)).map(k=><button key={k} onClick={()=>confirm(k,[row])}>{k==='publish'?(row.grid.price.quote?t('Công khai & nhận tư vấn','공개 및 상담 접수'):t('Công khai & mở bán','공개 및 판매 시작')):labels[k]}</button>)}
 <DeleteProduct id={row.id} close={close}/></>}</>}
 {dialog==='confirm'&&<>
 <p>{t('Xác nhận thao tác trên','선택한 상품')} {targets.length} {t('sản phẩm. Chỉ các bản ghi có trạng thái hợp lệ và chưa thay đổi mới được cập nhật.','개를 처리합니다. 상태가 유효하고 변경되지 않은 상품만 변경됩니다.')}</p>
 {action==='tier'&&<><TierPicker value={bulkTier} onChange={setBulkTier}/><p>{t('Chỉ cập nhật hạng sản phẩm. Giữ nguyên hạng từng gói.','상품 등급만 변경하며 패키지 등급은 유지됩니다.')}</p></>}
 {action==='publish'&&<p>{t('Sản phẩm đủ điều kiện sẽ mở bán hoặc nhận tư vấn theo cấu hình.','조건을 충족하면 설정에 따라 판매 또는 상담을 시작합니다.')}</p>}
 {action==='channels'&&<><p>{t('Thay thế các vị trí đang bật bằng lựa chọn dưới đây.','기존 노출 위치를 다음 선택으로 교체합니다.')}</p>
 {channels.filter(c=>c!=='homepage'||targets.every(r=>['private-tours','honeymoon'].includes(r.grid.kind))).map(c=><label key={c}><input type="checkbox" checked={slots.includes(c)} onChange={e=>setSlots(e.target.checked?[...slots,c]:slots.filter(s=>s!==c))}/>{labels[c]}</label>)}</>}
 <p>{targets.map(r=>r.productCode).join(', ')}</p>
 {error!=null&&<ErrorMessage error={error}/>}
 <button disabled={busy} onClick={close}>{t('Hủy','취소')}</button><button className="primary" disabled={busy} onClick={()=>void execute()}>{busy?'…':t('Xác nhận','확인')}</button></>}
 {dialog==='report'&&report.map(item=>{
 const target=targets.find(x=>x.id===item.id)!;
 const ok=item.status==='OK';
 const reason=item.status==='CATALOG_REVISION_CONFLICT'?t('Đã có thay đổi, tải lại','데이터 충돌'):item.status==='INVALID_PUBLICATION_TRANSITION'?t('Trạng thái không phù hợp','상태 불일치'):item.status;
 return <p key={item.id}>{target.productCode} · {ok?t('Thành công','완료'):t('Thất bại','실패')+' · '+reason+(item.field?' · '+(labels[item.field]||item.field):'')}
 {ok&&action==='publish'&&<ProductIdentity record={{...target,publication:'published'}} detail/>}</p>})}
 </div></Modal>}
 </section>
}
