import {useEffect,useState,type ReactNode} from 'react';
import {Pencil,Plus,Trash2,Search} from 'lucide-react';
import {line,type Item,type Line,type Seed,type Ledger,type Draft} from './Quotation';
import './QuoteComposer.css';

type Package={id:string;name:{vi:string;ko:string}};
type Product=Item&{slug:string;illustrative:boolean;destinationIds:string[];durationNights?:number;itinerary?:Array<{activities:Array<{startTime:string;endTime:string;titleVi:string;titleKo:string;descriptionVi:string;descriptionKo:string;image?:{url:string}}>}>;content?:Array<{type:string;title?:{ko:string;vi:string};body?:{ko:string;vi:string}}>};
async function catalog(path:string,signal?:AbortSignal){
 const res=await fetch('/api/v1/catalog/products'+path,{signal});
 if(!res.ok)throw Error();
 return res.json();
}
type Props={form:Draft;change:(p:Partial<Draft>)=>void;ledger:Ledger;vi:boolean;v:boolean;currency:(b:boolean)=>void;seed?:Seed;chat:ReactNode;actions:ReactNode;dirty:boolean};
export function Composer({form,change,ledger,vi,v,currency,seed,chat,actions,dirty}:Props){
 const t=(viText:string,koText:string)=>vi?viText:koText;
 const {lines,plan:p}=form;
 const [ready,done]=useState(false);
 const [day,pick]=useState(0),[open,edit]=useState(-1),[target,choose]=useState<number>(),[q,search]=useState(''),[dest,filter]=useState(false),[duration,match]=useState(false),[items,set]=useState<Product[]>([]),[failure,fail]=useState(false),[loading,load]=useState(false);
 const [packages,options]=useState<Package[]>([]),[pricingError,warn]=useState(false);
 const [ages,setAges]=useState<string[]>(()=>Array.from({length:seed?.children||0},(_,i)=>String(seed?.ages?.[i]??'')));
 const slug=p?.tour?lines[0]?.slug:undefined;
 useEffect(()=>{
  options([]);
  if(!slug)return;
  const ac=new AbortController();
  catalog('/'+slug+'/pricing',ac.signal).then(r=>{if(!ac.signal.aborted)options(r.packages||[])}).catch(()=>{});
  return ()=>ac.abort();
 },[slug]);
 async function estimate(l:Line,packageId:string){
  if(!l.slug||!seed?.adults||ages.includes(''))return null;
  const body=JSON.stringify({adults:seed.adults,childAges:ages.map(Number),departureDate:p?.start||null,packageId:packageId||null,surchargeIds:seed.items.some(i=>i.productId===l.productId)?seed.surcharges||[]:[]});
  try{
   const [krw,vnd]=await Promise.all(['KRW','VND'].map(async currency=>{
    const r=await fetch('/api/v1/catalog/products/'+l.slug+'/pricing/estimate?currency='+currency,{method:'POST',headers:{'Content-Type':'application/json'},body});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(String(data.revision)!==l.revision||data.currency!==currency||!Number.isSafeInteger(data.total))throw Error();
    return data;
   }));
   return {krw:krw.total,vnd:vnd.total,conditions:vnd.terms.conditions};
  }catch{return null}
 }
 async function reprice(id:string){
  if(!base)return;
  load(true);
  const value=await estimate(base,id);
  load(false);warn(!value);
  if(!value)return;
  const name=packages.find(x=>x.id===id)?.name;
  change({lines:[{...base,qty:1,packageId:id,option:name?.vi||'',optionKo:name?.ko||'',krw:value.krw,vnd:value.vnd},...lines.slice(1)],termsKo:value.conditions.ko,termsVi:value.conditions.vi});
 }
 const preferred=seed?.items.map(i=>i.productId)||[];
 const tour=target===-1;
 useEffect(()=>{
  if(target===undefined)return;
  const ac=new AbortController();
  set([]);done(false);fail(false);
  const timer=setTimeout(async()=>{
   try{
    const params=new URLSearchParams({limit:'12'});
    if(dest&&seed?.destination)params.set('destination',seed.destination);
    if(tour)params.set('category','private-tours');
    const found:Product[]=[];
    for(let page=1;page<=100;page++){
     params.set('page',String(page));
     if(q.trim())params.set('q',q.trim());
     const {items,hasMore}=await catalog('?'+params,ac.signal);
     found.push(...items.filter((i:Product)=>!i.illustrative&&(!duration||Number(i.durationNights)+1===p?.days)&&[i.productCode,i.name?.vi,i.name?.ko].join(' ').toLowerCase().includes(q.trim().toLowerCase())));
     if(!hasMore)break;
    }
    if(ac.signal.aborted)return;
    done(true);set(found.sort((a,b)=>Number(preferred.includes(b.id))-Number(preferred.includes(a.id))));
   }catch{if(!ac.signal.aborted)fail(true)}
  },240);
  return ()=>{clearTimeout(timer);ac.abort()};
 },[target,dest,duration,q,p?.days]);
 if(!p)return null;
 const base=p.tour?lines[0]:undefined;
 const missing=p.tour&&!base;
 const invalid=lines.some(l=>!l.vi.trim()||!l.ko.trim()||!l.qty||((!l.billing||l.billing==='extra')&&(!l.krw||!l.vnd)));
 const active=Math.min(day,p.days-1);
 const date=(i:number)=>p.start?new Date(Date.parse(p.start)+86400000*i).toISOString().slice(0,10):'';
 const patch=(index:number,fields:Partial<Line>)=>change({lines:lines.map((l,i)=>i===index?{...l,...fields}:l)});
 function insert(l:Line,index:number){
  const next=lines.slice(),old=lines[index];
  next[index]={...l,day:old?.day??active,from:old?.from,to:old?.to,billing:old?.billing||'extra'};
  change({lines:next});edit(index);choose(undefined);
 }
 async function select(item:Product){
  if(tour&&lines.length&&!confirm(t('Thay lịch trình và giá hiện tại bằng tour này?','일정과 가격을 교체할까요?')))return;
  load(true);
  try{
   const detail:Product=await catalog('/'+item.slug);
   const l={...line(detail),slug:detail.slug};
   if(!tour){insert(l,target!);return}
   const source=seed?.items.find(x=>x.productId===detail.id&&Number(x.productRevision??x.revision)===detail.revision);
   const days=Math.max(detail.itinerary?.length||0,detail.durationNights!=null?detail.durationNights+1:p!.days);
   const schedule=detail.itinerary?.flatMap((d,day)=>d.activities.map(a=>({...line({cover:a.image}),day,billing:'included',from:a.startTime,to:a.endTime,vi:a.titleVi,ko:a.titleKo,option:a.descriptionVi||'',optionKo:a.descriptionKo||''})))||[];
   const policies=detail.content?.filter(x=>/policy|terms|cancel/i.test(x.type))||[];
   const sections=(prefix:string)=>{
    const content=detail.content?.filter(x=>x.type?.toLowerCase().startsWith(prefix))||[];
    const text=(lang:'vi'|'ko')=>content.map(x=>x.body?.[lang]).filter(Boolean).join('\n');
    return {vi:text('vi'),ko:text('ko')};
   };
   const terms=(lang:'ko'|'vi')=>policies.map(x=>x.body?.[lang]).filter(Boolean).join('\n');
   const chosen=source?line(source):l;
   const packageId=source?seed?.packageId||source.configuration?.packageId||'':'';
   const value=await estimate(l,packageId);
   warn(!value);
   change({title:vi?l.vi:l.ko,plan:{...p!,tour:true,days,destination:seed?.destinationName?.(detail.destinationIds[0]),included:sections('includ'),excluded:sections('exclud')},discountK:0,discountV:0,termsVi:value?.conditions.vi||terms('vi'),termsKo:value?.conditions.ko||terms('ko'),lines:[{...l,packageId,day:0,option:chosen.option,optionKo:chosen.optionKo,krw:value?.krw??(source?chosen.krw:0),vnd:value?.vnd??(source?chosen.vnd:0),qty:value?1:chosen.qty},...schedule]});
   choose(undefined);edit(-1);pick(0);
  }catch{fail(true)}finally{load(false)}
 }
 const total=(vnd:boolean)=>lines.reduce((sum,l)=>sum+(!l.billing||l.billing==='extra'?l.qty*(vnd?l.vnd:l.krw)+(vnd?l.extraV:l.extraK):0),0)-(vnd?form.discountV:form.discountK);
 const money=(n:number)=>n.toLocaleString(vi?'vi-VN':'ko-KR')+(v?' ₫':' ₩');
 const budget=seed?.budget;
 const finance=ledger.internal;
 const days=Array.from({length:p.days},(_,i)=>i);
 const field=(label:string,value:string|number,set:(s:string)=>void,type=typeof value==='number'?'number':'text')=><label>{label}<input type={type} min={type==='number'?0:undefined} value={value} onChange={e=>set(e.target.value)}/></label>;
 const amount=(label:string,value:number,set:(n:number)=>void)=>field(label,value,x=>set(Math.max(0,Math.floor(Number(x)))));
 const picker=target!==undefined&&<div className="qc-picker">
 <div className="qc-flex"><Search size={18}/><input type="search" autoFocus placeholder={t('Mã hoặc tên','코드 또는 이름')} value={q} onChange={e=>search(e.target.value)}/><button onClick={()=>choose(undefined)}>×</button></div>
 <div className="qc-flex">{seed?.destination&&<button aria-pressed={dest} onClick={()=>filter(!dest)}>{seed.destination}</button>}<button aria-pressed={duration} onClick={()=>match(!duration)}>{p.days} {t('ngày','일')}</button></div>
 {failure?t('Không tải được Catalog','카탈로그 로드 실패'):items.length===0?(ready?t('Không có kết quả','검색 결과 없음'):'…'):items.map(i=><button key={i.id} disabled={loading} onClick={()=>select(i)}>{preferred.includes(i.id)&&'★ '}{vi?i.name?.vi:i.name?.ko} · {i.productCode}</button>)}
 </div>;
 function editor(l:Line,i:number){
  return <div className="qc-fields">
  {field('VI',l.vi,vi=>patch(i,{vi}))}{field('KO',l.ko,ko=>patch(i,{ko}))}
  {field(t('Nội dung VI','내용 VI'),l.option,option=>patch(i,{option}))}{field(t('Nội dung KO','내용 KO'),l.optionKo,optionKo=>patch(i,{optionKo}))}
  {l!==base&&<>
  <label>{t('Ngày','일차')}<select value={l.day??0} onChange={e=>{const day=Number(e.target.value);patch(i,{day,date:date(day)});pick(day)}}>{days.map(j=><option key={j} value={j}>{j+1} · {date(j)}</option>)}</select></label>
  <label>{t('Chi phí','요금')}<select value={l.billing||'extra'} onChange={e=>patch(i,{billing:e.target.value})}><option value="included">{t('Đã bao gồm','포함')}</option><option value="free">{t('Miễn phí','무료')}</option><option value="extra">{t('Tính thêm','추가')}</option></select></label>
  {field(t('Từ','시작'),l.from||'',from=>patch(i,{from}),'time')}{field(t('Đến','종료'),l.to||'',to=>patch(i,{to}),'time')}
  {!p?.tour&&<>{field(t('Ngày dùng','이용일'),l.date,date=>patch(i,{date,day:undefined}),'date')}{field(t('Ngày kết thúc','종료일'),l.end,end=>patch(i,{end}),'date')}</>}
  <button onClick={()=>{search('');choose(i)}}>{t('Thay dịch vụ','서비스 교체')}</button><button onClick={()=>{change({lines:lines.filter((_,j)=>j!==i)});edit(-1)}}><Trash2 size={15}/></button>
  </>}
  {(!l.billing||l.billing==='extra')&&<>
  {amount(t('Số lượng','수량'),l.qty,qty=>patch(i,{qty}))}<span/>
  {(['krw','vnd','extraK','extraV'] as const).map((k,j)=><div key={k}>{amount((j<2?t('Đơn giá','단가'):t('Phụ thu','추가 요금'))+(j%2?' ₫':' ₩'),l[k],n=>patch(i,{[k]:n}))}</div>)}</>}
  {ledger.finance&&<>{amount(t('Vốn ₩','원가 ₩'),l.costK||0,costK=>patch(i,{costK}))}{amount(t('Vốn ₫','원가 ₫'),l.costV||0,costV=>patch(i,{costV}))}</>}
  </div>
 }
 const overlap=lines.some((l,i)=>l.from&&l.to&&(l.from>=l.to||lines.some((m,j)=>j<i&&m.from&&m.to&&(m.day??m.date)===(l.day??l.date)&&m.from<l.to!&&l.from!<m.to)));
 return <div className="qc" ref={el=>{if(el)el.inert=loading}}>
 <div><div className="qc-card"><h3>{t('Thông tin khách','고객 정보')}</h3><strong>{seed?.customer}</strong><p>{vi?seed?.title:seed?.titleKo||seed?.title}</p>
 {budget&&<p>{t('Ngân sách','예산')} <b>{budget.maximum.toLocaleString()} {budget.currency}</b></p>}
 <p>{seed?.request}</p></div><div className="qc-card qc-chat">{chat}</div></div>
 <div className="qc-card">
 <div className="qc-cover" style={base?.image?{backgroundImage:'linear-gradient(90deg,#102b40db,#102b4030),url("'+base.image+'")'}:undefined}>
 <small>{base?.code||seed?.destination} · {p.days} {t('ngày','일')}</small>
 <h2>{base?(vi?base.vi:base.ko):t('Lịch trình chuyến đi','여행 일정')}</h2>
 <button onClick={()=>{search('');choose(-1)}}>{base?t('Đổi tour','투어 변경'):t('Chọn tour','투어 선택')}</button></div>
 {picker}
 {field(t('Hành trình','일정'),form.title,title=>change({title}))}
 <div className="qc-fields">{field(t('Khởi hành','출발일'),p.start,start=>{warn(!!base);change({plan:{...p,start}})},'date')}
 {amount(t('Số ngày','일수'),p.days,days=>change({plan:{...p,days:Math.min(365,Math.max(1,days,...lines.map(l=>(l.day??0)+1)))}}))}</div>
 <div className="qc-tabs">{days.map(i=><button key={i} aria-pressed={active===i} onClick={()=>pick(i)}>{t('Ngày','일차')} {i+1}</button>)}</div>
 <h3>{t('Ngày','일차')} {active+1} · {date(active)}</h3>
 {lines.map((l,i)=>({l,i})).filter(({l})=>l!==base&&(l.day??0)===active).sort((a,b)=>(a.l.from||'').localeCompare(b.l.from||'')).map(({l,i})=><div key={i}>
 <div className="qc-activity"><b>{l.from} {l.to}</b>{l.image&&<img alt="" src={l.image}/>}<div><strong>{vi?l.vi:l.ko}</strong><small>{l.billing==='included'?t('Đã bao gồm','포함'):l.billing==='free'?t('Miễn phí','무료'):money(l.qty*(v?l.vnd:l.krw)+(v?l.extraV:l.extraK))}</small></div>
 <button aria-label={t('Sửa','수정')} onClick={()=>edit(open===i?-1:i)}><Pencil size={15}/></button></div>
 {open===i&&editor(l,i)}</div>)}
 {!missing&&<div className="qc-flex"><button onClick={()=>{search('');choose(lines.length)}}><Plus size={15}/> Catalog</button>
 <button onClick={()=>insert(line({}),lines.length)}>+ {t('Hoạt động ngoài','외부 활동')}</button></div>}
 {base&&<details><summary>{t('Giá & gói tour','투어 가격 및 패키지')}</summary>
 {ages.map((age,i)=><div key={i}>{field(t('Tuổi trẻ em ','아동 나이 ')+(i+1),age,x=>setAges(ages.map((a,j)=>i===j?x:a)),'number')}</div>)}
 <select aria-label={t('Gói','패키지')} disabled={loading} value={base.packageId||''} onChange={e=>reprice(e.target.value)}><option value="">{t('Gói cơ bản','기본')}</option>{packages.map(x=><option key={x.id} value={x.id}>{vi?x.name.vi:x.name.ko}</option>)}</select>
 <button disabled={loading} onClick={()=>reprice(base.packageId||'')}>{t('Tính lại theo Catalog','가격 다시 계산')}</button>
 {pricingError&&<p>{t('Kiểm tra cấu hình khách hoặc nhập giá thỏa thuận.','인원을 확인하거나 합의 가격을 입력하세요.')}</p>}
 {editor(base,0)}</details>}
 <details><summary>{t('Điều khoản','약관')}</summary>{(['termsVi','termsKo'] as const).map(k=><label key={k}>{k.slice(-2).toUpperCase()}<textarea value={form[k]} onChange={e=>change({[k]:e.target.value})}/></label>)}</details>
 </div>
 <div><div className="qc-card">
 <div className="qc-flex"><h3>{t('Tổng hợp giá','견적 요약')}</h3><button onClick={()=>currency(!v)}>{v?'VND':'KRW'} ⇄</button></div>
 <p>{t('Dịch vụ','서비스')} · {lines.length}</p>
 {amount(t('Giảm giá','할인')+(v?' ₫':' ₩'),v?form.discountV:form.discountK,n=>change(v?{discountV:n}:{discountK:n}))}
 {amount(t('Cọc (%)','예약금 (%)'),p.deposit,deposit=>change({plan:{...p,deposit:Math.min(100,deposit)}}))}
 <div className="qc-total">{t('Tổng báo giá','총 견적')}<h2>{money(total(v))}</h2>{t('Cọc','예약금')} · {money(Math.round(total(v)*p.deposit/100))}</div>
 {budget&&total(budget.currency==='VND')>budget.maximum&&<p role="alert">{t('Vượt ngân sách','예산 초과')}</p>}
 {field(t('Hiệu lực đến','유효 기간'),form.expires,expires=>change({expires}),'date')}
 <select value={Number(p.bundle)} onChange={e=>change({plan:{...p,bundle:!!Number(e.target.value)}})}><option value="0">{t('Giá chi tiết','상세 가격')}</option><option value="1">{t('Giá trọn gói','패키지 가격')}</option></select>
 </div>
 {ledger.finance&&<div className="qc-card"><details><summary>{t('Tài chính nội bộ','내부 재무')}</summary>
 {finance&&!dirty&&finance.costs.length&&finance.costs.every(x=>x.krw&&x.vnd)?<p>{t('Lợi nhuận','이익')} {money(v?finance.profitV:finance.profitK)}</p>:t('Chưa đủ dữ liệu tính lợi nhuận','원가 정보 부족')}
 <textarea value={form.note} onChange={e=>change({note:e.target.value})}/></details></div>}
 <div className="qc-card">{dirty?t('Chưa lưu','미저장'):t('Đã lưu','저장됨')}
 {overlap&&<p role="alert">{t('Giờ trùng hoặc không hợp lệ','시간 중복 또는 오류')}</p>}
 {!form.expires&&<small>{t('Chọn hạn hiệu lực để gửi','유효 기간을 선택하세요')}</small>}
 {invalid&&<p role="alert">{t('Điền tên KO/VI, số lượng và cả hai đơn giá cho dịch vụ tính phí.','한·베 이름, 수량 및 유료 서비스의 두 통화 가격을 입력하세요.')}</p>}
 <fieldset disabled={loading||overlap||invalid||missing||!form.expires||!!base&&!p.start}>{actions}</fieldset></div>
 </div></div>
}
