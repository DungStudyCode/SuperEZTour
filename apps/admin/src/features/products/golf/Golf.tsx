import {MarketFields,type Market} from '../MarketPricing';
import {ArrowLeft,ArrowRight,Car,ChevronDown,ChevronRight,CheckCircle2,Club,CloudUpload,Copy,Eye,EyeOff,FileText,Flag,Footprints,Globe,House,Images,Info,LayoutGrid,LockKeyhole,MapPin,Maximize2,Moon,Pencil,Plus,RefreshCw,Save,Search,Shirt,ShoppingBag,ShowerHead,Star,Tags,Trash2,Utensils,X} from 'lucide-react';
import CourseMap from './CourseMap';
import {useEffect,useState,useRef} from 'react';
import {Link,useNavigate,useLocation} from 'react-router-dom';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useLocale} from '../../../app/locale';
import {useSession} from '../../../app/session';
import {ErrorMessage,Heading,StateView} from '../../../ui/components';
import {useCatalogDestinations} from '../drafts';
import {uploadMediaFile} from '../media/uploadService';
import {AdminError} from '../../../api/client';
import './golf.css';

type Pair={ko:string;vi:string};
type Pin={lat:number;lng:number};
type Photo={id:string;key:string;alt:Pair};
type Amenity={key:string;title:Pair;description:Pair;assetIds:string[]};
type Deal={market?:Market;key:string;title:Pair;description:Pair;conditions:Pair;active:boolean;hotelTransfer:boolean;
 price:{amount:number|null};cost:number|null;supplier:string;includes:Pair[];excludes:Pair[]};
type Doc={destination:string;name:Pair;summary:Pair;overview:Pair;gallery:Photo[];coverId:string;placements:string[];
 course:{facts:{holes:number|null;par:number|null;terrain:Pair;designer:string;lengthMeters:number|null;openedYear:number|null;nightGolf:boolean};
 location:{address:Pair;locationNote:Pair;mapsQuery:string;pin:Pin|null};facilities:Amenity[];packages:Deal[];
 commonExclusions:Pair[];servicePolicy:{title:Pair;description:Pair}[]}};
type Status='draft'|'published'|'unpublished';
type RecordData={id?:string;slug?:string;publication:Status;revision?:number;document:Doc};
type Row={id:string;revision:number;name:Pair;publication:Status;destination:string;coverId:string;holes:number;par:number;packages:number;minimum:number};
const path='/catalog/golf',home='/products/golf',img=(id:string)=>'/api/v1/admin/catalog/media/'+id;
const pair=(vi='',ko='')=>({vi,ko});
const presets=[
 ['clubhouse','Clubhouse','클럽하우스'],['restaurant','Nhà hàng','레스토랑'],['locker','Phòng thay đồ','라커룸'],
 ['practice','Sân tập','드라이빙 레인지'],['proshop','Pro Shop','프로숍'],['shower','Phòng tắm','샤워실'],
 ['night','Golf ban đêm','야간 골프'],['clubs','Thuê gậy','클럽 대여'],['shoes','Thuê giày','골프화 대여'],['transfer','Đưa đón khách sạn','호텔 픽업']];
const uid=()=> 'g-'+crypto.randomUUID();
const fresh=():RecordData=>({publication:'draft',document:{destination:'',name:pair(),summary:pair(),overview:pair(),gallery:[],coverId:'',placements:['marketplace','destination'],
 course:{facts:{holes:null,par:null,terrain:pair(),designer:'',lengthMeters:null,openedYear:null,nightGolf:false},location:{address:pair(),locationNote:pair(),pin:null,mapsQuery:''},
 facilities:[],packages:[],commonExclusions:[],servicePolicy:[]}}});
const currency=(n:number|null)=>n==null?'—':n.toLocaleString('vi-VN')+' ₫';
const statusNames={draft:pair('Bản nháp','초안'),published:pair('Công khai','공개'),unpublished:pair('Đã ẩn','비공개')};
const preview=(id:string,l:string)=>'/marketplace/admin-preview/golf/'+id+'?lang='+l;
const locationNames:Record<string,Pair>={'da-nang':pair('Đà Nẵng','다낭'),'ha-noi':pair('Hà Nội','하노이'),'phu-quoc':pair('Phú Quốc','푸꾸옥'),'ha-long':pair('Hạ Long','하롱'),'nha-trang':pair('Nha Trang','나트랑'),'da-lat':pair('Đà Lạt','달랏'),'ho-chi-minh':pair('Hồ Chí Minh','호찌민'),hue:pair('Huế','후에'),'ninh-binh':pair('Ninh Bình','닌빈'),'sa-pa':pair('Sa Pa','사파')};
function Destinations(){
 const {locale}=useLocale(),result=useCatalogDestinations();
 return <>{result.data?.items.map(({id})=><option key={id} value={id}>{locationNames[id]?.[locale]||id}</option>)}</>
}
function StatusOptions(){const {locale}=useLocale();return <>{Object.entries(statusNames).map(([id,name])=><option key={id} value={id}>{name[locale]}</option>)}</>}

