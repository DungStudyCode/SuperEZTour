import {ProductIdentity,WebsiteActions,WebsiteBadges,WebsiteChannels,WebsiteChecks} from './WebsiteControls';
import {ActivityPhotos,ActivityActions,ActivityToggle,useActivityPanels} from './itinerary/ActivityControls';
import {MediaScope} from './media/mediaQuery';
import {MarketFields} from './MarketPricing';
import {ExtraActions} from './Lifecycle';
import {useState,useEffect,type ReactNode} from 'react';
import {Link,useNavigate} from 'react-router-dom';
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
export function HoneymoonList(){
 const {api}=useSession(),{t,locale}=useLocale(),choices:Data=useChoices();
 const [q,search]=useState(''),[dest,pick]=useState(''),[status,filter]=useState('');
 const result=useQuery({queryKey:['honeymoon'],queryFn:({signal})=>api.get<{items:Data[]}>(root,'honeymoon',signal)});
 const rows=(result.data?.items||[]).filter(x=>(!dest||x.primary_destination_id===dest)&&(!status||[x.publication,x.salesStatus].includes(status))&&[x.id,x.productCode,x.name_ko,x.name_vi,x.slug].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
 return <div className="daily-admin hm-admin"><header><h1>Honeymoon <em>{rows.length}</em></h1><Link className="da-primary" to={home+'/new'}>＋ {t('Thêm gói','패키지 추가')}</Link></header>
 <div className="da-filters"><input type="search" placeholder={t('Tên, mã sản phẩm hoặc UUID','상품명, 상품 코드 또는 UUID')} value={q} onChange={e=>search(e.target.value)}/>
 <select value={dest} onChange={e=>pick(e.target.value)}><option value="">{t('Mọi điểm đến','전체 지역')}</option>{Object.entries(DESTINATION_LABELS).map(([k,v])=><option key={k} value={k}>{v[locale]}</option>)}</select>
 <select value={status} onChange={e=>filter(e.target.value)}><option value="">{t('Mọi trạng thái','모든 상태')}</option>{Object.entries({...choices.publication,...choices.salesStatus}).map(([k,v])=><option key={k} value={k}>{String(v)}</option>)}</select></div>
 {result.error?<ErrorMessage error={result.error}/>:result.isPending?'…':<div className="hm-table"><table><thead><tr>{[t('Gói','상품'),t('Điểm đến','지역'),t('Trạng thái','상태'),t('Thao tác','관리')].map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{rows.map(x=><tr key={x.id}><td><Link className="da-title" to={home+'/'+x.id}>{x.cover_url&&<img src={x.cover_url.replace('/catalog/media/','/admin/catalog/media/')} alt=""/>}<span>{x.name_ko}<small>{x.name_vi}</small></span></Link><ProductIdentity record={x}/></td>
 <td>{DESTINATION_LABELS[x.primary_destination_id]?.[locale]}<small>{x.duration_nights} {t('đêm','박')}</small></td><td>{choices.publication[x.publication]}<small>{choices.salesStatus[x.salesStatus]}</small></td>
 <td><ExtraActions id={x.id} published={x.publication==="published"}/>{x.managed&&<a href={preview(x.id,locale)} target="_blank" rel="noreferrer">{t('Xem trước','미리 보기')}</a>}</td></tr>)}</tbody></table></div>}</div>
}
export function HoneymoonEditor({id}:{id?:string}){
 const panels=useActivityPanels();
 const {api}=useSession(),{t,locale}=useLocale(),nav=useNavigate(),dest=useCatalogDestinations(),choices:Data=useChoices(),client=useQueryClient();
 const [record,setRecord]=useState<Data>(fresh),[tab,change]=useState(0),[busy,lock]=useState(false),[dirty,edit]=useState(false),[error,report]=useState<unknown>(),[issue,mark]=useState(''),[notice,tell]=useState('');
 const query=useQuery({queryKey:['honeymoon',id],enabled:!!id,refetchOnWindowFocus:false,queryFn:({signal})=>api.get<Data>(root+'/'+id,'honeymoon',signal)});
 useEffect(()=>{if(query.data&&!dirty)setRecord(query.data.legacy?{...query.data,document:{...fresh().document,...query.data.document}}:query.data)},[query.data,dirty]);
 useEffect(()=>{const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue=''}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty]);
 const d=record.document;
 const tabs=[t('Thông tin chung','기본 정보'),t('Hình ảnh','사진'),t('Trải nghiệm','체험'),t('Lịch trình','일정'),t('Dịch vụ và chính sách','서비스 및 정책'),t('Cấu hình tư vấn','상담 설정'),t('Quản lý nội bộ','내부 관리'),t('Hiển thị website','웹사이트 노출')];
 function update(p:string,v:any){
   setRecord(prev=>{const next=structuredClone(prev),keys=p.split('.'),last=keys.pop()!;
     const parent=keys.reduce((o,k)=>o[k],p==='publication'||p==='salesStatus'?next:next.document);
     parent[last]=v;
     if(p==='days'&&prev.document.days.length!==v.length)next.document.nights=Math.max(0,v.length-1);
     if(['stays','occasions'].includes(p)&&!v.some((o:Data)=>o.key===next.document[p+'Default']))next.document[p+'Default']=v[0]?.key||'';
     return next});
   edit(true);tell('');
 }
 const get=(p:string)=>p.split('.').reduce((o,k)=>o?.[k],d);
 function field(p:string,title:string,type='text',options?:Data){
   const props={name:p,value:(choices[p]?record[p]:get(p))??'','aria-invalid':issue===p||issue===p.replace(/\.(ko|vi)$/,'')&&!get(p),onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>update(p,type==='number'?Number(e.target.value):e.target.value)};
   return <label key={p}>{title}{options?<select {...props}>{Object.entries(options).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>:type==='textarea'?<textarea rows={3} {...props}/>:<input type={type} min={0} {...props}/>}</label>
 }
 const bi=(p:string,title:string,long=false)=><fieldset key={p}><legend>{title}</legend><div className="daily-pair">{field(p+'.ko','한국어',long?'textarea':'text')}{field(p+'.vi','Tiếng Việt',long?'textarea':'text')}</div></fieldset>;
 const periodLabels:Record<string,string>={arrival:t('Đến nơi','도착'),morning:t('Sáng','오전'),afternoon:t('Chiều','오후'),evening:t('Tối','저녁'),departure:t('Khởi hành','출발')};
 function rows(path:string,title:string,make:(()=>Data)|null,render:(p:string,x:Data,i:number)=>ReactNode){
   const values:Data[]=get(path);
   const timeline=path.endsWith('.activities');
   const keys=values.map((_,i)=>path+'.'+i);
   function add(){
     if(!make)return;
     const item=make();
     if(timeline){
       const last=values.at(-1);
       const complete=last?.title?.vi?.trim()&&last.title.ko?.trim()&&last.description?.vi?.trim()&&last.description?.ko?.trim();
       panels.added(path+'.'+values.length,complete?keys.at(-1):undefined);
     }
     update(path,[...values,item]);
   }
   function remap(order:number[]){
     if(!timeline&&path!=='days')return;
     // These rows have no stored IDs. Move display state only, never add keys to the document.
     const retained:string[]=[];
     const affected=[...panels.closed].filter(key=>key.startsWith(path+'.'));
     order.forEach((old,i)=>{
       for(const key of affected)if(key===keys[old]||key.startsWith(keys[old]+'.'))
         retained.push(keys[i]+key.slice(keys[old].length));
     });
     panels.fold(affected,false);panels.fold(retained,true);
   }
   function move(i:number,j:number){const order=values.map((_,k)=>k);order.splice(j,0,...order.splice(i,1));remap(order);const next=[...values];next.splice(j,0,...next.splice(i,1));update(path,next)}
   function remove(i:number){
     if(path==='gallery'&&[d.experiences,d.days].some(xs=>JSON.stringify(xs).includes(values[i].id))){tell(t('Gỡ ảnh khỏi lịch trình và trải nghiệm trước.','먼저 일정과 체험에서 사진을 해제하세요.'));return}
     remap(values.map((_,k)=>k).filter(k=>k!==i));
     const next=values.filter((_,j)=>i!==j);update(path,next);
     if(path==='gallery'&&values[i].id===d.coverId)update('coverId',next[0]?.id||'');
   }
   return <section className="daily-collection" key={path} data-group={path}><div className="da-section"><h2>{title} · {values.length}</h2>{timeline?<ActivityActions panels={panels} keys={keys} add={add} disabled={busy}/>:make&&<button data-add={path} onClick={add}>＋ {t('Thêm','추가')}</button>}</div>
    {values.map((x,i)=><div className="daily-row" key={x.key||x.id||i}
      onDragOver={e=>{if(path==='gallery'&&e.dataTransfer.types.includes('application/x-honeymoon'))e.preventDefault()}}
      onDrop={e=>{if(path!=='gallery')return;const id=e.dataTransfer.getData('application/x-honeymoon');const from=values.findIndex(v=>v.id===id);if(from>=0){e.preventDefault();move(from,i)}}}>
      <div className="daily-order"><strong draggable={path==='gallery'} onDragStart={e=>e.dataTransfer.setData('application/x-honeymoon',x.id)}>{path==='gallery'?'⠿ ':''}{i+1}</strong>
    {timeline&&<ActivityToggle panels={panels} itemKey={keys[i]} index={i} title={x.title?.[locale]||x.title?.vi||x.title?.ko}
      time={periodLabels[x.period]} image={x.images?.[0]?media(x.images[0]):undefined}/>}
    <button disabled={!i} onClick={()=>move(i,i-1)}>↑</button><button disabled={i===values.length-1} onClick={()=>move(i,i+1)}>↓</button>
    <button onClick={()=>remove(i)}>{t('Xóa','삭제')}</button></div><div {...(timeline?panels.body(keys[i]):{})}>{render(path+'.'+i,x,i)}</div></div>)}
    {timeline&&<ActivityActions bottom panels={panels} keys={keys} add={add} disabled={busy}/>}</section>
 }
 function picker(p:string,many=true){
  const ids=many?get(p):[get(p)];
  return <>{many&&p.includes(".activities.")&&<ActivityPhotos ids={ids} src={media} disabled={busy} onChange={values=>update(p,values)}/>}<div className="da-picker" data-pick={p}><LibraryButton mode={many?'multi':'single'} disabled={busy} choose={items=>{
    choosePhotos(items);update(p,many?[...new Set([...ids,...items.map(x=>x.id)])]:items[0].id);
  }}/>{d.gallery.map((x:Data,i:number)=><button key={x.id} aria-pressed={ids.includes(x.id)} onClick={()=>update(p,many?(ids.includes(x.id)?ids.filter((v:string)=>v!==x.id):[...ids,x.id]):x.id)}><img src={media(x.id)} alt={x.alt[locale]||String(i+1)}/>{ids.includes(x.id)&&<span>{ids.indexOf(x.id)+1}</span>}</button>)}</div></>
 }
 function choosePhotos(items:MediaAsset[]){
   const gallery=[...d.gallery];
   for(const asset of items){
    if(!gallery.some(x=>x.id===asset.id))gallery.push({id:asset.id,alt:{vi:asset.altVi||'',ko:asset.altKo||''},caption:pair(),concept:false,credit:asset.author||'',source:asset.source?.startsWith('https://')?asset.source:'',license:asset.license?.startsWith('https://')?asset.license:''});
   }
   update('gallery',gallery);if(!d.coverId)update('coverId',gallery[0]?.id||'');
 }
 async function save(publication=record.publication,salesStatus=record.salesStatus){
   lock(true);report(null);mark('');tell('');
   try{
     const {data}=await api.write<Data>(root,'honeymoon',{...record,publication,salesStatus});
     client.setQueryData(['honeymoon',data.id],data);void client.invalidateQueries({queryKey:['honeymoon'],exact:true});
     setRecord(data);edit(false);tell(t('Đã lưu','저장됨'));if(!id)nav(home+'/'+data.id,{replace:true});
   }catch(e){
     if(e instanceof RangeError){tell(t('Nội dung quá dài. Rút gọn mô tả hoặc giảm số ảnh trong album.','내용이 너무 깁니다. 설명이나 앨범 사진 수를 줄여 주세요.'));return}
     report(e);if(e instanceof AdminError&&e.fields.length){
     const p=e.fields[0].path;mark(p);if(p.includes('activities'))panels.expand();
     const index=['','gallery|coverId','experiences','days','includes|excludes|faq|policies','labels|maxLength|stays|occasions|price','internal|supplier','publication|salesStatus'].findIndex(x=>x&&new RegExp('^('+x+')').test(p));
     change(Math.max(index,0));tell(t('Kiểm tra mục đã đánh dấu và nội dung KO/VI.','표시된 항목과 번역을 확인하세요.'));
     requestAnimationFrame(()=>document.querySelector<HTMLElement>('.hm-admin [aria-invalid=true]')?.focus());
   }}finally{lock(false)}
 }
 if(id&&query.error)return <ErrorMessage error={query.error}/>;
 if(id&&!record.id)return <p>…</p>;
 const pairs=(p:string,title:string)=>rows(p,title,()=>pair(),path=>bi(path,title,true));
 return <MediaScope.Provider value={{destination:d.destination,category:'honeymoon',ids:d.gallery.map((x:Data)=>x.id)}}><div className="daily-admin hm-admin"><header><div><Link to={home}>← Honeymoon</Link><h1>{d.name[locale]||t('Gói mới','새 패키지')}</h1>
 <small>{dirty?t('Có thay đổi chưa lưu','저장되지 않은 변경사항'):id?choices.publication[record.publication]:t('Chưa lưu','저장 전')}</small></div>
 <div className="daily-actions">{id&&!record.legacy&&<a href={preview(id,locale)} target="_blank" rel="noreferrer">{t('Xem bản đã lưu','저장본 보기')}</a>}
 <WebsiteBadges record={record}/>
 <WebsiteActions record={record} inquiry={!d.price?.amount} disabled={busy} dirty={dirty}
  onAction={a=>void save(a==='hide'?'unpublished':'published',a==='hide'||a==='pause'?'closed':d.price?.amount?'open':'inquiry')}/>
 <button className="da-primary" disabled={busy||!dirty} onClick={()=>void save()}>{busy?'…':record.publication==='published'?t('Lưu thay đổi','변경 저장'):t('Lưu','저장')}</button></div></header>
 {record.legacy&&<p className="da-notice">{t('Gói hiện có. Lưu để thay nội dung và album bằng gói Honeymoon mới trên cùng đường dẫn.','기존 상품입니다. 저장하면 같은 주소의 상품 내용과 앨범이 교체됩니다.')}</p>}{!!error&&<ErrorMessage error={error}/>}{notice&&<p role="status" className="da-notice">{notice}</p>}
 <div className="da-workspace"><nav>{tabs.map((title,i)=><button key={i} aria-pressed={tab===i} onClick={()=>{change(i);window.scrollTo(0,0)}}>{i+1}. {title}</button>)}</nav>
 <fieldset className="daily-panel" disabled={busy}><h2>{tabs[tab]}</h2>
 {tab===0&&<>{bi('name',t('Tên gói','상품명'))}{field('destination',t('Điểm đến','여행지'),'select',{'':t('Chọn điểm đến','선택'),...Object.fromEntries((dest.data?.items||[]).map(o=>[o.id,DESTINATION_LABELS[o.id]?.[locale]||o.id]))})}
 <p>{d.days.length} {t('ngày theo lịch trình · 2 người lớn','일 일정 · 성인 2명')}</p>{field('nights',t('Số đêm','숙박 일수'),'number')}
 {bi('subtitle',t('Tiêu đề phụ','부제'))}{bi('summary',t('Tóm tắt','요약'),true)}{bi('overview',t('Giới thiệu','소개'),true)}{pairs('highlights',t('Điểm nổi bật','주요 특징'))}</>}
 {tab===1&&<><LibraryButton disabled={busy} choose={items=>choosePhotos(items)}/>
 {rows('gallery',t('Album ảnh','사진 앨범'),null,(p,a)=><div className="da-media"><div><img src={media(a.id)} alt={a.alt[locale]}/><button aria-pressed={d.coverId===a.id} onClick={()=>update('coverId',a.id)}>{d.coverId===a.id?'✓ ':''}{t('Ảnh bìa','대표 사진')}</button>
 <label><input type="checkbox" name={p+'.concept'} checked={a.concept} onChange={e=>update(p+'.concept',e.target.checked)}/>{t('Ảnh minh họa','예시 이미지')}</label></div>
 <div>{bi(p+'.alt',t('Mô tả ảnh','대체 텍스트'))}{bi(p+'.caption',t('Chú thích','캡션'))}{field(p+'.credit',t('Tác giả, tác phẩm và quyền sử dụng','작가, 작품 및 이용 권한'))}{field(p+'.source',t('Liên kết nguồn','출처 링크'),'url')}{field(p+'.license',t('Liên kết giấy phép','라이선스 링크'),'url')}</div></div>)}</>}
 {tab===2&&rows('experiences',tabs[2],()=>({title:pair(),description:pair(),image:'',optional:false}),(p,x)=><>{bi(p+'.title',t('Tên trải nghiệm','체험명'))}{bi(p+'.description',t('Nội dung','설명'),true)}
 <label><input type="checkbox" name={p+'.optional'} checked={x.optional} onChange={e=>update(p+'.optional',e.target.checked)}/>{t('Tùy chọn báo giá riêng','선택 별도 견적')}</label>{picker(p+'.image',false)}</>)}
 {tab===3&&rows('days',t('Ngày','일차'),()=>({title:pair(),summary:pair(),activities:[],images:[]}),(p,_x,i)=><>{bi(p+'.title',t('Ngày ','일차 ')+(i+1))}{bi(p+'.summary',t('Chủ đề','주제'),true)}{picker(p+'.images')}
 {rows(p+'.activities',t('Hoạt động','활동'),()=>({title:pair(),description:pair(),period:'morning',images:[]}),a=><>
 {field(a+'.period',t('Thời điểm','시간대'),'select',periodLabels)}
 {bi(a+'.title',t('Hoạt động','활동'))}{bi(a+'.description',t('Mô tả','설명'),true)}{picker(a+'.images')}</>)}</>)}
 {tab===4&&<>{pairs('includes',t('Dự kiến bao gồm','포함 예정'))}{pairs('excludes',t('Không bao gồm','불포함'))}
 {rows('policies',t('Chính sách','정책'),()=>({title:pair(),body:pair()}),p=><>{bi(p+'.title',t('Tiêu đề','제목'))}{bi(p+'.body',t('Nội dung','내용'),true)}</>)}
 {rows('faq','FAQ',()=>({question:pair(),answer:pair()}),p=><>{bi(p+'.question',t('Câu hỏi','질문'))}{bi(p+'.answer',t('Trả lời','답변'),true)}</>)}</>}
 {tab===5&&<>{['stays','occasions'].map((k,i)=><div key={k}>{rows(k,i?t('Dịp đặc biệt','여행 목적'):t('Hạng lưu trú','숙소 유형'),()=>({key:'opt-'+crypto.randomUUID(),label:pair()}),p=>bi(p+'.label',t('Lựa chọn','선택지')))}
 {field(k+'Default',t('Mặc định','기본값'),'select',Object.fromEntries(d[k].map((o:Data)=>[o.key,o.label[locale]])))}</div>)}
 <fieldset><legend>{t('Giá trọn gói cho hai khách','2인 패키지 요금')}</legend>
 <label><input type="checkbox" checked={!!d.price} onChange={e=>update('price',e.target.checked?{amount:null,manualKrw:null,method:'automatic'}:null)}/>
 {t('Thiết lập giá bán','판매가 설정')}</label>
 {d.price&&<MarketFields value={d.price} change={v=>update('price',v)}/>}</fieldset>
 {field('maxLength',t('Ký tự tối đa cho yêu cầu riêng (1–1000)','요청 사항 글자 수 (1–1000)'),'number')}
 {Object.keys(fresh().document.labels).map(k=>bi('labels.'+k,fresh().document.labels[k][locale]))}</>}
 {tab===6&&<>{field('supplier',t('Nhà cung cấp','공급업체'))}{field('internal',t('Ghi chú điều hành','운영 메모'),'textarea')}</>}
 {tab===7&&<><div className="da-summary">{d.coverId&&<img src={media(d.coverId)} alt=""/>}<div><strong>{d.name.ko}</strong><p>{d.name.vi}</p>{d.days.length} {t('ngày','일')} · {d.gallery.length} {t('ảnh','사진')} · {d.experiences.length} {t('trải nghiệm','체험')}</div></div>
 <WebsiteChannels value={d.placements||[]} change={p=>update('placements',p)} locked={busy}/>
 <WebsiteChecks kind="honeymoon" record={record} document={d}/>
 <p>{t('Gói riêng cho 2 người · Chỉ tư vấn báo giá.','성인 2인 전용 · 상담 후 견적 안내')}</p>
 {id&&record.publication==='published'&&<a href={'/marketplace/products/'+record.slug} target="_blank" rel="noreferrer">{t('Mở trang khách','상품 페이지')}</a>}</>}
 </fieldset></div></div></MediaScope.Provider>
}
