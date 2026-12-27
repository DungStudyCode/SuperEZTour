import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {effectiveTiers} from '@superez/contracts/marketplace';
import {TierPicker} from './TierPicker';
import {parseSafeVideoSource} from './media/uploadService';
import {ProductContentEditor} from './content/ProductContentEditor';
import {TourContentGroups} from './TourContentGroups';
import type {CatalogContent} from './drafts';
import {Modal} from '../../ui/components';
import {Pencil,Calculator,GripVertical,Copy,Trash2,ChevronDown,ArrowUp,ArrowDown,Star,Expand,Plus,CheckCircle2,AlertCircle} from 'lucide-react';
import {BilingualFields,useNewProductBackup,ProductEditorHeader,ProductEditorNavigation,copyDocument,useCopyOmissions,useCopySource} from './ProductEditorLayout';
import {useLocation as useGridLocation} from 'react-router-dom';
import {WebsiteChannels,PublicationChecklist,usePublicationCheck} from './WebsiteControls';
import {ActivityPhotos,ActivityActions,ActivityToggle,useActivityPanels} from './itinerary/ActivityControls';
import {MediaScope} from './media/mediaQuery';
import {salePrices} from '@superez/contracts/marketplace';
import {MarketFields} from './MarketPricing';

import {useState,useEffect,useRef,useMemo,useCallback,type ReactNode} from 'react';
import {useNavigate} from 'react-router-dom';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {useSession} from '../../app/session';
import {useLocale} from '../../app/locale';
import {AdminError} from '../../api/client';
import {ErrorMessage} from '../../ui/components';
import {useCatalogDestinations} from './drafts';
import {DESTINATION_LABELS} from './tourOverviewModel';
import {LibraryButton} from './media/MediaLibraryPicker';
import type {MediaAsset} from './media/types';
import './daily-tour/dailyTourAdmin.css';
import './honeymoonAdmin.css';

import {textItems,appendText} from './ProductReuse';
type Data=Record<string,any>;
const root='/catalog/honeymoon',home='/products/honeymoon';
const media=(id:string)=>'/api/v1/admin/catalog/media/'+id;
const preview=(id:string,l:string)=>'/marketplace/admin-preview/catalog/'+id+'?category=honeymoon&lang='+l;
const pair=(vi='',ko='')=>({ko,vi});
const fresh=():Data=>({publication:'draft',salesStatus:'closed',document:{placements:['marketplace','destination'],
  name:pair(),summary:pair(),subtitle:pair(),overview:pair(),destination:'',nights:0,highlights:[],gallery:[],coverId:'',
  experiences:[],days:[],includes:[],excludes:[],policies:[],faq:[],stays:[],occasions:[],maxLength:1000,
  labels:{date:pair('Ngày khởi hành','출발 예정일'),help:pair('Có thể để chưa xác định.','미정이어도 상담할 수 있습니다.'),
    stay:pair('Hạng lưu trú mong muốn','희망 숙소 유형'),occasion:pair('Dịp đặc biệt','여행 목적'),notes:pair('Yêu cầu đặc biệt','특별 요청 사항'),
    placeholder:pair('Chia sẻ mong muốn của hai bạn','두 분의 특별한 요청을 알려 주세요'),cta:pair('Nhận tư vấn riêng','맞춤 상담 받기'),
    trip:pair('Thêm vào My Trip','마이 트립에 추가'),quote:pair('Liên hệ báo giá','맞춤 견적 문의')}
}});
function useChoices(){
 const {t}=useLocale();
 return {publication:{published:t('Công khai','공개'),unpublished:t('Ẩn','비공개'),draft:t('Nháp','초안')},salesStatus:{open:t('Mở bán qua tư vấn','상담 판매'),inquiry:t('Nhận tư vấn','상담 가능'),closed:t('Đóng bán','판매 종료')}};
}
// Preserve plain content for older Shared API versions without flattening formatted text.
function overviewForApi(value:string,original?:string){
 if(!value||value===original||/[<>]/.test(original||'')||!/^<p>/.test(value))return value;
 if(/[<>]/.test(value.replace(/<\/?p>|<br\s*\/?>/g,'')))return value;
 const doc=new DOMParser().parseFromString(value.replace(/<br\s*\/?>/g,'\n'),'text/html');
 const plain=Array.from(doc.body.children,el=>el.textContent).join('\n\n');
 return /[<>]/.test(plain)?value:plain;
}