export function GolfList(){
 const {api}=useSession(),{locale:l,t}=useLocale(),go=useNavigate();
 const [q,query]=useState(''),[dest,filter]=useState(''),[status,set]=useState(''),[busy,lock]=useState(false),[error,report]=useState<unknown>();
 const data=useQuery({queryKey:['golf',l],queryFn:({signal})=>api.get<{items:Row[]}>(path,'golf',signal)});
 const items=data.data?.items.filter(x=>(!dest||x.destination===dest)&&(!status||status===x.publication)&&
   (x.name.vi+' '+x.name.ko).toLowerCase().includes(q.trim().toLowerCase()))||[];
 async function apply(row:Row,copy:boolean){
   if(!copy&&!confirm(t('Ẩn sân này khỏi website?','이 상품을 숨길까요?')))return;
   lock(true);report(null);
   try{
     const x=await api.get<RecordData>(path+'/'+row.id,'golf');
     if(x.revision!==row.revision){await data.refetch();throw new Error('STALE_REVISION')}
     if(copy){
       for(const p of x.document.course.packages)if(p.market)p.market.version=0;
       x.id=undefined;x.revision=undefined;x.publication='draft';
       const n=x.document.name;x.document.name=pair(n.vi+' (bản sao)',n.ko+' (복사본)');
     }else x.publication='unpublished';
     const result=await api.write<RecordData>(path,'golf',x);
     await data.refetch();if(copy)go(home+'/'+result.data.id);
   }catch(e){report(e)}finally{lock(false)}
 }
 return <div className="ag ag-list">
 <Heading title={t('Quản lý Golf','골프 관리')} subtitle={t('Quản lý sân, gói dịch vụ và giá bán theo golfer.','골프장과 패키지, 1인 요금을 관리하세요.')} action={<Link className="ag-save" to={home+'/new'}><Plus size={18}/>{t('Thêm sân Golf','골프장 추가')}</Link>}/>
 <Link to="/settings/currency">{t("Cài đặt tỷ giá","환율 설정")}</Link>
 <section>
 <div className="ag-toolbar">
 <div className="g3-search"><Search size={17}/><input type="search" aria-label={t('Tìm sân','골프장 검색')} placeholder={t('Tìm tên sân bằng tiếng Việt hoặc tiếng Hàn','골프장 이름 검색')} value={q} onChange={e=>query(e.target.value)}/></div>
 <select value={dest} aria-label={t('Điểm đến','지역')} onChange={e=>filter(e.target.value)}><option value="">{t('Tất cả điểm đến','전체 지역')}</option><Destinations/></select>
 <button title={t('Làm mới','새로고침')} onClick={()=>void data.refetch()}><RefreshCw size={16}/></button></div>
 <div className="ag-filters">{['','published','draft','unpublished'].map(id=><button key={id} aria-pressed={status===id} onClick={()=>set(id)}>{id?statusNames[id as Status][l]:t('Tất cả','전체')} <span>{data.data?.items.filter(x=>!id||x.publication===id).length??0}</span></button>)}</div>
 {!!error&&<ErrorMessage error={error}/>}
 {data.isPending?<StateView kind="loading"/>:data.isError?<div className="ag-empty"><ErrorMessage error={data.error}/><button onClick={()=>void data.refetch()}>{t('Thử lại','다시 시도')}</button></div>:!items.length?
 <div className="ag-empty"><Flag size={32}/><h3>{t('Không tìm thấy sân Golf','검색 결과가 없습니다')}</h3><button onClick={()=>{set('');query('');filter('')}}>{t('Xóa bộ lọc','필터 초기화')}</button></div>:
 <div className="scroll-table"><table><thead><tr>{[t('Sân Golf','골프장'),t('Thông số','코스'),t('Gói dịch vụ','패키지'),t('Giá từ / golfer','1인 최저가'),t('Trạng thái','상태'),t('Thao tác','작업')].map(v=><th key={v}>{v}</th>)}</tr></thead>
 <tbody>{items.map(x=><tr key={x.id}><td><Link className="ag-course" to={home+'/'+x.id}>{x.coverId?<img src={img(x.coverId)} alt=""/>:<Flag/>}<div><b>{x.name[l]||x.name.vi||x.name.ko||t('Chưa đặt tên','제목 없음')}</b><small><MapPin size={13}/>{locationNames[x.destination]?.[l]||x.destination}</small></div></Link></td>
 <td>{x.holes||'—'} {t('hố','홀')}<small>Par {x.par||'—'}</small></td><td>{x.packages}</td><td><strong>{currency(x.minimum)}</strong></td><td><span className={'ag-state '+x.publication}>{statusNames[x.publication][l]}</span></td>
 <td><div className="ag-tools"><Link to={home+'/'+x.id}><Pencil size={15}/>{t('Chỉnh sửa','수정')}</Link><a href={preview(x.id,l)} title={t('Xem trước','미리보기')} target="_blank" rel="noreferrer"><Eye size={17}/></a>
 <button title={t('Nhân bản','복제')} disabled={busy} onClick={()=>apply(x,true)}><Copy size={16}/></button>{x.publication==='published'&&<button title={t('Ẩn sản phẩm','숨기기')} disabled={busy} onClick={()=>apply(x,false)}><EyeOff size={16}/></button>}</div></td></tr>)}</tbody></table></div>}
 </section></div>
}
export function GolfEditor({id}:{id?:string}){
 const {api}=useSession();
 const data=useQuery({queryKey:['golf',id],enabled:!!id,queryFn:({signal})=>api.get<RecordData>(path+'/'+id,'golf',signal),refetchOnWindowFocus:false});
 if(id&&data.isPending)return <StateView kind="loading"/>;
 if(data.isError)return <ErrorMessage error={data.error}/>;
 return <Editor initial={data.data??fresh()}/>
}
function part(target:RecordData,source:RecordData,tab:number){
 const d=target.document,s=source.document;
 if(tab===0)Object.assign(d,{name:s.name,summary:s.summary,overview:s.overview,destination:s.destination,course:{...d.course,facts:s.course.facts,location:s.course.location}});
 if(tab===1)Object.assign(d,{coverId:s.coverId,gallery:s.gallery});
 if(tab===2){d.course.facilities=s.course.facilities;d.course.facts.nightGolf=s.course.facts.nightGolf}
 if(tab===3)d.course.packages=s.course.packages;
 if(tab===4){d.course.commonExclusions=s.course.commonExclusions;d.course.servicePolicy=s.course.servicePolicy}
 if(tab===5){target.publication=source.publication;d.placements=s.placements}
 return structuredClone(target);
}
function Editor({initial}:{initial:RecordData}){
 const {api}=useSession(),{locale:l,t}=useLocale(),go=useNavigate(),cache=useQueryClient();
 const location=useLocation();
 const [row,set]=useState(()=>structuredClone(initial)),[tab,step]=useState<number>(location.state?.tab??0),[busy,lock]=useState(false),[message,say]=useState(''),[error,report]=useState<unknown>();
 const [dirty,mark]=useState(false),[profits,calc]=useState<(number|null)[]>([]);
 const d=row.document,c=d.course,f=c.facts,loc=c.location;
 const tabs=[t('Thông tin chung','기본 정보'),t('Hình ảnh','사진'),t('Tiện ích','편의시설'),t('Gói dịch vụ & Giá','패키지·요금'),t('Chính sách','정책'),t('Xuất bản','게시')];
 const note=()=>{set({...row});mark(true);say('');report(null)};
 const [term,search]=useState(''),[pic,show]=useState<Photo>(),[drag,setDrag]=useState(false),[checked,check]=useState(false);
 const [geo,setGeo]=useState({name:d.name.vi||d.name.ko,address:loc.address.vi||loc.address.ko});
 const icons=[Info,Images,LayoutGrid,Tags,FileText,Globe];
 const amenityIcons=[House,Utensils,Shirt,Flag,ShoppingBag,ShowerHead,Moon,Club,Footprints,Car];
 const dialog=useRef<HTMLDialogElement>(null);
 const warn=t('Có thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?','저장되지 않은 변경 사항을 취소하고 나갈까요?');
 const live=row.publication==='published';
 const missing=(p:Pair)=>!p.vi.trim()||!p.ko.trim();
 const issues:[number,string][]=[];
 if(!d.destination||missing(d.name))issues.push([0,t('Tên sân và điểm đến','골프장명 및 지역')]);
 if(!f.holes||!f.par||missing(f.terrain))issues.push([0,t('Số hố, Par và địa hình','홀 수, 파, 지형')]);
 if(missing(d.overview)||missing(loc.address))issues.push([0,t('Giới thiệu và địa chỉ KO/VI','한국어 및 베트남어 소개와 주소')]);
 if(!d.coverId)issues.push([1,t('Ảnh đại diện','대표 이미지')]);
 const duplicate=(v:Amenity)=>c.facilities.some(a=>a!==v&&(['vi','ko'] as const).some(k=>a.title[k].trim()&&a.title[k].trim().toLowerCase()===v.title[k].trim().toLowerCase()));
 if(c.facilities.some(a=>missing(a.title)||duplicate(a)))issues.push([2,t('Tên tiện ích thiếu hoặc trùng','시설명 누락 또는 중복')]);
 if(!c.packages.some(p=>p.active)||c.packages.some(p=>p.active&&(!p.price.amount||(p.market?.method==="manual"&&!p.market.manualKrw)||missing(p.title)||[...p.includes,...p.excludes].some(missing))))issues.push([3,t('Gói hoạt động cần giá bán và nội dung KO/VI','활성 패키지 요금 및 번역')]);
 if(c.commonExclusions.some(missing)||c.servicePolicy.some(p=>missing(p.title)||missing(p.description)))issues.push([4,t('Nội dung chính sách KO/VI','정책 번역')]);
 useEffect(()=>{
   if(!dirty)return;
   const leave=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
   const click=(e:MouseEvent)=>{
     const a=(e.target as Element)?.closest('a');
     if(a&&a.target!=='_blank'&&!e.ctrlKey&&!e.metaKey&&!confirm(warn)){e.preventDefault();e.stopPropagation()}
   };
   window.addEventListener('beforeunload',leave);document.addEventListener('click',click,true);
   return ()=>{window.removeEventListener('beforeunload',leave);document.removeEventListener('click',click,true)};
 },[dirty,warn]);
 function change(i:number){step(i);document.querySelector('.ag')?.scrollIntoView({block:'start'})}
 const needed=t('Cần bổ sung trước khi công khai','게시 전에 입력하세요');
 function priceField(label:string,value:number|null,update:(n:number|null)=>void,required=false){
   const invalid=required&&!value||Number(value)>2147483647;
   return <label>{label}<div className="ag-money"><input inputMode="numeric" value={value==null?'':value.toLocaleString(l==='vi'?'vi-VN':'ko-KR')} placeholder="—" aria-invalid={invalid} onChange={e=>{const raw=e.target.value.replace(/\D/g,'').slice(0,10);update(raw?Number(raw):null);note()}}/><span>VND</span></div>
   {invalid&&<em>{value?t('Giá vượt giới hạn','요금 한도 초과'):needed}</em>}</label>
 }

 const signature=JSON.stringify(c.packages.map(p=>[p.price.amount,p.cost]));
 useEffect(()=>{
   if(tab!==3||!d.destination)return;
   const controller=new AbortController();
   calc([]);
   const timer=setTimeout(()=>api.write<{profits:(number|null)[]}>(path+'/calculate','golf',d,{signal:controller.signal}).then(r=>{if(!controller.signal.aborted)calc(r.data.profits)}).catch(e=>{if(!controller.signal.aborted)report(e)}),400);
   return ()=>{clearTimeout(timer);controller.abort()};
 },[signature,tab,d.destination]);
 const baseline=useRef(structuredClone(initial));
 const changedHere=JSON.stringify(part(structuredClone(baseline.current),row,tab))!==JSON.stringify(baseline.current);
 async function save(single=false){
   check(true);
   if(!single&&live&&issues.length){step(5);say(t('Bổ sung nội dung còn thiếu trước khi công khai.','필수 항목을 확인하세요.'));return}
   if((!single||tab===2)&&c.facilities.some(duplicate)){step(2);search('');say(t('Tiện ích bị trùng','중복된 시설'));return}
   lock(true);report(null);say('');
   try{
     const payload=single?part(structuredClone(baseline.current),row,tab):row;
     const {data}=await api.write<RecordData>(path,'golf',payload);
     let next=structuredClone(data);
     if(single)for(let i=0;i<6;i++){
       if(i!==tab&&JSON.stringify(part(structuredClone(baseline.current),row,i))!==JSON.stringify(baseline.current))next=part(next,row,i);
     }
     baseline.current=structuredClone(data);
     set(next);mark(JSON.stringify(next)!==JSON.stringify(data));say(t('Đã lưu sản phẩm','저장되었습니다'));
     cache.setQueryData(['golf',data.id],data);
     void cache.invalidateQueries({queryKey:['catalog-inventory']});
     if(!row.id)go(home+'/'+data.id,{replace:true,state:{tab}});
   }catch(e){report(e)}finally{lock(false)}
 }
 async function upload(files:FileList|null,index?:number){
   if(!files?.length||busy)return;
   lock(true);report(null);
   try{for(const file of Array.from(files)){
     if(index===undefined&&d.gallery.length>=30){say(t("Đã đủ 30 ảnh","사진은 최대 30장입니다"));break}
     const {id}=await uploadMediaFile(api,file,'image');
     if(d.gallery.some(a=>a.id===id))continue;
     const old=index===undefined?undefined:d.gallery[index];
     const photo={id,key:old?.key||uid(),alt:old?.alt||pair()};
     if(index===undefined)d.gallery.push(photo);else d.gallery[index]=photo;
     if(!d.coverId||d.coverId===old?.id)d.coverId=id;
     note();
   }}catch(e){report(e)}finally{lock(false)}
 }
 function bi(label:string,value:Pair,long=false,geoField=false,required=false){
   const Field=long?'textarea':'input';
   return <div className="ag-grid">{(['vi','ko'] as const).map(k=>{
     const invalid=required&&(checked||live)&&!value[k].trim();
     return <label key={k}><span>{label} <i>{k.toUpperCase()}</i></span><Field value={value[k]} aria-invalid={invalid} onChange={e=>{
       value[k]=e.target.value;note()
     }} onBlur={()=>{
       if(!geoField)return;
       const name=d.name.vi||d.name.ko,address=loc.address.vi||loc.address.ko;
       if(name!==geo.name||address!==geo.address){
         if(address!==geo.address){loc.pin=null;loc.mapsQuery=''}setGeo({name,address});note();
       }
     }}/>{invalid&&<em>{needed}</em>}</label>
   })}</div>
 }
 function amount(label:string,value:number|null,update:(v:number|null)=>void,max:number){
   const bad=value!==null&&(!Number.isInteger(value)||value<1||value>max)||label==='Par'&&!value&&(checked||live);
   return <label>{label}<input type="number" min={1} max={max} value={value??''} aria-invalid={bad} onChange={e=>{update(e.target.value===''?null:Number(e.target.value));note()}}/>{bad&&<em>{t('Nhập số nguyên','정수 입력')} 1–{max}</em>}</label>
 }
 function order<T>(array:T[],i:number,remove?:()=>void){
   function move(n:number){const [v]=array.splice(i,1);array.splice(i+n,0,v);note()}
   return <div className="ag-row ag-order"><button disabled={!i} onClick={()=>move(-1)} aria-label={t('Lên','위로')}><ArrowLeft size={15}/></button><button disabled={i===array.length-1} onClick={()=>move(1)} aria-label={t('Xuống','아래로')}><ArrowRight size={15}/></button>
   <button title={t('Xóa','삭제')} onClick={()=>{if(confirm(t('Xóa mục này?','이 항목을 삭제할까요?'))){array.splice(i,1);remove?.();note()}}}><Trash2 size={15}/></button></div>
 }
 function lines(label:string,values:Pair[]){
   return <div className="ag-grid">{(['vi','ko'] as const).map(k=><label key={k}>{label} · {k.toUpperCase()}<textarea placeholder={t('Mỗi dòng một mục','한 줄에 한 항목')} value={values.map(a=>a[k]).join('\n')} onChange={e=>{
     const rows=e.target.value.split('\n');
     while(values.length<rows.length)values.push(pair());
     values.forEach((v,i)=>v[k]=rows[i]??'');
     while(values.length>rows.length&&!values.at(-1)?.vi&&!values.at(-1)?.ko)values.pop();note()
   }}/></label>)}</div>
 }
 const min=Math.min(...c.packages.filter(p=>p.active&&p.price.amount).map(p=>p.price.amount!));
 const info=t('Thông tin chung','기본 정보'),policy=t('Nội dung','내용');
 return <div className="ag ag-editor">
 <div className="ag-head"><Link to={home} title={t('Danh sách Golf','목록')}><ArrowLeft size={19}/></Link>
 <h2>{d.name[l]||t('Thêm sân Golf','골프장 추가')}</h2>
 <span className={'ag-state '+row.publication}>{statusNames[row.publication][l]}</span>
 {row.id&&<a href={preview(row.id,l)} target="_blank" rel="noreferrer"><Eye size={16}/>{dirty?t('Xem bản đã lưu','저장본 미리보기'):t('Xem trước','미리보기')}</a>}</div>
 <nav>{tabs.map((x,i)=>{const Icon=icons[i];return <button key={x} aria-current={tab===i?'step':undefined} onClick={()=>change(i)}><Icon size={17}/>{x}</button>})}</nav>
 <fieldset disabled={busy}>
 {tab===0&&<div className="ag-overview">
 <div><section><h3><Flag/>{t('Hồ sơ sân Golf','골프장 정보')}</h3>{bi(t('Tên sân','골프장명'),d.name,false,true,true)}
 <div className="ag-grid"><label>{t('Điểm đến','지역')}<select aria-invalid={checked&&!d.destination} value={d.destination} onChange={e=>{d.destination=e.target.value;note()}}><option value="">{t('Chọn điểm đến','지역 선택')}</option><Destinations/></select>{checked&&!d.destination&&<em>{needed}</em>}</label>
 <div className="ag-grid"><label>{t('Số hố','홀 수')}<select aria-invalid={!f.holes&&(checked||live)} value={f.holes||''} onChange={e=>{f.holes=Number(e.target.value)||null;note()}}><option value="">—</option><option>9</option><option>18</option></select></label>
 {amount('Par',f.par,n=>f.par=n,200)}</div></div>
 {bi(t('Địa hình','지형'),f.terrain,false,false,true)}
 <div className="ag-grid">{amount(t('Chiều dài (m)','길이 (m)'),f.lengthMeters,n=>f.lengthMeters=n,50000)}{amount(t('Năm mở cửa','개장 연도'),f.openedYear,n=>f.openedYear=n,2200)}</div>
 <label>{t('Thiết kế sân','코스 설계')}<input value={f.designer} onChange={e=>{f.designer=e.target.value;note()}}/></label></section>
 <section><h3><FileText/>{t('Giới thiệu sân','코스 소개')}</h3>{bi(t('Tóm tắt','요약'),d.summary)}{bi(t('Giới thiệu','소개'),d.overview,true,false,true)}</section></div>
 <section><h3><MapPin/>{t('Vị trí & di chuyển','위치 및 교통')}</h3>
 {bi(t('Địa chỉ','주소'),loc.address,false,true,true)}
 <CourseMap pin={loc.pin} {...geo} onChange={(p,q)=>{loc.pin=p;loc.mapsQuery=q;note()}}/>
 {bi(t('Thông tin di chuyển','교통 안내'),loc.locationNote,true)}
 </section></div>}
 {tab===1&&<section><h3><Images/>{tabs[1]} · {d.gallery.length}/30</h3>
 <label className={'ag-drop '+(drag?'over':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);void upload(e.dataTransfer.files)}}>
 <CloudUpload size={27}/><b>{t('Kéo ảnh vào đây hoặc chọn từ máy','이미지를 끌어 놓거나 파일 선택')}</b><small>JPG · PNG · WebP</small>
 <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>{void upload(e.target.files);e.target.value=''}}/></label>
 <div className="ag-gallery">{d.gallery.map((a,i)=><article className={d.coverId===a.id?'cover':''} key={a.id} draggable={!busy}
 onDragStart={e=>{e.dataTransfer.setData('application/x-golf-photo',a.id);e.dataTransfer.effectAllowed='move'}}
 onDragOver={e=>{if(!busy&&e.dataTransfer.types.includes('application/x-golf-photo'))e.preventDefault()}}
 onDrop={e=>{
   e.preventDefault();
   const source=d.gallery.findIndex(photo=>photo.id===e.dataTransfer.getData('application/x-golf-photo'));
   if(!busy&&source!==-1&&source!==i){const [photo]=d.gallery.splice(source,1);d.gallery.splice(i,0,photo);note()}
 }}>
 <button className="ag-picture" title={t('Xem ảnh','사진 보기')} onClick={()=>{show(a);dialog.current?.showModal()}}><img draggable={false} src={img(a.id)} alt={a.alt[l]}/><span>{i+1}</span><Maximize2 size={18}/></button>
 <div className="ag-row"><button aria-pressed={d.coverId===a.id} onClick={()=>{d.coverId=a.id;note()}}><Star size={14}/>{t('Ảnh bìa','대표')}</button>
 {order(d.gallery,i,()=>{if(d.coverId===a.id)d.coverId=d.gallery[0]?.id||'';for(const v of c.facilities)v.assetIds=v.assetIds.filter(k=>k!==a.key)})}</div>
 <details><summary>{t('Mô tả & thay ảnh','설명 및 교체')}</summary>{bi(t('Mô tả ảnh','사진 설명'),a.alt)}
 <label>{t('Thay ảnh','사진 교체')}<input type="file" accept="image/*" onChange={e=>void upload(e.target.files,i)}/></label></details></article>)}</div>
 <dialog ref={dialog} aria-label={t('Xem ảnh','사진 보기')} onClick={()=>dialog.current?.close()}><button aria-label={t('Đóng','닫기')}><X/></button>{pic&&<img src={img(pic.id)} alt={pic.alt[l]}/>}</dialog></section>}
 {tab===2&&<section><h3><LayoutGrid/>{tabs[2]} · {c.facilities.length}</h3><div className="ag-toolbar">
 <div className="g3-search"><Search size={16}/><input type="search" placeholder={t('Tìm tiện ích','시설 검색')} value={term} onChange={e=>search(e.target.value)}/></div>
 <button onClick={()=>{search('');c.facilities.unshift({key:uid(),title:pair(),description:pair(),assetIds:[]});note()}}><Plus size={16}/>{t('Thêm tiện ích','시설 추가')}</button></div>
 <div className="ag-presets">{presets.map(([key,vi,ko],i)=>{
   if(!(vi+ko).toLowerCase().includes(term.toLowerCase()))return null;
   const Icon=amenityIcons[i];return <label key={key}><Icon size={20}/>{t(vi,ko)}<input type="checkbox" checked={c.facilities.some(a=>a.key===key)} onChange={e=>{
   if(e.target.checked)c.facilities.push({key,title:pair(vi,ko),description:pair(),assetIds:[]});
   else c.facilities=c.facilities.filter(a=>a.key!==key);
   if(key==='night')f.nightGolf=e.target.checked;note()
 }}/></label>})}</div>
 {c.facilities.map((v,i)=>{if(!(v.title.vi+v.title.ko).toLowerCase().includes(term.toLowerCase()))return null;
 const photo=d.gallery.find(a=>a.key===v.assetIds[0]);return <article key={v.key} className="ag-fac"><div className="ag-row">{photo&&<img src={img(photo.id)} alt=""/>}<b>{i+1}. {v.title[l]||t('Tiện ích mới','새 시설')}</b>{order(c.facilities,i,()=>{if(v.key==='night')f.nightGolf=false})}</div>
 {bi(t('Tiện ích','시설명'),v.title,false,false,true)}{duplicate(v)&&<em>{t('Tên tiện ích đã tồn tại','중복된 시설명')}</em>}{bi(policy,v.description)}
 <label>{t('Ảnh','사진')}<select value={v.assetIds[0]||''} onChange={e=>{v.assetIds=e.target.value?[e.target.value]:[];note()}}><option value="">—</option>{d.gallery.map((a,j)=><option value={a.key} key={a.id}>{j+1}. {a.alt[l]}</option>)}</select></label></article>})}
 </section>}
 {tab===3&&<section><h3><Tags/>{tabs[3]} · {c.packages.length}</h3>
 {c.packages.map((p,i)=><details className="ag-deal" key={p.key} open={i===0||!initial.document.course.packages.some(v=>v.key===p.key)}><summary>
 <b>{i+1}. {p.title[l]||t('Gói mới','새 패키지')}</b><span className={'ag-state '+(p.active?'published':'')}>{p.active?t('Hoạt động','사용'):t('Đã ẩn','숨김')}</span><strong>{currency(p.price.amount)}</strong><ChevronDown size={17}/></summary>
 <article><div className="ag-row"><label><input type="checkbox" checked={p.active} onChange={e=>{p.active=e.target.checked;note()}}/>{t('Hoạt động','사용')}</label>
 <label><input type="checkbox" checked={p.hotelTransfer} onChange={e=>{p.hotelTransfer=e.target.checked;note()}}/>{t('Đưa đón','픽업')}</label>
 <button onClick={()=>{const clone=structuredClone(p);clone.key=uid();if(clone.market)clone.market.version=0;clone.active=false;clone.title=pair(p.title.vi+' (bản sao)',p.title.ko+' (복사본)');c.packages.splice(i+1,0,clone);note()}}><Copy size={15}/>{t('Nhân bản','복제')}</button>{order(c.packages,i)}</div>
 {bi(t('Tên gói','패키지명'),p.title,false,false,p.active)}{bi(t('Mô tả','설명'),p.description)}
 <div className="ag-finance"><b><LockKeyhole size={15}/>{t('Tài chính theo golfer · Chỉ nội bộ xem giá vốn và lợi nhuận','1인 요금 · 원가 및 이익은 내부 전용')}</b>
 <div className="ag-grid">{priceField(t('Giá bán VNĐ','판매가 VND'),p.price.amount,n=>p.price.amount=n,p.active)}
 {priceField(t('Giá vốn VNĐ','원가 VND'),p.cost,n=>p.cost=n)}
 <label>{t('Nhà cung cấp nội bộ','공급사')}<input value={p.supplier} onChange={e=>{p.supplier=e.target.value;note()}}/></label>
 <label>{t('Lợi nhuận gộp','매출 총이익')}<output className={(profits[i]??0)<0?'loss':''}>{currency(profits[i])}</output></label></div>
 <MarketFields amount={p.price.amount} cost={p.cost} value={p.market??{method:"manual",manualKrw:null,version:0}} change={v=>{p.market=v;note()}}/></div>
 {lines(t('Bao gồm','포함'),p.includes)}{lines(t('Không bao gồm','불포함'),p.excludes)}
 {bi(t('Điều kiện riêng','개별 조건'),p.conditions,true)}</article></details>)}
 <button onClick={()=>{c.packages.push({market:{method:"manual",manualKrw:null,version:0},key:uid(),active:true,hotelTransfer:false,title:pair(),description:pair(),price:{amount:null},cost:null,supplier:'',includes:[],excludes:[],conditions:pair()});note()}}><Plus size={16}/>{t('Thêm gói','패키지 추가')}</button></section>}
 {tab===4&&<section><h3><FileText/>{tabs[4]}</h3>{lines(t('Không bao gồm chung','공통 불포함'),c.commonExclusions)}
 {c.servicePolicy.map((p,i)=><article key={i}><div className="ag-row"><b>{i+1}. {p.title[l]}</b>{order(c.servicePolicy,i)}</div>{bi(t('Tiêu đề','제목'),p.title,false,false,true)}{bi(policy,p.description,true,false,true)}</article>)}
 <div className="ag-row">{[pair('Điều kiện sử dụng','이용 조건'),pair('Đổi lịch và hủy','변경 및 취소'),pair('Lưu ý','유의사항')].map(label=>
 <button key={label.vi} onClick={()=>{c.servicePolicy.push({title:label,description:pair()});note()}}><Plus size={15}/>{label[l]}</button>)}</div></section>}
 {tab===5&&<div className="ag-overview"><section><h3><Globe/>{t('Tổng quan sản phẩm','상품 요약')}</h3>
 {d.coverId&&<img className="ag-photo" src={img(d.coverId)} alt=""/>}<h2>{d.name[l]}</h2>
 <p>{locationNames[d.destination]?.[l]||d.destination} · {f.holes||'—'} {t('hố','홀')} · Par {f.par||'—'} · {f.terrain[l]}</p>
 <p>{c.facilities.length} {tabs[2]} · {c.packages.filter(p=>p.active).length} {t('gói hoạt động','활성 패키지')} · <b>{currency(Number.isFinite(min)?min:null)}</b></p>
 {c.packages.filter(p=>p.active).map(p=><div key={p.key} className="ag-summary">{p.title[l]}<b>{currency(p.price.amount)}</b></div>)}
 </section><section><h3><CheckCircle2/>{t('Kiểm tra trước khi xuất bản','게시 전 확인')}</h3>
 {issues.length?issues.map(([i,label])=><button className="ag-issue" key={label} onClick={()=>{check(true);change(i)}}>{label}<ChevronRight size={16}/></button>):<p className="ag-good">{t('Đã đủ thông tin bắt buộc','필수 정보 입력 완료')}</p>}
 <h4>{t('Kênh hiển thị','노출 위치')}</h4>
 <div className="ag-row">{['marketplace','destination'].map(k=><label key={k}><input type="checkbox" checked={d.placements.includes(k)} onChange={e=>{d.placements=e.target.checked?[...d.placements,k]:d.placements.filter(x=>x!==k);note()}}/>{k==='marketplace'?'Marketplace':t('Trang điểm đến','지역 페이지')}</label>)}</div>
 <label>{t('Trạng thái sản phẩm','상품 상태')}<select value={row.publication} onChange={e=>{row.publication=e.target.value as Status;note()}}><StatusOptions/></select></label>
 {dirty&&<small>{t('Lưu để cập nhật bản xem trước.','저장 후 미리보기에 반영됩니다.')}</small>}</section></div>}
 </fieldset>
 <footer>{!!error&&<div role="alert">{error instanceof AdminError&&error.status===409?t('Dữ liệu đã thay đổi. Tải lại trước khi lưu.','상품이 수정되었습니다. 새로고침하세요.'):error instanceof AdminError&&error.status===422?t('Kiểm tra tên, mô tả và địa chỉ song ngữ, thông số, ảnh bìa, tiện ích trùng và giá gói.','언어별 상품 정보, 주소, 코스 정보, 대표 사진, 중복 시설 및 금액을 확인하세요.'):<ErrorMessage error={error}/>}</div>}
 <div className="ag-row"><button onClick={()=>tab?change(tab-1):(!dirty||confirm(warn))&&go(home)}><ArrowLeft size={16}/>{t('Quay lại','이전')}</button>
 <span role="status">{busy?t('Đang xử lý…','처리 중…'):message|| (dirty?t('Chưa lưu','저장 필요'):'')}</span>
 {tab<5&&<button onClick={()=>change(tab+1)}>{t('Tiếp tục','다음')}<ArrowRight size={16}/></button>}
 {row.id&&tab!==5&&<button disabled={!changedHere||busy} onClick={()=>save(true)}>{t("Lưu mục này","이 항목 저장")}</button>}
 <button className="ag-save" disabled={busy||(!dirty&&!!row.id)} onClick={()=>save()}><Save size={16}/>{t('Lưu sản phẩm','상품 저장')}</button></div></footer></div>
}
