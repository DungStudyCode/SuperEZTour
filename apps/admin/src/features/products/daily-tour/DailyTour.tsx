import {ActivityPhotos,ActivityActions,ActivityToggle,useActivityPanels} from '../itinerary/ActivityControls';
import {nextStart,startsEarlier,syncTime,activityWindow,activityTimes} from '../itinerary/activityTime';
import {MediaScope} from '../media/mediaQuery';
import {formatClock} from '../../../../../../packages/ui/clock';
import {TimePicker} from '../../../../../../packages/ui/TimePicker';
import {ExtraActions} from '../Lifecycle';
import {MarketFields} from '../MarketPricing';
import {useRef} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {FileText,Images,Route,Wallet,CarFront,ListChecks,Lock,Globe,GripVertical,Plus,Copy,Eye,Pencil,Save,Trash2} from 'lucide-react';
import {DESTINATION_LABELS} from '../tourOverviewModel';
import {useEffect,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {useSession} from '../../../app/session';
import {useLocale} from '../../../app/locale';
import {useCatalogDestinations} from '../drafts';
import {LibraryButton} from '../media/MediaLibraryPicker';
import type {MediaAsset} from '../media/types';
import {ErrorMessage} from '../../../ui/components';
import {AdminError} from '../../../api/client';
import './dailyTourAdmin.css';

type Data=Record<string,any>;
const root='/catalog/daily-tours',home='/products/daily-tours';
const pair=()=>({ko:'',vi:''}), uid=()=> 'd-'+crypto.randomUUID();
const price=()=>({amount:null,method:'automatic',manualKrw:null});
const fresh=():Data=>({publication:'draft',salesStatus:'inquiry',document:{destination:'',name:pair(),summary:pair(),overview:pair(),gallery:[],coverId:'',placements:['marketplace','destination'],internalNotes:'',dailyTour:{
  durationMinutes:null,startTime:'',endTime:'',meal:pair(),transferNote:pair(),transferEnabled:true,hotelEnabled:true,notesEnabled:true,maxGuests:20,
  validFrom:'',validUntil:'',weekdays:[0,1,2,3,4,5,6],highlights:[],itinerary:[],includes:[],excludes:[],policies:[],faq:[],tiers:[],pickupZones:[]}}});

const media=(id:string)=>'/api/v1/admin/catalog/media/'+id;
const preview=(id:string,locale:string)=>'/marketplace/admin-preview/daily-tours/'+id+'?lang='+locale;
const money=(amount:number|null,currency='VND')=>amount==null?'—':new Intl.NumberFormat(currency==='KRW'?'ko-KR':'vi-VN',{style:'currency',currency,maximumFractionDigits:0}).format(amount);
const locationName=(id:string,locale:'vi'|'ko')=>DESTINATION_LABELS[id]?.[locale]||id;
function useLabels(){
  const {t}=useLocale();
  return {published:t('Công khai','공개'),draft:t('Bản nháp','초안'),unpublished:t('Đã ẩn','비공개'),
    open:t('Mở bán','판매 중'),inquiry:t('Nhận tư vấn','상담 가능'),closed:t('Đóng bán','판매 종료') } as Record<string,string>;
}

export function DailyTourList(){
  const {api}=useSession(),{locale,t}=useLocale(),labels=useLabels(),client=useQueryClient();
  const [search,setSearch]=useState(''),[dest,setDest]=useState(''),[sales,setSales]=useState(''),[publication,setPub]=useState(''),[sort,setSort]=useState('recent');
  const [busy,setBusy]=useState(false),[error,setError]=useState<unknown>();
  const result=useQuery({queryKey:['daily-tours'],queryFn:({signal})=>api.get<{items:Data[]}>(root,'daily_tour',signal)});
  const all=result.data?.items??[];
  const rows=all.filter(x=>(!dest||dest===x.destination)&&(!sales||sales===x.salesStatus)&&(!publication||publication===x.publication)
    &&[x.name.ko,x.name.vi,locationName(x.destination,locale)].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  if(sort!=='recent')rows.sort((a,b)=>sort==='name'?(a.name[locale]||'').localeCompare(b.name[locale]||'',locale):
    sort==='duration'?a.durationMinutes-b.durationMinutes:(sort==='price'?1:-1)*((a.prices?.VND??0)-(b.prices?.VND??0)));
  async function toggle(x:Data){
    const next=x.publication==='published'?'unpublished':'published';
    if(!window.confirm(labels[next]+' · '+(x.name[locale]||x.name.ko)+'?'))return;
    setBusy(true);setError(null);
    try{
      const current=await api.get<Data>(root+'/'+x.id,'daily_tour');
      if(current.revision!==x.revision)throw new AdminError(409,'STALE_REVISION');
      await api.write(root,'daily_tour',{...current,publication:next});
      client.removeQueries({queryKey:['daily-tour',x.id]});
      await result.refetch();
    }catch(e){setError(e)}finally{setBusy(false)}
  }
  return <div className="daily-admin">
    <header><div><small>{t('Danh mục sản phẩm','상품 카탈로그')}</small><h1>Daily Tour <em>{rows.length}</em></h1></div>
      <Link className="da-primary" to={home+'/new'}><Plus size={16}/>{t('Thêm tour','투어 추가')}</Link></header>
    <div className="da-filters">
      <input type="search" aria-label={t('Tìm tour','검색')} placeholder={t('Tìm tên tour KO / VI…','한국어 / 베트남어 검색…')} value={search} onChange={e=>setSearch(e.target.value)}/>
      <select aria-label={t('Điểm đến','지역')} value={dest} onChange={e=>setDest(e.target.value)}><option value="">{t('Mọi điểm đến','전체 지역')}</option>{[...new Set(all.map(x=>x.destination))].map(k=><option key={k} value={k}>{locationName(k,locale)}</option>)}</select>
      <select aria-label={t('Xuất bản','공개')} value={publication} onChange={e=>setPub(e.target.value)}><option value="">{t('Xuất bản','공개 상태')}</option>{['published','draft','unpublished'].map(k=><option value={k} key={k}>{labels[k]}</option>)}</select>
      <select aria-label={t('Bán hàng','판매')} value={sales} onChange={e=>setSales(e.target.value)}><option value="">{t('Bán hàng','판매 상태')}</option>{['open','inquiry','closed'].map(k=><option value={k} key={k}>{labels[k]}</option>)}</select>
      <select aria-label={t('Sắp xếp','정렬')} value={sort} onChange={e=>setSort(e.target.value)}><option value="recent">{t('Mới cập nhật','최근 수정순')}</option><option value="name">{t('Tên tour','이름순')}</option><option value="price">{t('Giá tăng','낮은 가격순')}</option><option value="high">{t('Giá giảm','높은 가격순')}</option><option value="duration">{t('Thời lượng','소요 시간순')}</option></select>
    </div>
    {!!(error||result.error)&&<ErrorMessage error={error||result.error}/>}
    {result.isPending?<p>{t('Đang tải…','불러오는 중…')}</p>:!rows.length?<p>{t('Không có tour phù hợp.','조건에 맞는 투어가 없습니다.')}</p>:
    <div className="da-table"><table><thead><tr><th>{t('Tên tour','상품')}</th><th>{t('Điểm đến','지역')}</th><th>{t('Giá từ','시작 요금')}</th><th>{t('Trạng thái','상태')}</th><th>{t('Thao tác','작업')}</th></tr></thead>
    <tbody>{rows.map(x=><tr key={x.id}><td><Link className="da-title" to={home+'/'+x.id}>{x.coverId&&<img src={media(x.coverId)} alt="" loading="lazy"/>}<span>{x.name[locale]||x.name.ko||x.name.vi||labels.draft}<small>{x.name[locale==='ko'?'vi':'ko']}</small></span></Link></td>
      <td>{locationName(x.destination,locale)}<small>{x.durationMinutes?x.durationMinutes+t(' phút','분'):'—'}</small></td>
      <td><strong>{money(x.prices?.VND)}</strong><small>{money(x.prices?.KRW,'KRW')}</small></td>
      <td><span className={'da-pill '+x.publication}>{labels[x.publication]}</span><small>{labels[x.salesStatus]}</small></td>
      <td><div className="daily-actions"><ExtraActions id={x.id} published={x.publication==="published"}/>
        <Link title={t('Chỉnh sửa','수정')} to={home+'/'+x.id}><Pencil size={16}/></Link>
        <Link title={t('Nhân bản','복제')} to={home+'/new?copy='+x.id}><Copy size={16}/></Link>
        <a href={preview(x.id,locale)} target="_blank" rel="noreferrer" title={t('Xem trước','미리보기')}><Eye size={16}/></a>
        <button disabled={busy} onClick={()=>void toggle(x)}>{x.publication==='published'?t('Ẩn','숨기기'):t('Công khai','공개')}</button>
      </div></td></tr>)}</tbody></table></div>}
  </div>;
}

const groups=[
 ['name','summary','overview','destination','dailyTour.meal','dailyTour.format','dailyTour.highlights','dailyTour.startTime','dailyTour.endTime','dailyTour.durationMinutes'],
 ['gallery','coverId'],['dailyTour.itinerary','dailyTour.startTime','dailyTour.endTime','dailyTour.durationMinutes'],
 ['dailyTour.tiers','dailyTour.maxGuests','dailyTour.validFrom','dailyTour.validUntil','dailyTour.weekdays'],
 ['dailyTour.transferEnabled','dailyTour.hotelEnabled','dailyTour.notesEnabled','dailyTour.transferNote','dailyTour.pickupZones'],
 ['dailyTour.includes','dailyTour.excludes','dailyTour.policies','dailyTour.faq'],
 ['internalNotes'],['placements']
];
function mergeTab(base:Data,source:Data,tab:number){
 const out=structuredClone(base);
 for(const path of groups[tab]){
   const [group,key]=path.split('.');
   if(key)out.document[group][key]=source.document[group][key];
   else out.document[group]=source.document[group];
 }
 if(tab===7)out.salesStatus=source.salesStatus;
 if(tab===6)for(const key of ['tiers','pickupZones']){
   for(const item of out.document.dailyTour[key]){
     const current=source.document.dailyTour[key].find((v:Data)=>v.key===item.key);
     if(current){item.cost=current.cost;item.profit=current.profit;if(key==='tiers')item.supplier=current.supplier}
   }
 }
 return out;
}
function issueTab(path:string){
 const name=path.replace(/^document\.(dailyTour\.)?/,'').split('.')[0];
 if(name==='salesStatus')return 7;
 const tab=groups.findIndex(fields=>fields.some(f=>f.split('.').at(-1)===name));
 return tab<0?0:tab;
}
function refs(item:Data):string[]{return [item.assetId,...item.extraAssetIds??[]].filter(Boolean)}
function Calculator({tour}:{tour:Data}){
 const {api}=useSession(),{locale,t}=useLocale();
 const [date,setDate]=useState(()=>new Date(Date.now()+86400000).toISOString().slice(0,10));
 const [counts,setCounts]=useState<Data>({}),[zone,setZone]=useState('');
 const tiers=tour.tiers.filter((v:Data)=>v.active);
 const configuration={tierCounts:Object.fromEntries(tiers.map((v:Data)=>[v.key,counts[v.key]??v.min])),serviceDate:date,pickupZoneId:tour.transferEnabled&&zone?zone:null};
 const body=JSON.stringify({dailyTour:{...tour,highlights:[],includes:[],excludes:[],faq:[],policies:[],itinerary:[]},configuration});
 const [result,setResult]=useState<Data>();
 useEffect(()=>{
   const controller=new AbortController();
   const timer=setTimeout(()=>api.write<Data>(root+'/calculate','daily_tour',JSON.parse(body),{signal:controller.signal})
    .then(r=>{if(!controller.signal.aborted)setResult({body,...r.data})})
    .catch(()=>{if(!controller.signal.aborted)setResult({body,failed:true})}),350);
   return ()=>{clearTimeout(timer);controller.abort()};
 },[api,body]);
 if(!tiers.length)return null;
 return <section className="da-calc"><h2>{t('Tính thử một lượt đặt','예약 요금 계산')}</h2>
   <div className="daily-pair"><label>{t('Ngày đi','출발일')}<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    {tour.transferEnabled&&<label>{t('Vùng đón','픽업')}<select value={zone} onChange={e=>setZone(e.target.value)}><option value="">{t('Chưa xác định','미정')}</option>{tour.pickupZones.map((v:Data)=><option key={v.key} value={v.key}>{v.title[locale]}</option>)}</select></label>}
    {tiers.map((v:Data)=><label key={v.key}>{v.title[locale]||t('Số khách','인원')}<input type="number" min={v.min} max={v.max} value={counts[v.key]??v.min??0} onChange={e=>setCounts({...counts,[v.key]:Number(e.target.value)})}/></label>)}
   </div>
   {result?.body!==body?'…':result?.failed?<p>{t('Kiểm tra ngày đi, số khách và giá.','일정, 인원 및 요금을 확인하세요.')}</p>:
    <div className="da-metrics">{[[t('Phụ phí','추가 요금'),money(result.fee)],[result.vnd==null?t('Tạm tính','소계'):t('Tổng bán','판매 합계'),money(result.vnd??result.subtotal)],[t('Tổng KRW','원화 합계'),money(result.krw,'KRW')],[t('Tổng vốn','원가'),money(result.cost)],[t('Lợi nhuận','이익'),money(result.profit)]].map(([name,value])=><div key={name}><small>{name}</small><b>{value}</b></div>)}</div>}
   <small>{t('Dấu — cho biết chưa đủ dữ liệu để tính.','— 표시는 계산에 필요한 정보가 부족합니다.')}</small>
 </section>;
}

export function DailyTourEditor({id}:{id?:string}){
  const {api}=useSession(),{locale,t}=useLocale(),navigate=useNavigate(),destinations=useCatalogDestinations(),client=useQueryClient(),labels=useLabels();
  const [params]=useSearchParams(),copy=!id?params.get('copy'):null,source=id||copy;
  const [record,setRecord]=useState<Data>(fresh),[baseline,setBaseline]=useState<Data>(fresh),[tab,setTab]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState<unknown>(),[issues,setIssues]=useState<string[]>([]);
  const [notice,setNotice]=useState('');
  const panels=useActivityPanels();
  useEffect(()=>{if(issues.some(path=>path.includes('itinerary')))panels.expand()},[issues]);
  const initialized=useRef('');
  const query=useQuery({queryKey:['daily-tour',source],enabled:!!source,refetchOnWindowFocus:false,queryFn:({signal})=>api.get<Data>(root+'/'+source,'daily_tour',signal)});
  useEffect(()=>{
    if(!query.data||initialized.current===source)return;
    initialized.current=source!;
    const next=structuredClone(query.data);
    if(copy){
      const d=next.document;
      d.name={ko:d.name.ko+' (복사)',vi:d.name.vi+' (bản sao)'};
      setRecord({...fresh(),document:d});
    }else{setRecord(next);setBaseline(next)}
  },[source,query.data,copy]);

  const dirty=JSON.stringify(record)!==JSON.stringify(baseline);
  useEffect(()=>{const handler=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',handler);return ()=>window.removeEventListener('beforeunload',handler)},[dirty]);
  const doc=record.document,tour=doc.dailyTour;
  function set(path:string,value:unknown){
    setNotice('');
    setIssues(old=>old.filter(k=>!path.endsWith(k)&&!path.includes('.'+k+'.')));
    setRecord(old=>{
      const next=structuredClone(old),d=next.document,dt=d.dailyTour;
      let cursor=next;const parts=path.split('.');
      for(const p of parts.slice(0,-1))cursor=cursor[p]??={};
      cursor[parts.at(-1)!]=value;
      if(path==='document.gallery'&&!d.gallery.some((a:Data)=>a.id===d.coverId))d.coverId=d.gallery[0]?.id||'';
      if(path==='document.dailyTour.itinerary'&&dt.itinerary.length<=old.document.dailyTour.itinerary.length)syncTime(dt,old.document.dailyTour);
      if(/itinerary\.\d+\.(time|endTime)$/.test(path)){
        if(/^\d\d:\d\d\s*[–-]/.test(cursor.timeLabel?.ko||'')){
          cursor.endTime??=cursor.timeLabel.ko.slice(-5);cursor.timeLabel=pair();
        }
        syncTime(dt,old.document.dailyTour);
      }
      if(/dailyTour\.(startTime|endTime)$/.test(path)&&dt.startTime&&dt.endTime>dt.startTime){
        const mins=(s:string)=>Number(s.slice(0,2))*60+Number(s.slice(3));
        dt.durationMinutes=mins(dt.endTime)-mins(dt.startTime);
      }
      return next;
    });
  }
  function choosePhotos(items:MediaAsset[]){
   const gallery=[...doc.gallery];
   for(const asset of items){
    if(!gallery.some(x=>x.id===asset.id))gallery.push({id:asset.id,alt:{vi:asset.altVi||'',ko:asset.altKo||''},caption:pair(),rightsProof:[asset.author,asset.source,asset.license].filter(Boolean).join(' · ')});
   }
   set('document.gallery',gallery);
 }
 function get(path:string):any{return path.split('.').reduce((v,p)=>v?.[p],record)}
  const fieldError=(path:string)=>issues.some(p=>{
    const name=path.replace(/^document\.(dailyTour\.)?/,'');
    return p===name||p===name.replace(/\.(ko|vi)$/,'')&&!get(path);
  });
  function field(path:string,label:string,type='text',options?:[string,string][]){
    const raw=get(path);
    const row=path.match(/itinerary\.(\d+)\.(time|endTime)$/);
    const limits=row?activityWindow(tour.itinerary,Number(row[1])):undefined;
    const times=row?activityTimes(tour.itinerary[Number(row[1])]):null;
    const value=times?(row?.[2]==='time'?times.start:times.end):raw;
    const earlier=row?.[2]==='time'&&!!limits?.startError;
    const reversed=row?row[2]==='endTime'&&!!limits?.endError:type==='time'&&path.endsWith('.endTime')&&!!value&&!!tour.startTime&&value<=tour.startTime;
    const invalid=earlier||reversed||fieldError(path)||(type==='number'&&value!=null&&(value<0||!Number.isInteger(value)));
    return <label className={invalid?'invalid':''} key={path}>{label}{options?<select aria-invalid={invalid} value={value??''} onChange={e=>set(path,e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>:
      type==='time'?<TimePicker locale={locale} allowed={row?.[2]==="time"?limits?.startAllowed:limits?.endAllowed} aria-invalid={invalid} value={value??''} onValueChange={time=>set(path,time)}/>:
      type==='checkbox'?<input type="checkbox" checked={!!value} onChange={e=>set(path,e.target.checked)}/>:
      type==='textarea'?<textarea aria-invalid={invalid} value={value??''} onChange={e=>set(path,e.target.value)} rows={3}/>:
      <input type={type} aria-invalid={invalid} value={value??''} min={type==='number'?0:undefined} onChange={e=>set(path,type==='number'?(e.target.value===''?null:Number(e.target.value)):e.target.value)}/>}
      {invalid&&<small role="alert">{earlier?t('Giờ bắt đầu phải trước giờ kết thúc và đúng thứ tự lịch trình.','시작 시간은 종료 전이며 일정 순서에 맞아야 합니다.'):reversed?t('Giờ kết thúc phải sau giờ bắt đầu và không vượt quá giờ bắt đầu tiếp theo.','종료 시간은 시작 후부터 다음 활동 시작까지입니다.'):t('Kiểm tra nội dung trường này.','이 항목을 확인하세요.')}</small>}</label>;
  }
  function bilingual(path:string,label:string,long=false){return <fieldset><legend>{label}</legend><div className="daily-pair">{field(path+'.ko','한국어',long?'textarea':'text')}{field(path+'.vi','Tiếng Việt',long?'textarea':'text')}</div></fieldset>}
  function collection(path:string,title:string,create:()=>Data,render:(path:string,item:Data)=>React.ReactNode){
    const items=get(path) as Data[],gallery=path==='document.gallery',timeline=path.endsWith('.itinerary');
    function move(i:number,target:number){
      if(i===target||target<0||target>=items.length)return;
      const values=[...items];values.splice(target,0,...values.splice(i,1));set(path,values);
    }
    function remove(item:Data,i:number){
      if(gallery&&tour.itinerary.some((x:Data)=>refs(x).includes(item.id))){
        setNotice(t('Gỡ ảnh khỏi lịch trình trước khi xóa.','일정에서 사진을 먼저 해제하세요.'));return;
      }
      set(path,items.filter((_,n)=>n!==i));
    }
    const keys=timeline?items.map(row=>row.key):[];
    const add=()=>{
      const item=create();
      if(timeline){
        if(!item.time)item.time=nextStart(items);
        const last=items.at(-1);
        const complete=last?.title?.vi?.trim()&&last.title.ko?.trim()&&last.description?.vi?.trim()&&last.description?.ko?.trim()
          &&(!last.endTime||last.time&&last.endTime>last.time)&&!startsEarlier(items,items.length-1);
        panels.added(item.key,complete?last?.key:undefined);
      }
      set(path,[...items,item]);
    };
    return <section className={'daily-collection'+(timeline?' da-timeline':'')+(gallery?' da-gallery':'')}>
      <div className="da-section"><h2>{title} <em>{items.length}</em></h2>{timeline?<ActivityActions panels={panels} keys={keys} add={add} disabled={busy}/>:!gallery&&<button type="button" onClick={add}><Plus size={15}/>{t('Thêm','추가')}</button>}</div>
      {items.map((item,i)=><div className="daily-row" key={item.key||item.id||i}
        onDragOver={e=>{if(!busy&&e.dataTransfer.types.includes('application/x-daily'))e.preventDefault()}}
        onDrop={e=>{
          const [from,index]=e.dataTransfer.getData('application/x-daily').split(':');
          if(!busy&&from===path&&Number.isInteger(Number(index))){e.preventDefault();move(Number(index),i)}
        }}>
        <div className="daily-order">
          <button className="da-handle" type="button" draggable={!busy} onDragStart={e=>e.dataTransfer.setData('application/x-daily',path+':'+i)} title={t('Kéo để sắp xếp','드래그하여 정렬')}><GripVertical size={16}/>{i+1}</button>
          {timeline?<ActivityToggle panels={panels} itemKey={item.key} index={i} timeError={activityWindow(items,i).startError||activityWindow(items,i).endError}
            title={item.title?.[locale]||item.title?.vi||item.title?.ko}
            time={formatClock([item.time,item.endTime??nextStart([item])].filter(Boolean).join(' – ')||item.timeLabel?.[locale]||'')}
            image={refs(item)[0]?media(refs(item)[0]):undefined}/>:<strong>{item.title?.[locale]||''}</strong>}
          <button type="button" disabled={i===0} onClick={()=>move(i,i-1)} aria-label={t('Lên','위로')}>↑</button>
          <button type="button" disabled={i===items.length-1} onClick={()=>move(i,i+1)} aria-label={t('Xuống','아래로')}>↓</button>
          {item.key&&<button type="button" title={t('Nhân bản','복제')} onClick={()=>{
            const values=[...items];values.splice(i+1,0,{...structuredClone(item),key:uid()});set(path,values);
          }}><Copy size={15}/>{t('Nhân bản','복제')}</button>}
          <button type="button" className="da-danger" onClick={()=>remove(item,i)} aria-label={t('Xóa','삭제')}><Trash2 size={15}/></button>
        </div>{timeline?<div {...panels.body(item.key)}>{render(path+'.'+i,item)}</div>:render(path+'.'+i,item)}
      </div>)}
      {timeline?<ActivityActions bottom panels={panels} keys={keys} add={add} disabled={busy}/>:!gallery&&items.length>1&&<button type="button" onClick={add}>+ {t('Thêm','추가')}</button>}
    </section>;
  }
  const pairList=(name:string,title:string)=>collection('document.dailyTour.'+name,title,pair,p=>bilingual(p,title,true));
  function prices(path:string){
    return <MarketFields value={get(path)} change={price=>set(path,price)}/>;
  }
  function profit(v:Data){
    const amount=v.mode==='included'?0:v.mode==='quote-required'?null:v.price.amount;
    return <output>{t('Lợi nhuận đơn vị','단위 이익')} <b>{money(v.cost==null||amount==null?null:amount-v.cost)}</b></output>
  }
  async function save(publication:string,partial=false){
    if(busy)return;
    const next=partial&&id?mergeTab(baseline,record,tab):structuredClone(record);
    const d=next.document,dt=d.dailyTour,problems:string[]=[];
    if(!d.destination)problems.push('destination');
    if(partial&&tab===6&&['tiers','pickupZones'].some(k=>tour[k].some((v:Data)=>!dt[k].some((old:Data)=>old.key===v.key)))){
      setNotice(t('Lưu nhóm khách và vùng đón mới trước, hoặc chọn Lưu tất cả.','추가한 고객 유형이나 픽업 지역을 먼저 저장하거나 전체 저장하세요.'));return;
    }
    if(dt.startTime&&dt.endTime&&dt.endTime<=dt.startTime)problems.push('endTime');
    if(dt.validFrom&&dt.validUntil&&dt.validUntil<dt.validFrom)problems.push('validUntil');
    dt.itinerary.forEach((_:Data,i:number)=>{
      const limits=activityWindow(dt.itinerary,i);
      if(limits.startError)problems.push('itinerary.'+i+'.time');
      if(limits.endError)problems.push('itinerary.'+i+'.endTime');
    });
    dt.tiers.forEach((x:Data,i:number)=>{if(x.max<x.min||x.max<1)problems.push('tiers.'+i+'.max')});
    const required=(v:Data,k:string)=>{for(const lang of ['ko','vi'])if(!v?.[lang]?.trim())problems.push(k+'.'+lang)};
    if(publication==='published'){
      for(const k of ['name','summary','overview'])required(d[k],k);
      if(!d.coverId)problems.push('coverId');
      if(dt.format?.ko||dt.format?.vi)required(dt.format,'format');
      if(dt.meal?.ko||dt.meal?.vi)required(dt.meal,'meal');
      if(!dt.durationMinutes)problems.push('durationMinutes');
      d.gallery.forEach((a:Data,i:number)=>{required(a.alt,'gallery.'+i+'.alt');if(!a.rightsProof?.trim())problems.push('gallery.'+i+'.rightsProof')});
      if(!dt.tiers.some((v:Data)=>v.active&&v.role==='adult'&&v.min>=1))problems.push('tiers');
      for(const key of ['tiers','pickupZones','itinerary','policies','faq','includes','excludes','highlights']){
        dt[key].forEach((a:Data,i:number)=>{
          if(a.active===false)return;
          const p=key+'.'+i;
          if(a.location?.ko||a.location?.vi)required(a.location,p+'.location');
          if('ko' in a){required(a,p);return}
          for(const f of ['title','description','policy','question','answer'])if(f in a)required(a[f],p+'.'+f);
          if(a.price&&(key==='tiers'&&a.role!=='infant'||a.mode==='fixed')&&a.price.amount==null)problems.push(p+'.price.amount');
        })
      }
    }
    if(problems.length){setError(null);setIssues(problems);setTab(issueTab(problems[0]));setNotice(t('Hoàn thiện các mục được đánh dấu.','표시된 항목을 확인하세요.'));return}
    setBusy(true);setError(null);setIssues([]);setNotice('');
    try{
      const {data}=await api.write<Data>(root,'daily_tour',{...next,publication});
      client.setQueryData(['daily-tour',data.id],data);
      void client.invalidateQueries({queryKey:['daily-tours']});
      setBaseline(data);
      setRecord(partial&&id?mergeTab({...record,revision:data.revision},data,tab):data);
      setNotice(t('Đã lưu','저장 완료')+' · '+(partial&&id?tabs[tab]:data.document.name[locale]));
      if(!id)navigate(home+'/'+data.id,{replace:true});
    }catch(e){
      setError(e);
      if(e instanceof AdminError&&e.fields.length){
        const paths=e.fields.map(f=>f.path);setIssues(paths);setTab(issueTab(paths[0]));
        setNotice(paths.includes('contentLength')?t('Nội dung quá dài. Rút gọn văn bản hoặc số ảnh gắn vào lịch trình.','내용이 너무 깁니다. 일정의 설명이나 사진 수를 줄여 주세요.'):t('Kiểm tra mục đã đánh dấu.','표시된 항목을 확인하세요.'));
      }
    }finally{setBusy(false)}
  }
  const tabs=[t('Thông tin chung','기본 정보'),t('Hình ảnh','사진'),t('Lịch trình','일정'),t('Nhóm khách & giá','요금'),t('Đưa đón','픽업'),t('Chính sách','이용 안내'),t('Nội bộ','내부 정보'),t('Xuất bản','공개')];
  if(source&&(query.isPending||(!query.error&&!initialized.current)))return <p>{t('Đang tải…','불러오는 중…')}</p>;
  if(source&&query.error&&!query.data)return <ErrorMessage error={query.error}/>;
  const summary=<div className="da-summary">
    {doc.coverId&&<img src={media(doc.coverId)} alt=""/>}
    <div><strong>{doc.name.ko}</strong><p>{doc.name.vi}</p>
      <small>{locationName(doc.destination,locale)} · {tour.durationMinutes||'—'} {t('phút','분')} · {doc.gallery.length} {t('ảnh','사진')} · {tour.itinerary.length} {t('hoạt động','일정')}</small>
    </div><span className={'da-pill '+record.publication}>{labels[record.publication]}</span>
  </div>;
  return <MediaScope.Provider value={{destination:doc.destination,category:'daily-tours',ids:doc.gallery.map((x:Data)=>x.id)}}><div className="daily-admin">
    <header><div><Link to={home}>← Daily Tour</Link>
      <h1>{doc.name[locale]||t('Daily Tour mới','새 데일리 투어')}</h1>
      <small role="status">{labels[record.publication]} · {labels[record.salesStatus]} · {dirty?t('Có thay đổi chưa lưu','저장되지 않은 변경사항'):t('Đã lưu','저장됨')}</small>
    </div><div className="daily-actions">
      {id&&<a href={preview(id,locale)} target="_blank" rel="noreferrer"><Eye size={16}/>{dirty?t('Xem bản đã lưu','저장본 보기'):t('Xem trước','미리보기')}</a>}
      {id&&<button disabled={busy||!dirty} onClick={()=>void save(record.publication,true)}>{t('Lưu tab','탭 저장')}</button>}
      <button className="da-primary" disabled={busy||(!dirty&&!!id)} onClick={()=>void save(record.publication)}><Save size={16}/>{busy?'…':t('Lưu tất cả','전체 저장')}</button>
    </div></header>
    {!!error&&<ErrorMessage error={error}/>}
    {notice&&<p className="da-notice" role="status">{notice}</p>}
    <div className="da-workspace">
      <nav aria-label={t('Nhóm quản trị','관리 항목')}>{tabs.map((label,i)=>{
        const Icon=[FileText,Images,Route,Wallet,CarFront,ListChecks,Lock,Globe][i];
        return <button key={i} aria-pressed={tab===i} onClick={()=>{setTab(i);setNotice('');requestAnimationFrame(()=>window.document.querySelector('.daily-panel')?.scrollIntoView({block:'start'}))}}><Icon size={17}/>{label}{issues.some(k=>issueTab(k)===i)&&<em>!</em>}</button>
      })}</nav>
      <fieldset disabled={busy} className="daily-panel"><h2>{tabs[tab]}</h2>
      {issues.includes('coverId')&&tab===1&&<p role="alert">{t('Hãy chọn ảnh bìa.','대표 사진을 선택하세요.')}</p>}
      {issues.includes('tiers')&&tab===3&&<p role="alert">{t('Cần nhóm người lớn đang sử dụng với tối thiểu 1 khách.','성인 최소 1명인 활성 요금이 필요합니다.')}</p>}
      {[3,4,6,7].includes(tab)&&<Calculator tour={tour}/>}
    {tab===0&&<>{bilingual('document.name',t('Tên sản phẩm','상품명'))}{field('document.destination',t('Điểm đến','지역'),'text',[['',t('Chọn điểm đến','지역 선택')],...(destinations.data?.items.map(x=>[x.id,locationName(x.id,locale)] as [string,string])??[])])}
      {bilingual('document.summary',t('Tóm tắt','요약'),true)}{bilingual('document.overview',t('Giới thiệu','소개'),true)}<div className="daily-pair">{field('document.dailyTour.durationMinutes',t('Thời lượng (phút)','소요 시간 (분)'),'number')}{field('document.dailyTour.startTime',t('Bắt đầu','시작'),'time')}{field('document.dailyTour.endTime',t('Kết thúc','종료'),'time')}</div>{pairList('highlights',t('Điểm nổi bật','주요 특징'))}{bilingual('document.dailyTour.format',t('Loại tour','투어 유형'))}{bilingual('document.dailyTour.meal',t('Bữa ăn','식사'))}</>}
    {tab===1&&<>
      <LibraryButton disabled={busy} choose={items=>choosePhotos(items)}/>
      {collection('document.gallery',t('Album ảnh','사진 앨범'),pair,(p,a)=><div className="da-media">
        <div><img src={media(a.id)} alt={a.alt[locale]}/><button type="button" aria-pressed={a.id===doc.coverId} onClick={()=>set('document.coverId',a.id)}>{a.id===doc.coverId?t('✓ Ảnh bìa','✓ 대표 사진'):t('Đặt làm ảnh bìa','대표 사진 설정')}</button></div>
        <div>{bilingual(p+'.alt',t('Mô tả ảnh','대체 텍스트'))}{bilingual(p+'.caption',t('Chú thích','캡션'))}{field(p+'.rightsProof',t('Bằng chứng quyền sử dụng','사용 권한 근거'),'textarea')}</div>
      </div>)}</>}
    {tab===2&&<>
      <div className="da-section"><strong>{formatClock(tour.startTime||'')} – {formatClock(tour.endTime||'')} · {tour.durationMinutes||'—'} {t('phút','분')}</strong>
        <button type="button" onClick={()=>{const next=structuredClone(tour);syncTime(next);set('document.dailyTour',next)}}>{t('Tính lại thời lượng','소요 시간 계산')}</button>
      </div>
      {collection('document.dailyTour.itinerary',t('Hoạt động','활동'),()=>({key:uid(),time:'',endTime:'',timeLabel:pair(),location:pair(),title:pair(),description:pair(),assetId:''}),(p,item)=>{
        const selected=refs(item);
        return <>
          <div className="daily-pair">{field(p+'.time',t('Bắt đầu','시작'),'time')}{field(p+'.endTime',t('Kết thúc','종료'),'time')}</div>
          {bilingual(p+'.timeLabel',t('Nhãn giờ tùy chọn','시간 설명'))}
          {bilingual(p+'.title',t('Tên hoạt động','활동 이름'))}
          {bilingual(p+'.location',t('Địa điểm','장소'))}
          {bilingual(p+'.description',t('Mô tả','설명'),true)}
          <ActivityPhotos ids={selected} src={media} disabled={busy} onChange={values=>set(p,{...item,assetId:values[0]||'',extraAssetIds:values.slice(1)})}/>
          <strong>{t('Chọn ảnh theo thứ tự hiển thị','표시 순서대로 사진 선택')}</strong>
          <div className="da-picker"><LibraryButton disabled={busy} choose={items=>{
            choosePhotos(items);
            const values=[...new Set([...selected,...items.map(x=>x.id)])];
            set(p,{...item,assetId:values[0]||'',extraAssetIds:values.slice(1)});
          }}/>{doc.gallery.map((a:Data,i:number)=>{
            const index=selected.indexOf(a.id);
            return <button type="button" key={a.id} aria-pressed={index>=0} onClick={()=>{
              const values=index>=0?selected.filter(v=>v!==a.id):[...selected,a.id];
              set(p,{...item,assetId:values[0]||'',extraAssetIds:values.slice(1)});
            }}><img src={media(a.id)} alt={a.alt[locale]||String(i+1)}/>{index>=0&&<span>{index+1}</span>}</button>
          })}{!doc.gallery.length&&<button onClick={()=>setTab(1)}>{t('Thêm ảnh vào album','앨범에 사진 추가')}</button>}</div>
          {fieldError(p+'.assetId')&&<small role="alert">{t('Lưu album và lịch trình cùng nhau.','앨범과 일정을 함께 저장하세요.')}</small>}
        </>
      })}
    </>}
    {tab===3&&<><Link to="/settings/currency">{t('Tỷ giá chung','공통 환율')}</Link><div className="daily-pair">{field('document.dailyTour.maxGuests',t('Số khách tối đa','최대 인원'),'number')}{field('document.dailyTour.validFrom',t('Hiệu lực từ','시작일'),'date')}{field('document.dailyTour.validUntil',t('Hiệu lực đến','종료일'),'date')}</div><fieldset><legend>{t('Ngày khởi hành trong tuần','출발 요일')}</legend>{[0,1,2,3,4,5,6].map(day=><label key={day}><input type="checkbox" checked={tour.weekdays.includes(day)} onChange={e=>set('document.dailyTour.weekdays',e.target.checked?[...tour.weekdays,day].sort():tour.weekdays.filter((v:number)=>v!==day))}/>{locale==='ko'?['일','월','화','수','목','금','토'][day]:['CN','T2','T3','T4','T5','T6','T7'][day]}</label>)}</fieldset>
      {collection('document.dailyTour.tiers',t('Nhóm khách & giá','고객 유형 및 요금'),()=>({key:uid(),role:'adult',title:pair(),policy:pair(),min:1,max:20,active:true,price:price(),cost:null,supplier:''}),(p)=><>{bilingual(p+'.title',t('Tên nhóm','유형 이름'))}{field(p+'.role',t('Loại khách','고객 구분'),'text',[['adult',t('Người lớn','성인')],['child',t('Trẻ em','아동')],['infant',t('Em bé','유아')]])}{bilingual(p+'.policy',t('Điều kiện tuổi / chiều cao','연령 / 신장 조건'))}<div className="daily-pair">{field(p+'.min',t('Tối thiểu','최소'),'number')}{field(p+'.max',t('Tối đa','최대'),'number')}{field(p+'.active',t('Đang sử dụng','사용 중'),'checkbox')}</div>{prices(p+'.price')}{field(p+'.cost',t('Giá vốn VND','원가 VND'),'number')}{profit(get(p))}</>)}</>}
    {tab===4&&<>{field('document.dailyTour.transferEnabled',t('Có đưa đón','픽업 제공'),'checkbox')}{field('document.dailyTour.hotelEnabled',t('Cho nhập khách sạn','호텔 입력'),'checkbox')}{field('document.dailyTour.notesEnabled',t('Cho nhập ghi chú','요청 사항 입력'),'checkbox')}{bilingual('document.dailyTour.transferNote',t('Hướng dẫn đưa đón','픽업 안내'),true)}
      {collection('document.dailyTour.pickupZones',t('Khu vực đón','픽업 지역'),()=>({key:uid(),title:pair(),note:pair(),mode:'included',unit:'booking',price:price(),cost:null}),(p)=><>{bilingual(p+'.title',t('Khu vực','지역'))}{bilingual(p+'.note',t('Ghi chú','안내'))}{field(p+'.mode',t('Phụ phí','추가 요금'),'text',[['included',t('Bao gồm','포함')],['fixed',t('Cố định','고정 요금')],['quote-required',t('Cần tư vấn','상담 필요')]])}{get(p+'.mode')==='fixed'&&<>{field(p+'.unit',t('Đơn vị','단위'),'text',[['booking',t('Mỗi lượt đặt','예약당')],['guest',t('Mỗi khách','인당')]])}{prices(p+'.price')}{field(p+'.cost',t('Giá vốn VND','원가 VND'),'number')}{profit(get(p))}</>}</>)}</>}
    {tab===5&&<>{pairList('includes',t('Bao gồm','포함'))}{pairList('excludes',t('Không bao gồm','불포함'))}{collection('document.dailyTour.policies',t('Chính sách','정책'),()=>({key:uid(),title:pair(),description:pair()}),p=><>{bilingual(p+'.title',t('Tiêu đề','제목'))}{bilingual(p+'.description',t('Nội dung','내용'),true)}</>)}{collection('document.dailyTour.faq','FAQ',()=>({key:uid(),question:pair(),answer:pair()}),p=><>{bilingual(p+'.question',t('Câu hỏi','질문'))}{bilingual(p+'.answer',t('Trả lời','답변'),true)}</>)}</>}
    {tab===6&&<>{tour.tiers.map((v:Data,i:number)=><fieldset key={v.key}><legend>{v.title[locale]}</legend>{field('document.dailyTour.tiers.'+i+'.supplier',t('Nhà cung cấp','공급업체'))}{field('document.dailyTour.tiers.'+i+'.cost',t('Giá vốn VND','원가 VND'),'number')}{profit(v)}</fieldset>)}{tour.pickupZones.map((v:Data,i:number)=><fieldset key={v.key}><legend>{v.title[locale]}</legend>{field('document.dailyTour.pickupZones.'+i+'.cost',t('Giá vốn phụ phí VND','픽업 원가 VND'),'number')}{profit(v)}</fieldset>)}{field('document.internalNotes',t('Ghi chú nội bộ','내부 메모'),'textarea')}</>}
    {tab===7&&<>{summary}{field('salesStatus',t('Trạng thái bán hàng','판매 상태'),'text',[['open',t('Mở bán','판매 중')],['inquiry',t('Nhận tư vấn','상담 가능')],['closed',t('Đóng bán','판매 종료')]])}<fieldset><legend>{t('Vị trí hiển thị','노출 위치')}</legend>{['marketplace','destination'].map(p=><label key={p}><input type="checkbox" checked={doc.placements.includes(p)} onChange={e=>set('document.placements',e.target.checked?[...doc.placements,p]:doc.placements.filter((v:string)=>v!==p))}/>{p==='marketplace'?'Marketplace':t('Điểm đến','지역')}</label>)}</fieldset><div className="daily-actions"><button onClick={()=>void save('published')}>{t('Kiểm tra & xuất bản','검증 및 공개')}</button><button disabled={record.publication!=='published'} onClick={()=>{if(window.confirm(t('Ẩn tour khỏi Customer?','상품을 숨길까요?')))void save('unpublished')}}>{t('Ẩn sản phẩm','상품 숨기기')}</button></div></>}
    </fieldset></div>
  </div></MediaScope.Provider>;
}