export function HoneymoonEditor({id}:{id?:string}){
 const panels=useActivityPanels();
 const [targetDays,setTargetDays]=useState('');
 const [day,setDay]=useState(0),[editing,editPhoto]=useState(''),[zoom,showPhoto]=useState('');
 const [expanded,expand]=useState(-1);
 const rowIds=useRef<Record<string,string[]>>({});
 const dragged=useRef<{path:string;index:number}>();
 const [folded,foldedOnce]=useState(false);

 const {api}=useSession(),{t,locale}=useLocale(),nav=useNavigate(),dest=useCatalogDestinations(),choices:Data=useChoices(),client=useQueryClient();
 const gridLocation=useGridLocation();
 const [record,setRecord]=useState<Data>(fresh),[tab,change]=useState<number>(gridLocation.state?.tab===5?0:gridLocation.state?.tab??8),[busy,lock]=useState(false),[dirty,edit]=useState(false),[error,report]=useState<unknown>(),[issue,mark]=useState(''),[notice,tell]=useState('');
  const newBackup=useNewProductBackup(home);
 const copy=useCopySource(id),source=id||copy,omit=useCopyOmissions();
 const query=useQuery({queryKey:['honeymoon',source],enabled:!!source,refetchOnWindowFocus:false,queryFn:({signal})=>api.get<Data>(root+'/'+source,'honeymoon',signal)});
 useEffect(()=>{
   if(!query.data||dirty)return;
   const data=query.data.legacy?{...query.data,document:{...fresh().document,...query.data.document}}:query.data;
   if(copy){
     const document=copyDocument<Data & {name:{ko:string;vi:string}}>(data.document);
     const skip=omit.split(',');
     if(skip.includes('story'))Object.assign(document,{summary:pair(),overview:pair(),highlights:[],subtitle:pair()});
     if(skip.includes('policy'))Object.assign(document,{includes:[],excludes:[],policies:[],faq:[]});
     if(skip.includes('days'))Object.assign(document,{days:[],nights:0});
     setRecord({...fresh(),productTier:data.productTier,document});edit(true)
   }
   else setRecord(data);
 },[query.data,dirty,copy,omit]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 const d=record.document;
 const [test,setTest]=useState<Data>({currency:'KRW',upgradeIds:[]});
 const [result,setResult]=useState<Data>();
 const requestSeq=useRef(0);
 const policy=useQuery({queryKey:['catalog-currency'],queryFn:({signal})=>api.get<Data>('/catalog/currency','golf',signal)});
 const blank={method:'automatic',source:'VND',amount:null,manualKrw:null};
 const stays=d.stays.filter((x:Data)=>x.active!==false);
 const [editingStay,editStay]=useState('');
 const paid=d.price?.amount||d.price?.manualKrw||stays.length&&stays.every((s:Data)=>s.price?.amount||s.price?.manualKrw);
 const current=stays.find((s:Data)=>s.key===test.stayId)??stays.find((s:Data)=>s.key===d.staysDefault)??stays[0];
 const extras=d.experiences.filter((x:Data)=>x.upgradePrice&&x.active!==false);
 const available=(x:Data)=>current?.services?.[x.upgradeKey]??'extra';
 function minimum(code:'KRW'|'VND',language=locale){
   const amounts=(stays.length?stays:[{}]).map((x:Data)=>salePrices(x.price||d.price||blank,policy.data?.policy??null)[code]).filter(Boolean);
   return amounts.length?Math.min(...amounts).toLocaleString(language==='vi'?'vi-VN':'ko-KR')+' '+code:language==='vi'?'Chưa có giá':'요금 미등록';
 }
 const config={...test,upgradeIds:test.upgradeIds.filter((k:string)=>extras.some((x:Data)=>x.upgradeKey===k&&available(x)==='extra')),stayId:current?.key};
 const priceDraft=useMemo(()=>({stays:d.stays,experiences:d.experiences,seasons:d.seasons,price:d.price}),[d]);
 const testKey=JSON.stringify([priceDraft,config]);
 const simulate=useCallback(async()=>{
   const [document,configuration]=JSON.parse(testKey);
   const seq=++requestSeq.current;
   try{
     const {data}=await api.write<Data>(root+'/estimate','honeymoon',{document,configuration});
     if(seq===requestSeq.current)setResult({...data,testKey});
   }catch(e){if(seq===requestSeq.current)setResult({error:e instanceof AdminError?e.fields[0]?.path||'price':'price',testKey})}
 }, [api,testKey]);
 const canSimulate=Boolean(paid&&current);
 useEffect(()=>{
   if(![8,11].includes(tab)||!canSimulate)return;
   const timer=setTimeout(()=>void simulate(),400);
   return ()=>clearTimeout(timer);
 },[simulate,tab,canSimulate]);

 useEffect(()=>{
   if(folded||source&&!record.id&&!dirty)return;
   panels.fold(d.days.flatMap((x:Data,i:number)=>x.activities.map((_:Data,j:number)=>'days.'+i+'.activities.'+j)),true);
   foldedOnce(true);
 },[record.id,dirty,folded,source,d.days,panels]);
 const documentForApi=useMemo(()=>({...d,overview:{
   ko:overviewForApi(d.overview.ko,query.data?.document.overview?.ko),
   vi:overviewForApi(d.overview.vi,query.data?.document.overview?.vi),
 }}),[d,query.data]);
 const checkPublication=usePublicationCheck(record,'honeymoon',documentForApi,undefined,!id||!!record.id);
 const invalid=checkPublication.loading?[]:checkPublication.result?.issues??[];
 // Preserve the tab IDs used by inventory deep links.
 const order=[8,0,11,1,9,3,4,2,10,6,7];
 const tabs=[t('Thông tin & phân loại','정보 및 분류'),t('Hình ảnh & Video','이미지 및 영상'),t('Dịch vụ nâng cấp','추가 서비스'),t('Lịch trình','일정'),t('Bao gồm / Không gồm','포함 / 불포함'),t('Cấu hình đặt dịch vụ','예약 설정'),t('Quản lý nội bộ','내부 관리'),t('Hiển thị website','웹사이트 노출'),t('Tổng quan','개요'),t('Nội dung giới thiệu','소개 콘텐츠'),t('Chính sách & FAQ','정책 및 FAQ'),t('Quản lý giá','가격 관리')];
 function tabFor(path:string){
   if(path.includes('.upgradePrice')||path.includes('.upgradeKey'))return 11;
   const key=path.replace(/^document[.]/,'').split('.')[0];
   const i=['name|destination|nights','gallery|coverId|cover|media|videos','experiences','days|itinerary','includes|excludes','labels|maxLength|occasions|occasionsDefault','internal|supplier','publication|salesStatus|placements','','summary|subtitle|overview|highlights','faq|policies','stays|price|pricing|staysDefault|seasons'].findIndex(group=>group.split('|').includes(key));
   return i<0||i===5?0:i;
 }
 const missing=(v:Data)=>!v?.vi?.trim()||!v?.ko?.trim();
 const warnings=[...new Set([...invalid.map(tabFor),
   d.gallery.some((a:Data)=>!a.credit?.trim()||missing(a.alt)||missing(a.caption))?1:-1,
   d.days.some((x:Data)=>missing(x.title)||missing(x.summary)||!x.activities.length||x.activities.some((a:Data)=>missing(a.title)||missing(a.description)))?3:-1,
   d.experiences.some((x:Data)=>!x.image||missing(x.title)||missing(x.description))?2:-1,
   d.highlights.some(missing)?9:-1,d.includes.some(missing)||d.excludes.some(missing)?4:-1,
   d.policies.some((x:Data)=>missing(x.title)||missing(x.body))||d.faq.some((x:Data)=>missing(x.question)||missing(x.answer))?10:-1,
   [...d.occasions].some(x=>missing(x.label))?0:-1,!d.destination||missing(d.name)?0:-1,!d.coverId?1:-1,d.days.length<2?3:-1,
   !d.highlights.length?9:-1,!d.experiences.length?2:-1,!d.includes.length||!d.excludes.length?4:-1,
   !d.policies.length||!d.faq.length?10:-1,!stays.length||!paid&&!d.quoteOnly||stays.some((x:Data)=>missing(x.label))?11:-1,!d.occasions.length?0:-1,missing(d.subtitle)?9:-1,
   missing(d.summary)||missing(d.overview)?9:-1,...(error instanceof AdminError?error.fields.map(f=>tabFor(f.path)):[])])].filter(i=>i>=0);
 function update(p:string,v:any){
   setRecord(prev=>{const next=structuredClone(prev),keys=p.split('.'),last=keys.pop()!;
     const parent=keys.reduce((o,k)=>o[k],p==='productTier'||p==='publication'||p==='salesStatus'?next:next.document);
     if(p==='experiences'){
       const valid=new Set(v.map((x:Data)=>x.upgradeKey));
       for(const stay of next.document.stays)for(const id of Object.keys(stay.services??{}))if(!valid.has(id))delete stay.services[id];
     }
     parent[last]=v;
     if(p==='days'&&prev.document.days.length!==v.length&&prev.document.nights===Math.max(0,prev.document.days.length-1))next.document.nights=Math.max(0,v.length-1);
     if(['stays','occasions'].includes(p)&&!v.some((o:Data)=>o.key===next.document[p+'Default']))next.document[p+'Default']=v.find((o:Data)=>o.active!==false)?.key||'';
     return next});
   edit(true);tell('');if(issue){mark('');report(null)}
 }
 const get=(p:string)=>p.split('.').reduce((o,k)=>o?.[k],d);
 function field(p:string,title:string,type='text',options?:Data){
   const props={name:p,value:(choices[p]?record[p]:get(p))??'','aria-invalid':invalid.some(k=>k===p||k===p.replace(/[.](ko|vi)$/,'')&&!get(p))||issue===p||issue===p.replace(/\.(ko|vi)$/,'')&&!get(p),onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>update(p,type==='number'?Number(e.target.value):e.target.value)};
   return <label key={p}>{title}{options?<select {...props}>{Object.entries(options).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>:type==='textarea'?<textarea rows={3} {...props}/>:<input type={type} min={0} {...props}/>}{props['aria-invalid']&&<small role="alert">{t('Kiểm tra nội dung trường này.','입력 내용을 확인하세요.')}</small>}</label>
 }
 const bi=(p:string,title:string,long=false)=><BilingualFields key={p} path={p} label={title} long={long} field={field}/>;
 const periodLabels:Record<string,string>={arrival:t('Đến nơi','도착'),morning:t('Sáng','오전'),afternoon:t('Chiều','오후'),evening:t('Tối','저녁'),departure:t('Khởi hành','출발')};
 function drag(path:string,index:number){
   return {draggable:true,onDragStart:(e:React.DragEvent)=>{
     e.stopPropagation();dragged.current={path,index};e.dataTransfer.setData('text/plain',String(index));
   },onDragEnd:()=>{dragged.current=undefined}};
 }
 function drop(path:string,index:number,move:(from:number,to:number)=>void){
   return {onDragOver:(e:React.DragEvent)=>{if(dragged.current?.path===path)e.preventDefault()},
     onDrop:(e:React.DragEvent)=>{const from=dragged.current;if(from?.path!==path)return;
       e.preventDefault();e.stopPropagation();dragged.current=undefined;move(from.index,index)}};
 }
 const dayPath='days.'+day;
 function rows(path:string,title:string,make:()=>Data,render:(p:string,x:Data,i:number)=>ReactNode){
   const values:Data[]=get(path),timeline=path.endsWith('.activities'),story=path==='experiences';
   const keys=values.map((_,i)=>path+'.'+i);
   function changeRows(order:number[],insert?:Data){
     const added=order.indexOf(-1);
     if(timeline){
       const retained=order.flatMap((old,i)=>panels.closed.has(keys[old])?[path+'.'+i]:[]);
       panels.fold(keys,false);panels.fold(retained,true);
       if(added>=0){
         const prev=values[order[added-1]];
         panels.added(path+'.'+added,prev&&!missing(prev.title)&&!missing(prev.description)?path+'.'+(added-1):undefined);
       }
     }
     if(story)expand(added>=0?added:order.indexOf(expanded));
     update(path,order.map(i=>i<0?insert:values[i]));
   }
   const indices=values.map((_,i)=>i);
   function add(i?:number){
     const copy=i==null?make():structuredClone(values[i]);if(copy.upgradeKey)copy.upgradeKey='up-'+crypto.randomUUID();
     if(i!=null&&copy.key)copy.key='opt-'+crypto.randomUUID();
     const order=indices.slice();order.splice(i==null?order.length:i+1,0,-1);changeRows(order,copy);
   }
   function move(i:number,j:number){const order=indices.slice();order.splice(i,1);order.splice(j,0,i);changeRows(order)}
   return <section className={'he-list '+(!story&&!timeline?'he-short':'')} data-group={path}>
     <div className="he-tools"><h3>{title} · {values.length}</h3>
       {timeline?<ActivityActions panels={panels} keys={keys} add={()=>add()} disabled={busy}/>:<button type="button" onClick={()=>add()}><Plus/>{t('Thêm','추가')}</button>}</div>
     {!values.length&&<small role="alert">{t('Cần ít nhất một mục để công khai.','공개하려면 항목이 필요합니다.')}</small>}
     {values.map((x,i)=>{
       const p=keys[i],name=x.title?.[locale]||x.title?.ko||x.title?.vi;
       return <div key={p} className="he-row" {...drop(path,i,move)}>
         <div className="he-tools">
           <button type="button" aria-label={t('Kéo sắp xếp','드래그하여 정렬')} {...drag(path,i)}><GripVertical/></button>
           {timeline?<ActivityToggle panels={panels} itemKey={p} index={i} title={name} time={periodLabels[x.period]} image={x.images[0]?media(x.images[0]):undefined}/>:
             story?<button className="he-story" aria-expanded={expanded===i} onClick={()=>expand(expanded===i?-1:i)}>
              {x.image&&<img src={media(x.image)} alt=""/>}<strong>{name||t('Trải nghiệm mới','새 체험')}</strong>
              <small>{x.optional?t('Nâng cấp','추가 옵션'):t('Dự kiến bao gồm','포함 예정')}</small><ChevronDown/></button>:render(p,x,i)}
           <button disabled={!i} title={t('Lên','위로')} onClick={()=>move(i,i-1)}><ArrowUp/></button>
           <button disabled={i===values.length-1} title={t('Xuống','아래로')} onClick={()=>move(i,i+1)}><ArrowDown/></button>
           {(timeline||story)&&<button title={t('Nhân bản','복제')} onClick={()=>add(i)}><Copy/></button>}
           <button title={t('Xóa','삭제')} onClick={()=>{if(confirm(t('Xóa mục này?','삭제할까요?')))changeRows(indices.filter(j=>j!==i))}}><Trash2/></button>
         </div>
         {timeline&&<div className="he-body" {...panels.body(p,busy?undefined:()=>add())}>{!panels.closed.has(p)&&render(p,x,i)}</div>}
         {story&&expanded===i&&<div className="he-body">{render(p,x,i)}</div>}
       </div>;
     })}
     {timeline&&<ActivityActions bottom panels={panels} keys={keys} add={()=>add()} disabled={busy}/>}
   </section>;
 }
 function picker(p:string,many=true){
  const ids=many?get(p):[get(p)];
  return <div className="he-picker">
    <ActivityPhotos ids={ids.filter(Boolean)} src={media} disabled={busy} onChange={values=>update(p,many?values:values[0]||'')}/>
    <LibraryButton mode={many?'multi':'single'} disabled={busy} choose={items=>{
      choosePhotos(items);update(p,many?[...new Set([...ids,...items.map(x=>x.id)])]:items[0].id);
    }}/>
    <details><summary>{t('Chọn trong album sản phẩm','상품 앨범에서 선택')} ({d.gallery.length})</summary>
      <div className="da-picker" data-pick={p}>{d.gallery.map((x:Data,i:number)=><button key={x.id} aria-pressed={ids.includes(x.id)} onClick={()=>update(p,many?(ids.includes(x.id)?ids.filter((v:string)=>v!==x.id):[...ids,x.id]):x.id)}>
       <img loading="lazy" src={media(x.id)} alt={x.alt[locale]||String(i+1)}/>{ids.includes(x.id)&&<span>{ids.indexOf(x.id)+1}</span>}</button>)}</div>
    </details></div>
 }
 function photoRecord(asset:MediaAsset){return {id:asset.id,alt:{vi:asset.altVi||'',ko:asset.altKo||''},caption:pair(),concept:false,credit:asset.author||'',source:asset.source?.startsWith('https://')?asset.source:'',license:asset.license?.startsWith('https://')?asset.license:''}}
 function choosePhotos(items:MediaAsset[]){
   const gallery=[...d.gallery];
   for(const asset of items){
    if(!gallery.some(x=>x.id===asset.id))gallery.push(photoRecord(asset));
   }
   update('gallery',gallery);if(!d.coverId)update('coverId',gallery[0]?.id||'');
 }
 function openIssue(path:string){
   const p=path.replace(/^document[.]/,'');
   mark(p);
   const index=Number(p.split('.')[1])||0;
   if(p.startsWith('days.')){setDay(index);panels.expand()}
   if(p.startsWith('experiences.'))expand(index);
   if(p.startsWith('gallery.'))editPhoto(d.gallery[index]?.id||'');
   if(p.startsWith('stays.'))editStay(d.stays[index]?.key||'');
   change(tabFor(p));
   requestAnimationFrame(()=>{
     const key=CSS.escape(p);
     const target=document.querySelector<HTMLElement>(
       '.hm-admin [name="'+key+'"],.hm-admin [name^="'+key+'."][aria-invalid=true]')??
       document.querySelector<HTMLElement>('.hm-admin [name^="'+key+'."]');
     if(!target)return;
     target.closest('details')?.setAttribute('open','');
     target.focus();
     target.scrollIntoView({block:'center'});
   });
 }
 async function save(publication=record.publication,salesStatus=record.salesStatus){
   lock(true);report(null);mark('');tell('');
   try{
     const needsCommerce=!!d.videos?.length||d.experiences.some((x:Data)=>x.conditions||x.active===false||x.unit)||d.costVnd!=null||d.vacationType||d.days.some((x:Data)=>x.meals||x.lodging||x.transport)||d.quoteOnly!=null||d.seasons?.length||d.placements?.includes('homepage')||
       d.stays.some((x:Data)=>x.conditions||x.included||x.lodging||x.services||x.room||x.amenities||x.meals||x.nights!=null||x.image||x.price||x.description||x.benefits||x.active===false)||
       d.experiences.some((x:Data)=>x.upgradePrice);
     if(needsCommerce){
       const version=await api.get<Data>(root+'/capabilities','golf').catch(()=>null);
       if(version?.commerceVersion!==2){
         tell(t('API chưa xác nhận hỗ trợ giá theo hạng. Chưa lưu để bảo toàn cấu hình.','숙소별 가격 API를 확인할 수 없어 설정 보호를 위해 저장하지 않았습니다.'));
         return;
       }
     }
     const {data}=await api.write<Data>(root,'honeymoon',{...record,document:documentForApi,publication,salesStatus});
     client.setQueryData(['honeymoon',data.id],data);void client.invalidateQueries({queryKey:['honeymoon'],exact:true});
     void client.invalidateQueries({queryKey:['catalog-inventory']});
     setRecord(data);edit(false);tell(t('Đã lưu','저장됨'));if(!id){newBackup.clear();nav(home+'/'+data.id,{replace:true});}
   }catch(e){
     if(e instanceof RangeError){tell(t('Nội dung quá dài. Rút gọn mô tả hoặc giảm số ảnh trong album.','내용이 너무 깁니다. 설명이나 앨범 사진 수를 줄여 주세요.'));return}
     report(e);if(e instanceof AdminError&&e.fields.length){
     openIssue(e.fields[0].path);tell(t('Kiểm tra mục đã đánh dấu và nội dung KO/VI.','표시된 항목과 번역을 확인하세요.'));
   }}finally{lock(false)}
 }
 if(source&&query.error)return <ErrorMessage error={query.error}/>;
 if((id&&!record.id)||(copy&&!dirty&&!record.id))return <p>…</p>;
 const place=DESTINATION_LABELS[d.destination]?.[locale]||d.destination||'—';
 const display=(v:Data)=>v?.[locale]||v?.ko||v?.vi||'—';
 const duration=t(d.days.length+' ngày '+d.nights+' đêm',d.nights+'박 '+d.days.length+'일');
 const mediaIndex=d.gallery.findIndex((x:Data)=>x.id===editing);
 const selectedDay=d.days[day];
 const groups={included:'includes',excluded:'excludes',policy:'policies',faq:'faq',highlight:'highlights'} as const;
 type Group=keyof typeof groups;
 function items(kind:Group):CatalogContent[]{
   const path=groups[kind],ids=rowIds.current[path]??=[];
   return d[path].map((x:Data,i:number)=>{
     const body=x.body||x.answer||x,head=x.title||x.question;
     return {id:ids[i]??=crypto.randomUUID(),kind,headingVi:head?.vi??null,headingKo:head?.ko??null,bodyKo:body.ko,bodyVi:body.vi};
   });
 }
 function applyContent(values:CatalogContent[],kinds:Group[]){
   for(const kind of kinds){
     const path=groups[kind],list=values.filter(v=>v.kind===kind);
     rowIds.current[path]=list.map(v=>v.id);
     update(path,list.map(v=>{
       const body=pair(v.bodyVi,v.bodyKo),head=pair(v.headingVi||'',v.headingKo||'');
       return kind==='faq'?{question:head,answer:body}:kind==='policy'?{title:head,body}:body;
     }));
   }
 }
 function changeDays(order:number[],insert?:Data){
   const next=order.map(i=>i<0?insert:d.days[i]);
   const keys=(days:Data[])=>days.flatMap((x,i)=>x.activities.map((_:Data,j:number)=>'days.'+i+'.activities.'+j));
   const closed=keys(next).filter((key:string)=>{
     const old=order[Number(key.split('.')[1])];
     return old<0||panels.closed.has(key.replace(/^days[.]\d+/,'days.'+old));
   });
   panels.fold(keys(d.days),false);panels.fold(closed,true);
   setDay(order.includes(-1)?order.indexOf(-1):order.includes(day)?order.indexOf(day):Math.min(day,Math.max(0,next.length-1)));
   update('days',next);
 }
 function buildDays(){
   const target=Number(targetDays);
   if(!Number.isInteger(target)||target<=d.days.length||target>30)return;
   const extra=Array.from({length:target-d.days.length},()=>({title:pair(),summary:pair(),activities:[],images:[]}));
   setDay(d.days.length);
   update('days',[...d.days,...extra]);
   setTargetDays('');
 }
 function addDay(copy=false){
   const order=d.days.map((_:Data,i:number)=>i);
   order.splice(copy?day+1:order.length,0,-1);
   changeDays(order,copy?structuredClone(selectedDay):{title:pair(),summary:pair(),activities:[],images:[]});
 }
 function moveDay(from:number,to:number){
   const order=d.days.map((_:Data,i:number)=>i);order.splice(from,1);order.splice(to,0,from);changeDays(order);
 }
 function movePhoto(from:number,to:number){
   const next=[...d.gallery];next.splice(to,0,...next.splice(from,1));update('gallery',next);
 }
 function changePhoto(i:number,asset?:MediaAsset){
   const old=d.gallery[i].id;
   if(asset?.id===old)return;
   if(asset&&d.gallery.some((x:Data)=>x.id===asset.id)){tell(t('Ảnh đã có trong album.','이미 앨범에 있는 사진입니다.'));return}
   const used=d.stays.some((x:Data)=>x.image===old)||d.experiences.some((e:Data)=>e.image===old)||d.days.some((x:Data)=>x.images.includes(old)||x.activities.some((a:Data)=>a.images.includes(old)));
   if(!asset&&used){tell(t('Gỡ liên kết ở hạng lưu trú, trải nghiệm và lịch trình trước.','숙소, 체험 및 일정에서 먼저 해제하세요.'));return}
   if(!confirm(asset?t('Thay ảnh này và các liên kết trong gói?','패키지 내 연결된 사진도 교체할까요?'):t('Gỡ ảnh khỏi gói này?','패키지에서 사진을 제거할까요?')))return;
   const next=[...d.gallery];
   if(asset){
     next[i]=photoRecord(asset);
     const replace=(ids:string[])=>ids.map(v=>v===old?asset.id:v);
     if(used){
       update('experiences',d.experiences.map((e:Data)=>e.image===old?{...e,image:asset.id}:e));
       update('stays',d.stays.map((x:Data)=>({...x,image:replace([x.image])[0]||''})));
       update('days',d.days.map((x:Data)=>({...x,images:replace(x.images),activities:x.activities.map((a:Data)=>({...a,images:replace(a.images)}))})));
     }
   }else next.splice(i,1);
   update('gallery',next);if(old===d.coverId)update('coverId',asset?.id||next[0]?.id||'');
 }
 function localized(path:string,key:string,title:string){
   const p=path?path+'.'+key:key;
   return <div key={p}><b>{title}</b><div className="he-grid">{['vi','ko'].map(lang=><label key={lang}>{lang==='ko'?'한국어':'Tiếng Việt'}<input maxLength={500} value={get(p)?.[lang]||''} onChange={e=>update(p,{...pair(),...get(p),[lang]:e.target.value})}/></label>)}</div></div>
 }
 function changeService(i:number,x:Data,enabled:boolean){
   if(!enabled)update('stays',d.stays.map((s:Data)=>{const services={...s.services};delete services[x.upgradeKey];return {...s,services}}));
   update('experiences.'+i,{...x,upgradeKey:x.upgradeKey||'up-'+crypto.randomUUID(),upgradePrice:enabled?blank:null});
 }
 const steps=order.filter(i=>i!==8&&i!==6&&i!==7);
 const completion=Math.round(100*steps.filter(i=>!warnings.includes(i)).length/steps.length);

 return <MediaScope.Provider value={{destination:d.destination,category:'honeymoon',ids:d.gallery.map((x:Data)=>x.id)}}><div className="daily-admin hm-admin">
 <ProductEditorHeader searchName={d.name.vi||d.name.ko} reuse={{items:textItems(d),append:items=>{
   setRecord(prev=>({...prev,document:appendText(prev.document,items)}));edit(true)
 }}} issues={invalid} openIssue={openIssue} draftValues={record.legacy?undefined:{document:record.document,productTier:record.productTier}} restoreDraft={raw=>{
      const values=JSON.parse(raw);
      setRecord({...record,document:values.document,productTier:values.productTier});edit(true)
    }} saving={busy} saveError={error}
    title={d.name[locale]||d.name.vi||d.name.ko||t('Gói mới','새 패키지')} home={home} record={record}
  duplicate={id&&!record.legacy?home+'/new?copy='+id:undefined}
  preview={id&&!record.legacy?preview(id,locale):undefined} dirty={dirty} disabled={busy} saveDisabled={!dirty}
  publishDisabled={checkPublication.loading||checkPublication.error||!!invalid.length} save={()=>void save()} inquiry={!!d.quoteOnly}
  onAction={a=>void save(a==='hide'?'unpublished':'published',a==='hide'||a==='pause'?'closed':paid?'open':'inquiry')}/>
 {record.legacy&&<p className="da-notice">{t('Gói hiện có. Lưu để thay nội dung và album bằng gói Honeymoon mới trên cùng đường dẫn.','기존 상품입니다. 저장하면 같은 주소의 상품 내용과 앨범이 교체됩니다.')}</p>}{!!error&&<ErrorMessage error={error}/>}{notice&&<p role="status" className="da-notice">{notice}</p>}
 <div className="pe-layout">
 <ProductEditorNavigation customer={{category:'honeymoon',record,days:d.days.map((x:Data)=>({images:x.images,title:x.title,summary:x.summary,activities:x.activities.map((a:Data)=>({images:a.images,period:a.period,title:a.title,description:a.description,time:a.time}))})),name:d.name,summary:d.summary,overview:d.overview,cover:d.coverId&&media(d.coverId),detail:lang=>lang==='ko'?`${d.nights}박 ${d.days.length}일 · 2인${d.quoteOnly?' · 견적':''}`:`${d.days.length} ngày ${d.nights} đêm · 2 người${d.quoteOnly?' · Báo giá':''}`,
   price:d.quoteOnly?undefined:(currency,lang)=>minimum(currency,lang)}} labels={order.map(i=>tabs[i])} active={order.indexOf(tab)} select={i=>change(order[i])} warnings={warnings.map(i=>order.indexOf(i))}/>
 <fieldset className="daily-panel" disabled={busy}><h2>{tabs[tab]}</h2>
 {tab===8&&<>
   <div className="he-summary">
    <button className="he-cover" onClick={()=>d.coverId?showPhoto(d.coverId):change(1)}>
      {d.coverId?<img src={media(d.coverId)} alt={display(d.name)}/>:t('Chọn ảnh đại diện','대표 이미지 선택')}
    </button>
    <div><small>{record.productCode}</small> <ProductTierBadge admin locale={locale} tiers={effectiveTiers(record.productTier,d.stays)}/><h2>{display(d.name)}</h2><p>{d.name[locale==='ko'?'vi':'ko']}</p>
    <dl>{[[t('Điểm đến','여행지'),place],[t('Thời lượng','기간'),duration],
      [t('Phục vụ','인원'),t('Riêng tư · 2 người lớn','프라이빗 · 성인 2인')],
      [t('Giá từ · 2 người','2인 최저가'),paid?minimum('KRW')+' / '+minimum('VND'):d.quoteOnly?t('Báo giá','견적'):t('Chưa thiết lập','미설정')],
      [t('Hạng lưu trú','숙소 유형'),stays.map((x:Data)=>display(x.label)).join(' · ')],
      [t('Hoàn thiện','완성도'),steps.filter(i=>!warnings.includes(i)).length+' / '+steps.length],
      [tabs[11],stays.length],[t('Hoạt động','활동'),d.days.reduce((n:number,x:Data)=>n+x.activities.length,0)],[tabs[1],d.gallery.length],[tabs[2],d.experiences.length]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <div className="he-tools"><button onClick={()=>change(1)}>{t('Quản lý ảnh','사진 관리')}</button><button onClick={()=>change(3)}>{tabs[3]}</button></div></div>
   </div>
   <div className="he-tools"><h3>{t('Hoàn thiện nội dung','콘텐츠 완성도')} · {completion}%</h3><progress max={100} value={completion}/></div>
   <div className="he-checks">{steps.map(i=><button key={i} onClick={()=>change(i)}>{warnings.includes(i)?<AlertCircle color="#b45309"/>:<CheckCircle2 color="#087564"/>}{tabs[i]}<span>{warnings.includes(i)?t('Cần bổ sung','확인 필요'):t('Đã nhập','입력 완료')}</span></button>)}</div>
   <PublicationChecklist check={checkPublication} open={openIssue}/>
 </>}
 {tab===0&&<><TierPicker value={record.productTier} onChange={v=>update('productTier',v)}/><div className="he-box">{bi('name',t('Tên gói','상품명'))}
 <div className="he-grid">
 {field('destination',t('Điểm đến','여행지'),'select',{'':t('Chọn điểm đến','선택'),...Object.fromEntries((dest.data?.items||[]).map(o=>[o.id,DESTINATION_LABELS[o.id]?.[locale]||o.id]))})}
 <label>{t('Số ngày theo lịch trình','일정 일수')}<button onClick={()=>change(3)}>{d.days.length} · {t('Chỉnh lịch trình','일정 수정')}</button></label>
 {localized('','vacationType',t('Loại kỳ nghỉ','여행 유형'))}{field('nights',t('Số đêm','숙박 일수'),'number')}
 <label>{t('Quy mô phục vụ','인원')}<input value={t('2 người lớn','성인 2명')} readOnly/></label></div></div>
 <div className="he-box"><h3>{t('Phong cách trải nghiệm','체험 스타일')}</h3>
 <div className="he-tools">{d.experiences.map((v:Data,i:number)=><button key={i} onClick={()=>{expand(i);change(2)}}>{display(v.title)}</button>)}
 <button onClick={()=>change(2)}><Plus/>{tabs[2]}</button></div></div>
 <details className="he-box"><summary>{t('Thiết lập nâng cao','고급 설정')}</summary>
 <div className="he-grid">{['stays','occasions'].map(k=>field(k+'Default',k==='stays'?t('Hạng lưu trú mặc định','기본 숙소 유형'):t('Dịp đặc biệt mặc định','기본 기념일'),'select',Object.fromEntries(d[k].map((x:Data)=>[x.key,display(x.label)]))))}</div>
 <button onClick={()=>change(0)}>{tabs[5]}</button></details></>}
 {tab===9&&<>
 {invalid.some(k=>k.startsWith('overview'))&&<p role="alert">{t('Kiểm tra mô tả tối đa 5.000 ký tự và khả năng lưu định dạng của API.','상세 설명 5,000자 제한과 API 서식 지원을 확인하세요.')}</p>}
 {bi('subtitle',t('Tiêu đề phụ','부제'))}
 <ProductContentEditor category="honeymoon" productId={record.id} locked={busy}
   fields={{nameKo:d.name.ko,nameVi:d.name.vi,summaryKo:d.summary.ko,summaryVi:d.summary.vi,overviewKo:d.overview.ko,overviewVi:d.overview.vi}}
   highlights={items('highlight')} onHighlightsChange={next=>applyContent(next,['highlight'])}
   onFieldsChange={patch=>Object.entries(patch).forEach(([k,v])=>{
     const path=k.slice(0,-2)+'.'+k.slice(-2).toLowerCase();
     if(typeof v==='string'&&v!==get(path))update(path,v);
   })}/>
 </>}
 {tab===1&&<>
   <div className="he-summary he-box">
    <button className="he-cover" disabled={!d.coverId} onClick={()=>showPhoto(d.coverId)}>
     {d.coverId?<img src={media(d.coverId)} alt={display(d.name)}/>:t('Chưa có ảnh','이미지 없음')}</button>
    <div><h3>{t('Ảnh đại diện','대표 이미지')}</h3><p>{display(d.gallery.find((x:Data)=>x.id===d.coverId)?.caption)}</p>
     <LibraryButton disabled={busy} choose={choosePhotos}/></div>
   </div>
   <h3>{t('Album ảnh','앨범')} · {d.gallery.length}</h3>
   <div className="he-gallery">{d.gallery.map((a:Data,i:number)=><article key={a.id} {...drop('gallery',i,movePhoto)}>
     <button className="he-pic" onClick={()=>showPhoto(a.id)} {...drag('gallery',i)}><img loading="lazy" src={media(a.id)} alt={display(a.alt)}/><Expand/></button>
     <div className="he-tools">
       <button title={t('Đặt làm ảnh bìa','대표 이미지 설정')} aria-pressed={d.coverId===a.id} onClick={()=>update('coverId',a.id)}><Star fill={d.coverId===a.id?'currentColor':'none'}/></button>
       <button disabled={!i} onClick={()=>movePhoto(i,i-1)} title={t('Lên','위로')}><ArrowUp/></button>
       <button disabled={i===d.gallery.length-1} onClick={()=>movePhoto(i,i+1)} title={t('Xuống','아래로')}><ArrowDown/></button>
       <button onClick={()=>editPhoto(a.id)}>{t('Mô tả','설명')}</button>
       <LibraryButton label={t('Thay','교체')} mode="single" choose={([asset])=>{if(asset)changePhoto(i,asset)}}/>
       <button title={t('Gỡ ảnh','제거')} onClick={()=>changePhoto(i)}><Trash2/></button>
     </div>
     {(!a.credit||missing(a.alt)||missing(a.caption))&&<small role="alert">{t('Thiếu mô tả hoặc nguồn','설명 또는 출처 누락')}</small>}
   </article>)}</div>
   <section className="he-box"><h3>Video · YouTube / Vimeo</h3>
   {(d.videos||[]).map((x:Data,i:number)=><div key={i}>{field('videos.'+i+'.url','URL','url')}
   {x.url&&!parseSafeVideoSource(x.url)&&<small role="alert">{t('Kiểm tra đường dẫn video','영상 링크를 확인하세요')}</small>}
   {bi('videos.'+i+'.title',t('Tên video','영상 제목'))}
   <button onClick={()=>update('videos',d.videos.filter((_:Data,j:number)=>j!==i))}>{t('Gỡ video','영상 제거')}</button></div>)}
   <button disabled={d.videos?.length>=10} onClick={()=>update('videos',[...(d.videos||[]),{url:'',title:pair()}])}><Plus/>{t('Thêm video','영상 추가')}</button></section>
   {mediaIndex>=0&&<Modal description={display(d.name)} title={t('Thông tin ảnh','이미지 정보')} close={()=>editPhoto('')} drawer>
    <div className="he-drawer"><img src={media(editing)} alt=""/>
     {bi('gallery.'+mediaIndex+'.alt',t('Mô tả ảnh','대체 텍스트'))}
     {bi('gallery.'+mediaIndex+'.caption',t('Chú thích','캡션'))}
     <label><input type="checkbox" checked={d.gallery[mediaIndex].concept} onChange={e=>update('gallery.'+mediaIndex+'.concept',e.target.checked)}/>{t('Ảnh minh họa','예시 이미지')}</label>
     <details open={!d.gallery[mediaIndex].credit}><summary>{t('Nguồn và quyền sử dụng','출처 및 사용 권한')}</summary>
      {field('gallery.'+mediaIndex+'.credit',t('Tác giả và quyền sử dụng','작가 및 권리'))}
      {field('gallery.'+mediaIndex+'.source',t('Nguồn','출처'),'url')}
      {field('gallery.'+mediaIndex+'.license',t('Giấy phép','라이선스'),'url')}</details>
     <button onClick={()=>editPhoto('')}>{t('Xong','완료')}</button></div>
   </Modal>}
 </>}
 {zoom&&<Modal description={display(d.name)} title={t('Xem ảnh','사진 보기')} close={()=>showPhoto('')}><img style={{width:'100%',maxHeight:'76vh',objectFit:'contain'}} src={media(zoom)} alt={display(d.name)}/></Modal>}
 {tab===2&&<section className="he-commerce hc-upgrades"><section><h3>{t('Gói dịch vụ cho 2 người','2인 추가 서비스')}</h3>
 <div className="hc-head"><span>{t('Dịch vụ','서비스')}</span><span>KRW</span><span>VND</span></div>
 {d.experiences.map((x:Data,i:number)=>x.upgradePrice&&<div key={i} className="hc-row"><b>{display(x.title)}</b><MarketFields value={x.upgradePrice} change={v=>update('experiences.'+i+'.upgradePrice',v)}/><button onClick={()=>expand(i)}><Pencil size={15}/></button></div>)}
 </section></section>}
 {tab===2&&rows('experiences',tabs[2],()=>({title:pair(),description:pair(),image:'',optional:true}),(p,x)=><>{bi(p+'.title',t('Tên trải nghiệm','체험명'))}{bi(p+'.description',t('Nội dung','설명'),true)}
 <label><input type="checkbox" name={p+'.optional'} disabled={!!x.upgradePrice} checked={x.optional} onChange={e=>update(p+'.optional',e.target.checked)}/>{t('Dịch vụ tùy chọn','선택 옵션')}</label>{picker(p+'.image',false)}
 {x.optional&&<><label><input type="checkbox" checked={x.active!==false} onChange={e=>update(p+'.active',e.target.checked)}/>{t('Đang bán','판매 중')}</label>
 {localized(p,'unit',t('Đơn vị tính · một lần','단위 · 1회'))}{localized(p,'conditions',t('Điều kiện','이용 조건'))}
 <label><input type="checkbox" checked={!!x.upgradePrice} onChange={e=>changeService(Number(p.split('.')[1]),x,e.target.checked)}/>{t('Có giá bán','가격 설정')}</label>
 {x.upgradePrice&&<><MarketFields value={x.upgradePrice} change={v=>update(p+'.upgradePrice',v)}/>
 {d.stays.map((s:Data,i:number)=><label key={s.key}>{display(s.label)}<select value={s.services?.[x.upgradeKey]||'extra'} onChange={e=>update('stays.'+i+'.services',{...s.services,[x.upgradeKey]:e.target.value})}>
 <option value="included">{t('Đã bao gồm','포함')}</option><option value="extra">{t('Mua thêm','추가 구매')}</option><option value="unavailable">{t('Không áp dụng','이용 불가')}</option></select></label>)}</>}</>}</>)}
 {tab===3&&<div className="he-program">
  <aside>{d.days.length<30&&<div className="stack">
      <label>{t('Tổng số ngày','총 일수')}<input type="number" min={d.days.length+1} max={30} value={targetDays} onChange={e=>setTargetDays(e.target.value)}/></label>
      <button type="button" disabled={busy||!Number.isInteger(Number(targetDays))||Number(targetDays)<=d.days.length||Number(targetDays)>30} onClick={buildDays}>
       {t('Tạo các ngày còn thiếu','부족한 일차 추가')}</button>
     </div>}<div className="he-tools"><strong>{duration}</strong><button disabled={d.days.length>=30} onClick={()=>addDay()}><Plus/>{t('Thêm ngày','일차 추가')}</button></div>
    {d.days.map((dayData:Data,i:number)=>{
      const done=dayData.activities.filter((x:Data)=>!missing(x.title)&&!missing(x.description)).length;
      const complete=done>0&&done===dayData.activities.length&&!missing(dayData.title)&&!missing(dayData.summary);
      return <button key={i} className="he-day" aria-pressed={day===i} onClick={()=>setDay(i)} {...drag('days',i)} {...drop('days',i,moveDay)}>
       <strong><GripVertical/>{t('Ngày '+(i+1),(i+1)+'일차')} {complete?<CheckCircle2 color="#087564"/>:<AlertCircle color="#b45309"/>}</strong>
       {display(dayData.title)}<small>{done}/{dayData.activities.length} {t('hoạt động','활동')}</small></button>;
    })}</aside>
  {selectedDay&&<section key={day}>
    <div className="he-tools"><h3>{t('Ngày '+(day+1),(day+1)+'일차')}</h3>
      <button disabled={!day} onClick={()=>moveDay(day,day-1)}><ArrowUp/></button>
      <button disabled={day===d.days.length-1} onClick={()=>moveDay(day,day+1)}><ArrowDown/></button>
      <button disabled={d.days.length>=30} onClick={()=>addDay(true)}><Copy/>{t('Nhân bản ngày','일차 복제')}</button>
      <button title={t('Xóa ngày','일차 삭제')} onClick={()=>{if(confirm(t('Xóa ngày này và các hoạt động?','이 일차와 활동을 삭제할까요?')))changeDays(d.days.map((_:Data,i:number)=>i).filter((i:number)=>i!==day))}}><Trash2/></button>
    </div>
    {bi(dayPath+'.title',t('Tiêu đề','제목'))}{bi(dayPath+'.summary',t('Tổng quan','개요'),true)}
    {['meals','lodging','transport'].map((k,i)=>localized(dayPath,k,[t('Bữa ăn','식사'),t('Lưu trú','숙소'),t('Phương tiện','교통')][i]))}
    {picker(dayPath+'.images')}
    {rows(dayPath+'.activities',t('Hoạt động','활동'),()=>({title:pair(),description:pair(),period:'morning',images:[]}),a=><>
      {field(a+'.period',t('Buổi','시간대'),'select',periodLabels)}
      {bi(a+'.title',t('Hoạt động','활동'))}{bi(a+'.description',t('Mô tả','설명'),true)}{picker(a+'.images')}</>)}
  </section>}
 </div>}
 {(tab===4||tab===10)&&<TourContentGroups key={tab} duplicatePolicy locked={busy} mode={tab===4?'services':'policy'}
   items={tab===4?[...items('included'),...items('excluded')]:[...items('policy'),...items('faq')]}
   onChange={values=>applyContent(values,tab===4?['included','excluded']:['policy','faq'])}/>}
 {[11,8].includes(tab)&&<div className="he-commerce">
 <div><section><h3>{t('Hình thức tính giá','요금 방식')}</h3>
 <div className="hc-summary"><b>{t('Trọn gói cho 2 người','2인 패키지')}</b><span>{t('Theo hạng lưu trú','숙소별')}</span></div>
 <p>{t('Áp dụng cho toàn bộ hành trình, không nhân thêm số khách hoặc số đêm.','전 일정 기준으로 인원수나 숙박 일수를 곱하지 않습니다.')}</p>
 <details><summary>{t('Giá cơ bản và báo giá','기본가 및 견적')}</summary>
 <label><input type="checkbox" checked={!!d.quoteOnly} disabled={!!paid||!!d.seasons?.length||extras.length>0} onChange={e=>{update('quoteOnly',e.target.checked);update('price',null)}}/>{t('Chỉ báo giá','견적 전용')}</label>
 {!d.quoteOnly&&<MarketFields value={d.price??blank} change={v=>update('price',v.amount||v.manualKrw?v:null)}/>}</details></section>
 <section><h3>{t('Thiết lập giá bán','판매가 설정')}<button onClick={()=>{const key='opt-'+crypto.randomUUID();update('stays',[...d.stays,{key,label:pair()}]);editStay(key)}}><Plus/>{t('Thêm gói','패키지 추가')}</button></h3>
 <div className="hc-head"><span>{t('Gói nghỉ dưỡng','패키지')}</span><span>KRW</span><span>VND</span></div>
 {d.stays.map((x:Data,i:number)=>{
   const path='stays.'+i;
   function move(by:number){const next=d.stays.slice();next.splice(i,1);next.splice(i+by,0,x);update('stays',next)}
   return <div className="hc-row" key={x.key}>
    <button onClick={()=>editStay(x.key)}>{x.image&&<img src={media(x.image)} alt=""/>}<span>{display(x.label)}<small>{display(x.lodging)} {x.active===false?t('Tạm dừng','중지'):''}</small></span></button>
    {!d.quoteOnly&&<MarketFields value={x.price||d.price||blank} change={v=>update(path+'.price',v.amount||v.manualKrw?v:null)}/>}
    <button aria-label={t('Chỉnh sửa','수정')} onClick={()=>editStay(x.key)}><Pencil size={15}/></button>
    {editingStay===x.key&&<Modal title={t('Chỉnh sửa gói','패키지 수정')} description={display(x.label)} close={()=>editStay('')}>
      <TierPicker pack value={x.packageTier} onChange={v=>update(path+'.packageTier',v)}/>
      <div className="hc-edit">{bi(path+'.label',t('Tên gói','패키지명'))}
      {localized(path,'lodging',t('Hạng lưu trú','숙소 등급'))}
      {field(path+'.image',t('Ảnh gói','사진'),'select',{'':'—',...Object.fromEntries(d.gallery.map((g:Data,j:number)=>[g.id,(j+1)+' · '+display(g.alt)]))})}
      {!d.quoteOnly&&<MarketFields value={x.price||d.price||blank} change={v=>update(path+'.price',v.amount||v.manualKrw?v:null)}/>}
      <label><input type="radio" checked={x.key===d.staysDefault} disabled={x.active===false} onChange={()=>update('staysDefault',x.key)}/>{t('Mặc định','기본')}</label>
      <label><input type="checkbox" disabled={x.key===d.staysDefault} checked={x.active!==false} onChange={e=>update(path+'.active',e.target.checked)}/>{t('Đang bán','판매 중')}</label>
      <details><summary>{t('Quyền lợi & điều kiện','혜택 및 조건')}</summary>
      {['description','room','meals','amenities','benefits','included','conditions'].map((k,j)=>localized(path,k,[t('Mô tả','설명'),t('Resort và loại phòng','리조트 및 객실'),t('Bữa ăn','식사'),t('Tiện nghi','편의 시설'),t('Quyền lợi','혜택'),t('Bao gồm','포함 사항'),t('Điều kiện','조건')][j]))}
      {field(path+'.nights',t('Số đêm','숙박 일수'),'number')}</details>
      <div className="he-tools"><button disabled={!i} onClick={()=>move(-1)}><ArrowUp/></button><button disabled={i===d.stays.length-1} onClick={()=>move(1)}><ArrowDown/></button>
      <button onClick={()=>{const key='opt-'+crypto.randomUUID();update('stays',[...d.stays,{...structuredClone(x),key}]);editStay(key)}}><Copy/>{t('Sao chép','복제')}</button>
      <button title={t('Gỡ liên kết dịch vụ và đổi gói mặc định trước khi xóa','기본값 및 서비스 연결을 먼저 해제하세요')} disabled={x.key===d.staysDefault||Object.values(x.services||{}).some(v=>v!=='extra')} onClick={()=>{if(confirm(t('Xóa gói ','패키지 삭제 ')+display(x.label)+'?')){update('stays',d.stays.filter((s:Data)=>s.key!==x.key));editStay('')}}}><Trash2/></button></div>
      <button onClick={()=>editStay('')}>{t('Xong','완료')}</button></div></Modal>}
   </div>
 })}
 </section>
 <section><h3>{tabs[2]}<button onClick={()=>change(2)}>{t('Chi tiết','상세')}</button></h3>
 {d.experiences.map((x:Data,i:number)=>x.upgradePrice&&<div key={i} className="hc-row"><b>{display(x.title)}</b><MarketFields value={x.upgradePrice} change={v=>update('experiences.'+i+'.upgradePrice',v)}/></div>)}</section>
 <details><summary>{t('Phụ thu theo mùa','시즌 추가 요금')}</summary>
 {(d.seasons||[]).map((x:Data,i:number)=><fieldset key={i}><div className="he-grid">{field('seasons.'+i+'.from',t('Từ ngày','시작일'),'date')}{field('seasons.'+i+'.to',t('Đến ngày','종료일'),'date')}</div>
 <MarketFields value={x.price} change={v=>update('seasons.'+i+'.price',v)}/><button onClick={()=>update('seasons',d.seasons.filter((_:Data,j:number)=>i!==j))}>{t('Gỡ','삭제')}</button></fieldset>)}
 <button onClick={()=>update('seasons',[...(d.seasons||[]),{price:blank}])}>+ {t('Thêm phụ thu','추가 요금')}</button></details></div>
 <aside><h3><Calculator size={17}/>{t('Tính thử giá','요금 계산')}</h3>
 {current?.image&&<img src={media(current.image)} alt={display(current.label)}/>}
 <label>{t('Gói nghỉ dưỡng','패키지')}<select value={config.stayId||''} onChange={e=>setTest({...test,stayId:e.target.value,upgradeIds:test.upgradeIds.filter((k:string)=>(stays.find((x:Data)=>x.key===e.target.value)?.services?.[k]||'extra')==='extra')})}>{stays.map((x:Data)=><option key={x.key} value={x.key}>{display(x.label)}</option>)}</select></label>
 <label>{t('Tiền tệ','통화')}<select value={test.currency} onChange={e=>setTest({...test,currency:e.target.value})}><option>KRW</option><option>VND</option></select></label>
 <label>{t('Ngày khởi hành','출발일')}<input type="date" value={test.serviceDate||''} onChange={e=>setTest({...test,serviceDate:e.target.value})}/></label>
 {extras.filter((x:Data)=>available(x)!=='unavailable').map((x:Data)=><label key={x.upgradeKey}><input type="checkbox" disabled={available(x)==='included'} checked={available(x)==='included'||config.upgradeIds.includes(x.upgradeKey)} onChange={e=>setTest({...test,upgradeIds:e.target.checked?[...config.upgradeIds,x.upgradeKey]:config.upgradeIds.filter((k:string)=>k!==x.upgradeKey)})}/>{display(x.title)} · {available(x)==='included'?t('Đã gồm','포함'):t('Cộng thêm','추가 요금')}</label>)}
 <div className="hc-summary">{t('Tổng dự kiến cho 2 người','2인 예상 총액')} · {current?.nights??d.nights} {t('đêm','박')}
 {result?.testKey===testKey&&result?(result.error?<button onClick={simulate}>{t('Kiểm tra lại giá','요금 다시 확인')}</button>:
 [result,result.alternate].filter(Boolean).map((price:Data)=><div key={price.currency}>
 <small>{t('Giá gốc','기본 요금')} {price.baseAmount.toLocaleString()}
 {price.seasonAmount!==0&&<> · {t('Theo mùa','시즌')} {price.seasonAmount.toLocaleString()}</>}
 {price.upgrades.map((u:Data)=>' + '+u.amount.toLocaleString())}</small>
 <strong>{price.total.toLocaleString()} {price.currency}</strong></div>)):'—'}</div>
 {record.slug&&<a href={'/marketplace/products/'+record.slug} target="_blank" rel="noreferrer">{t('Xem sản phẩm','상품 보기')}</a>}</aside>
 </div>}
 {tab===0&&<>{['occasions'].map(k=><div key={k}>{rows(k,t('Dịp đặc biệt','여행 목적'),()=>({key:'opt-'+crypto.randomUUID(),label:pair()}),p=><>{field(p+'.label.ko','한국어')}{field(p+'.label.vi','Tiếng Việt')}</>)}
 {field(k+'Default',t('Mặc định','기본값'),'select',Object.fromEntries(d[k].map((o:Data)=>[o.key,o.label[locale]])))}</div>)}

 <div className="he-box"><h3>{t('Dịch vụ nâng cấp theo yêu cầu','선택 서비스')}</h3>
 {d.experiences.filter((x:Data)=>x.optional).map((x:Data,i:number)=><p key={i}>{display(x.title)}</p>)}
 <button onClick={()=>change(2)}>{tabs[2]}</button></div>
 {field('maxLength',t('Ký tự tối đa cho yêu cầu riêng (1–1000)','요청 사항 글자 수 (1–1000)'),'number')}
 <details className="he-box"><summary>{t('Nhãn biểu mẫu KO/VI','상담 양식 문구')}</summary>{Object.keys(fresh().document.labels).map(k=>bi('labels.'+k,fresh().document.labels[k][locale]))}</details></>}
 {tab===6&&<><label>{t('Giá vốn · VND','원가 · VND')}<input type="number" min="0" value={d.costVnd??''} onChange={e=>update('costVnd',e.target.value===''?null:Number(e.target.value))}/></label>{field('supplier',t('Nhà cung cấp','공급업체'))}{field('internal',t('Ghi chú điều hành','운영 메모'),'textarea')}</>}
 {tab===7&&<> <WebsiteChannels homepage value={d.placements||[]} change={p=>update('placements',p)} locked={busy}/>
 <PublicationChecklist check={checkPublication} open={openIssue}/></>}
 </fieldset></div></div></MediaScope.Provider>
}
