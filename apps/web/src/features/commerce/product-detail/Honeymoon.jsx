import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {ProductMedia} from './ProductMediaGallery';
import ProductCode from './ProductCode';
import {displayCurrency,estimateContext,formattedMoney} from '../displayCurrency.js';
import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {Bookmark,Images,ChevronLeft,ChevronRight,X,Check,Minus,ChevronDown,MapPin,CalendarDays,UsersRound,Sparkle,Copy,ArrowDown,Plus,Sunrise,Sun,Sunset,PlaneLanding,PlaneTakeoff,Utensils,BedDouble,Car} from 'lucide-react';
import {seoulToday} from '@superez/contracts';
import {useCatalog,catalogPaths} from '../../../pages/Marketplace/catalogClient';
import {createItem,checkProduct,honeymoonEstimate} from '../../my-trip/catalog';
import {saveItemToActiveTrip} from '../../my-trip/store';
import './honeymoon.css';
import {SafeRichTextOverview} from './SafeRichTextOverview';

function Preferences({h,l,initial={},detailsOnly=false}){
  const label=k=>h.labels[k][l];
  const [plan,setPlan]=useState(initial.stayId||h.staysDefault);
  return <>
    {!detailsOnly&&<label>{label('date')}<input type="date" name="date" min={seoulToday(new Date())} defaultValue={initial.serviceDate||''}/><small>{label('help')}</small></label>}
    {(detailsOnly?['occasion']:['stay','occasion']).map(k=><label key={k}>{label(k)}
      <select name={k} onChange={e=>{if(k==='stay')setPlan(e.target.value)}} defaultValue={initial[k+'Id']||h[k+'sDefault']} required>
        {h[k+'s'].map(o=><option key={o.key} value={o.key}>{o.label[l]}</option>)}
      </select></label>)}
    {!detailsOnly&&h.experiences.filter(x=>x.upgradeKey&&(h.stays.find(s=>s.key===plan)?.services?.[x.upgradeKey]??'extra')==='extra').map(x=><label key={x.upgradeKey}><input type="checkbox" name="upgrade" value={x.upgradeKey} defaultChecked={initial.upgradeIds?.includes(x.upgradeKey)}/>{x.title[l]}</label>)}
    <label>{label('notes')}<textarea rows={3} name="notes" maxLength={h.maxLength} defaultValue={initial.coupleNotes||''} placeholder={label('placeholder')}/></label>
  </>;
}
function selection(form,kind){
  const f=new FormData(form);
  return {kind,upgradeIds:f.getAll('upgrade'),adults:2,childAges:[],serviceDate:f.get('date')||null,stayId:f.get('stay'),occasionId:f.get('occasion'),coupleNotes:f.get('notes').trim()};
}
export function CoupleEditor({item,save,tr,onClose}){
  const lookup=useCatalog(catalogPaths.detail(item.displaySnapshot.slug)),[error,set]=useState(false);
  const h=lookup.data?.honeymoon;
  if(!h)return <button onClick={lookup.retry}>{tr('다시 확인','Kiểm tra lại')}</button>;
  return <form className="mt-config-form hm-fields" onSubmit={async e=>{
    e.preventDefault();try{await save(selection(e.currentTarget,item.categoryId),1);onClose()}catch{set(true)}
  }}><Preferences h={h} l={tr('ko','vi')} initial={item.configuration}/>
    {error&&<p role="alert">{tr('다시 시도해 주세요','Vui lòng thử lại')}</p>}
    <button>{tr('저장','Lưu')}</button><button type="button" onClick={onClose}>{tr('닫기','Đóng')}</button></form>;
}
export default function Honeymoon({product,locale:l,tr,place,openNewConsultation,preview=false}){
  const h=product.honeymoon,dialog=useRef(),formDialog=useRef(),nav=useRef(),touch=useRef();
  const [index,setIndex]=useState(0),[day,chooseDay]=useState(0),[action,chooseAction]=useState('consult');
  const [state,set]=useState(''),[active,activate]=useState(0),[broken,markBroken]=useState([]);
  const currency=displayCurrency(l),starting=h.marketPrices?.[currency];
  const [stayId,stay]=useState(h.staysDefault),[serviceDate,date]=useState(''),[upgradeIds,upgrade]=useState([]);
  const [quote,price]=useState(null),[zoom,enlarge]=useState(false),sheet=useRef();
  const [detail,showDetail]=useState(null),[copied,copyState]=useState(false);
  const comparison=useRef(),[message,notify]=useState('');
  const chosen=h.stays.find(s=>s.key===stayId);
  const rule=(x,s=chosen)=>s?.services?.[x.upgradeKey]??(x.optional?'extra':'included');
  const selectPlan=id=>{
    const next=h.stays.find(s=>s.key===id);
    const keep=upgradeIds.filter(k=>(next?.services?.[k]??'extra')==='extra');
    notify(keep.length===upgradeIds.length?'':tr('포함되거나 이용할 수 없는 옵션을 제외했습니다.','Đã bỏ phí dịch vụ được bao gồm hoặc không áp dụng cho gói mới.'));
    upgrade(keep);stay(id);
  };
  const toggle=id=>{notify('');upgrade(ids=>ids.includes(id)?ids.filter(k=>k!==id):[...ids,id])};
  const key=JSON.stringify([product.id,product.revision,currency,stayId,serviceDate,upgradeIds]);
  const result=quote?.key===key?quote:null,amount=result?.total;
  const upgrades=h.experiences.filter(x=>x.upgradeKey&&x.marketPrices?.[currency]&&rule(x)==='extra');
  const money=n=>n?formattedMoney(n,currency,l):'—';
  const booking=tr('패키지 예약 요청','Yêu cầu đặt gói');
  const contact=tr('상담 받기','Nhận tư vấn');
  useEffect(()=>{
    if(!starting||preview||product.illustrative||!['open','inquiry'].includes(product.salesStatus))return;
    const controller=new AbortController();
    honeymoonEstimate(product,{stayId,serviceDate,upgradeIds},currency,controller.signal)
      .then(data=>{if(!controller.signal.aborted)price({...data,key})})
      .catch(()=>{if(!controller.signal.aborted)price({key,error:true})});
    return ()=>controller.abort();
  },[key,starting,preview,product,currency,stayId,serviceDate,upgradeIds]);
  const photos=h.gallery.filter(a=>!broken.includes(a.id)).sort((a,b)=>Number(b.id===h.coverId)-Number(a.id===h.coverId)),current=photos[index];
  const destinationId=product.destinationIds[0],label=k=>h.labels[k][l];
  const src=id=>'/api/v1/'+(preview?'admin/':'')+'catalog/media/'+id;
  const locked=preview||product.illustrative||!['open','inquiry'].includes(product.salesStatus)||state==='busy';
  const sections=[tr('패키지 선택','Chọn gói'),tr('특별한 경험','Trải nghiệm'),tr('여행 일정','Lịch trình'),tr('포함 사항','Dịch vụ'),tr('안내 및 FAQ','Chính sách & FAQ')];
  useEffect(()=>{
    const header=document.querySelector('.site-header');
    const resize=new ResizeObserver(()=>{
      if(!nav.current)return;
      const root=nav.current.closest('.hm');
      root?.style.setProperty('--sticky',(header?.offsetHeight||0)+'px');
      root?.style.setProperty('--nav-height',nav.current.offsetHeight+'px');
    });
    if(header)resize.observe(header);
    resize.observe(nav.current);
    const nodes=Array.from(nav.current.querySelectorAll('a'),a=>document.getElementById(a.hash.slice(1)));
    function update(){
      if(!nav.current)return;
      const edge=(header?.offsetHeight||0)+nav.current.offsetHeight+26;
      activate(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2?nodes.length-1:Math.max(0,nodes.findLastIndex(n=>n&&n.getBoundingClientRect().top<=edge)));
    }
    update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    return ()=>{resize.disconnect();window.removeEventListener('scroll',update);window.removeEventListener('resize',update)};
  },[]);
  useEffect(()=>{
    const bar=nav.current,link=bar.children[active];
    bar.scrollLeft=link.offsetLeft-(bar.clientWidth-link.offsetWidth)/2;
  },[active]);
  const periods={arrival:tr('도착','Đến nơi'),morning:tr('오전','Buổi sáng'),afternoon:tr('오후','Buổi chiều'),evening:tr('저녁','Buổi tối'),departure:tr('출발','Khởi hành')};
  useEffect(()=>{
    if(l!=='vi')return;
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href='https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;500&display=swap';
    document.head.appendChild(link);
    return ()=>link.remove();
  },[l]);
  const text=x=>(x?.[l]||x?.ko||x?.vi||'').normalize('NFC');
  const title=text(h.name).replace(/\s*[·|–—-]?\s*(?:\d+\s*N\s*\d+\s*Đ|\d+\s*ngày\s*\d+\s*đêm|\d+\s*박\s*\d+\s*일)\s*$/iu,'').trim()||text(h.name);
  const locationName=place?.normalize('NFC');
  const lines=locationName&&title.endsWith(' '+locationName)?[title.slice(0,-locationName.length).trimEnd(),locationName]:[title];
  const unit=tr('2인 기준','Cho 2 người');
  const packageTitle=tr('휴양 패키지 선택','Chọn gói nghỉ dưỡng');
  const periodIcons={arrival:PlaneLanding,morning:Sunrise,afternoon:Sun,evening:Sunset,departure:PlaneTakeoff};
  const jump=i=>document.getElementById('hm-'+i)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  const parts=values=>[...new Set(values.flatMap(v=>text(v).split(/[·\n]/)).map(v=>v.trim()).filter(Boolean))];
  const roomLine=x=>[...parts([x.lodging,x.room]),tr((x.nights??h.nights)+'박',(x.nights??h.nights)+' đêm')].join(' · ');
  const extras=h.experiences.filter(x=>x.upgradeKey);
  const comparisonPlans=detail?[detail]:h.stays;
  const openPlans=x=>{
    showDetail(x);
    comparison.current.showModal();
    comparison.current.querySelector('.hm-table')?.scrollTo(0,0);
    comparison.current.scrollTo(0,0);
  };
  const planPrice=x=>starting?money(x.marketPrices?.[currency]??starting):label('quote');
  const notAvailable=tr('이용 불가','Không áp dụng');
  const chooseLabel=tr('선택','Chọn gói');
  const selectedLabel=tr('선택됨','Đã chọn');
  const image=id=>photos.find(a=>a.id===id);
  const concept=tr('예시 이미지','Ảnh minh họa');
  const duration=tr(h.nights+'박 '+h.days.length+'일',h.days.length+' ngày '+h.nights+' đêm');
  const guests=tr('성인 2명','2 người lớn');
  const galleryTitle=tr('사진 모두 보기','Xem tất cả ảnh');
  function openPhoto(id){enlarge(false);setIndex(Math.max(0,photos.findIndex(a=>a.id===id)));dialog.current.showModal()}
  function img(a,hero=false){
    return a&&<img src={src(a.id)} alt={text(a.alt)} loading={hero?'eager':'lazy'} decoding="async"
      onError={()=>{markBroken(prev=>[...prev,a.id]);setIndex(0)}}/>;
  }
  function photo(id,cl=''){
    const a=image(id);
    return a&&<button key={id} className={'hm-photo '+cl} type="button" onClick={()=>openPhoto(id)} aria-label={text(a.alt)||galleryTitle}>
      {img(a)}{a.concept&&<small>{concept}</small>}</button>;
  }
  function move(by){enlarge(false);if(photos.length)setIndex(i=>(i+by+photos.length)%photos.length)}
  function ask(which){
    if(which==='book'&&!serviceDate){
      const field=nav.current.closest('.hm').querySelector('aside input[type=date]');
      if(field?.offsetWidth){field.focus();field.reportValidity()}else if(!sheet.current.open)sheet.current.showModal();
      return;
    }
    sheet.current.close();chooseAction(which);set('');formDialog.current.showModal();
  }
  const canBook=product.salesStatus==='open'&&!!starting;
  const invalidDate=!!serviceDate&&serviceDate<seoulToday(new Date());
  const from=starting?money(chosen?.marketPrices?.[currency]??starting):label('quote');
  const total=preview?money(h.stays.find(x=>x.key===stayId)?.marketPrices?.[currency]):amount?money(amount):!starting?label('quote'):result?.error?tr('요금 확인 필요','Cần kiểm tra giá'):'…';
  function panel(mobile=false){
    return <div className="hm-buy hm-fields" data-lenis-prevent>
      {mobile&&<button className="hm-close" aria-label={tr('닫기','Đóng')} onClick={()=>sheet.current.close()}><X/></button>}
      <h3>{tr('예약 내역','Gói đã chọn')}</h3>
      <div className="hm-line"><strong>{text(chosen?.label)}</strong><b>{from}</b></div>
      <p>{guests} · {duration}</p>
      <p>{parts([chosen?.lodging,chosen?.room]).join(' · ')}</p>
      <label>{label('date')}<input type="date" required min={seoulToday(new Date())} value={serviceDate} onChange={e=>date(e.target.value)}/></label>
      {message&&<p role="status">{message}</p>}
      {upgrades.filter(x=>upgradeIds.includes(x.upgradeKey)).map(x=><div className="hm-line" key={x.upgradeKey}>
        <span>{text(x.title)}</span><span>+{money(x.marketPrices[currency])}</span>
        <button aria-label={tr('삭제','Gỡ')+' '+text(x.title)} onClick={()=>toggle(x.upgradeKey)}><X/></button>
      </div>)}
      {!!result?.seasonAmount&&<div className="hm-line">{tr('출발일 추가 요금','Phụ thu khởi hành')}<span>+{money(result.seasonAmount)}</span></div>}
      {starting&&<div className="hm-total" aria-live="polite">{tr('예상 결제 금액','Tổng dự kiến')} <b>{total}</b></div>}
      {canBook&&<button disabled={locked||invalidDate||!amount||mobile&&!serviceDate} onClick={()=>ask('book')}>{booking}</button>}
      {invalidDate&&<small role="alert">{tr('출발일을 확인해 주세요','Kiểm tra ngày khởi hành')}</small>}
      {mobile&&canBook&&!serviceDate&&<small>{tr('출발일을 선택하세요','Chọn ngày khởi hành để đặt gói')}</small>}
      <button className="trip" disabled={locked||invalidDate||!!starting&&!amount} onClick={()=>ask('trip')}><Bookmark/>{label('trip')}</button>
      <button className={canBook?'secondary':''} disabled={locked||invalidDate||!!starting&&!amount} onClick={()=>ask('consult')}>{contact}</button>
    </div>
  }
  async function submit(e){
    e.preventDefault();if(locked)return;
    const c={...selection(e.currentTarget,product.categoryId),stayId,serviceDate:serviceDate||null,upgradeIds,packageRequest:action==='book'},consult=action!=='trip';
    set('busy');
    try{
      const fresh=await checkProduct(product.slug,product.id,destinationId);
      if(fresh.revision!==product.revision){set('changed');return}
      if(starting){
        const checked=await honeymoonEstimate(fresh,c,currency);
        if(checked.total!==amount){price({...checked,key});set('reconfirm');return}
      }
      const item=createItem(fresh,destinationId,c);
      if(consult){
        const actual=chosen?.packageTier??product.productTier;
        const display=[product.productCode,actual&&'EZ '+actual,action==='book'?booking:contact,h.name[l],amount&&money(amount),...result?.upgrades?.map(x=>text(x.title))||[],c.serviceDate||tr('날짜 미정','Chưa chọn ngày'),h.stays.find(o=>o.key===c.stayId).label[l],h.occasions.find(o=>o.key===c.occasionId).label[l],c.coupleNotes].filter(Boolean);
        formDialog.current.close();
        openNewConsultation({productName:product.name,source:'honeymoon-pdp',destinationId,travelers:'2',departureDate:c.serviceDate,
          tripSnapshot:{destinationId,guests:{adults:2,children:0},duration:{days:h.days.length},departureDate:c.serviceDate},
          honeymoonDisplay:display,honeymoonSnapshot:{tripId:crypto.randomUUID(),destinationIds:[destinationId],requestKind:'SERVICES',items:[{
            itemId:item.id,productId:item.productId,categoryId:item.categoryId,destinationId,configuration:item.configuration,quantity:1,estimate:amount?{amount,currency,pricingRevision:product.revision,...estimateContext(l,product.id)}:null,observedProductRevision:product.revision
          }]}});
        set('');
      }else{
        const result=await saveItemToActiveTrip(item,tr('새 여행','Chuyến đi mới'));
        set(result.trips.find(t=>t.id===result.activeTripId)?.items.some(i=>i.id===item.id)?'saved':'duplicate');
      }
    }catch{set('error')}
  }
  const selected=h.days[day]||h.days[0];
  const actIds=new Set(h.days.flatMap(d=>d.activities.flatMap(x=>x.images)));
  const dayPics=selected?.images.filter(id=>image(id)&&!actIds.has(id))||[];
  const lead=photos[index]||photos[0];
  const comparisonFields=[['lodging',tr('숙소','Lưu trú')],['room',tr('객실','Loại phòng')],['amenities',tr('편의 시설','Tiện nghi')],['meals',tr('식사','Bữa ăn')],['benefits',tr('혜택','Quyền lợi')],['included',tr('포함 사항','Bao gồm')],['conditions',tr('이용 조건','Điều kiện')]];
  const included=tr('포함','Đã bao gồm');
  const includedItems=parts([...h.includes,chosen?.included,...extras.filter(x=>rule(x)==='included').map(x=>x.title)]);
  const services=[includedItems,parts(h.excludes).filter(x=>!includedItems.includes(x))];
  const dayCover=selected?.images.find(id=>image(id))||selected?.activities.flatMap(x=>x.images).find(id=>image(id));

  return <main className="hm" lang={l}>
    <section className="hm-hero" onTouchStart={e=>touch.current=e.touches[0].clientX} onTouchEnd={e=>{const delta=e.changedTouches[0].clientX-touch.current;if(Math.abs(delta)>55)move(delta<0?1:-1)}}>
      {img(lead,true)}
      <div><small>{tr('두 사람만의 프라이빗 휴양','Kỳ nghỉ riêng cho hai người')}</small>
        <h1>{lines.map((line,i)=><span key={i}>{line}</span>)}</h1>
        <div className="hm-meta"><span><MapPin/>{place}</span><span><CalendarDays/>{duration}</span><span><UsersRound/>{guests}</span></div>
        <div className="hm-offer">
          {starting&&<div><small>{tr('최저가','Giá từ')}</small> <strong>{money(starting)}</strong> <small> / {unit}</small></div>}
          <button onClick={()=>jump(0)}>{packageTitle}<ArrowDown/></button>
        </div>
        <div className="hm-controls">
          {photos.length>1&&[-1,1].map(by=><button key={by} aria-label={by<0?tr('이전','Trước'):tr('다음','Sau')} onClick={()=>move(by)}>{by<0?<ChevronLeft/>:<ChevronRight/>}</button>)}
          {lead&&<button onClick={()=>openPhoto(lead.id)}><Images/>{tr('사진','Xem')} {photos.length}{tr('장',' ảnh')}</button>}
        </div>
        {photos.some(a=>a.concept)&&<small className="hm-credit">{lead?.concept?concept:tr('일부 예시 이미지 포함','Bộ ảnh có ảnh minh họa')}</small>}
      </div>
    </section>
    <nav ref={nav} aria-label={tr('여행 정보','Thông tin kỳ nghỉ')}>{sections.map((name,i)=>
      <a key={i} href={'#hm-'+i} onClick={e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        jump(i);
      }} aria-current={i===active?'location':undefined}>{name}</a>)}
      {product.productCode&&<button className="hm-code" aria-label={tr('상품 코드 복사','Sao chép mã sản phẩm')+' '+product.productCode} onClick={async()=>{
        try{await navigator.clipboard.writeText(product.productCode);copyState(true)}catch{copyState(false)}
      }} onBlur={()=>copyState(false)} title={tr('상품 코드 복사','Sao chép mã sản phẩm')}>
        <ProductCode product={product} locale={l}/>{copied?<Check/>:<Copy/>}
      </button>}
    </nav>
    <div className="hm-layout"><div>
    <section className="hm-wrap hm-intro" id="hm-0">
      <div className="hm-heading"><h2>{packageTitle}</h2>
        {h.stays.length>1&&<button onClick={()=>openPlans(null)}>{tr('패키지 비교','So sánh gói')}</button>}</div>
      <div className="hm-plans">{h.stays.map(x=>{
        const perks=parts([x.benefits,x.meals,x.included,x.amenities,...h.includes]).filter((v,i)=>!i||!text(x.benefits).toLocaleLowerCase().includes(v.toLocaleLowerCase())).slice(0,4);
        return <article key={x.key} className="hm-plan">
          <input type="radio" name="hm-package" aria-label={text(x.label)} checked={stayId===x.key} onChange={()=>selectPlan(x.key)}/>
          {image(x.image)&&<figure>{img(image(x.image))}{image(x.image).concept&&<figcaption>{concept}</figcaption>}</figure>}
          <div><ProductTierBadge tier={x.packageTier??product.productTier} locale={l}/><h3>{text(x.label)}</h3><p>{roomLine(x)}</p>
            <ul>{perks.map(v=><li key={v}><Check/>{v}</li>)}</ul>
          </div>
          <div className="hm-cost"><b>{planPrice(x)}</b><small>{unit}</small>
            <button onClick={()=>openPlans(x)}>{tr('상세 보기','Xem chi tiết')}</button>
          </div>
        </article>
      })}</div>
      <dialog ref={comparison} className="hm-compare" aria-labelledby="hm-comparison-title" data-lenis-prevent>
        <button className="hm-close" onClick={()=>comparison.current.close()} aria-label={tr('닫기','Đóng')}><X/></button>
        <h2 id="hm-comparison-title">{detail?text(detail.label):tr('패키지 비교','So sánh gói')}</h2>
        {detail&&<p>{text(detail.description)}</p>}
        <div className="hm-table"><table>
          <thead><tr><th>{unit}</th>{comparisonPlans.map(x=><th scope="col" key={x.key} data-selected={stayId===x.key}>
            {img(image(x.image))}<ProductTierBadge tier={x.packageTier??product.productTier} locale={l}/> {text(x.label)}<b>{planPrice(x)}</b></th>)}</tr></thead>
          <tbody>{comparisonFields.map(([k,name])=>comparisonPlans.some(x=>text(x[k]))&&<tr key={k}><th scope="row">{name}</th>
            {comparisonPlans.map(x=><td key={x.key} data-selected={stayId===x.key}>{text(x[k])||'—'}</td>)}</tr>)}
          {extras.map(x=><tr key={x.upgradeKey}><th scope="row">{text(x.title)}</th>{comparisonPlans.map(y=><td key={y.key} data-selected={stayId===y.key}>
            {rule(x,y)==='included'?<><Check/> {included}</>:rule(x,y)==='extra'?tr('추가','Mua thêm')+' +'+money(x.marketPrices?.[currency]):<><Minus/> {notAvailable}</>}
          </td>)}</tr>)}
          </tbody><tfoot><tr><th scope="row">{tr('패키지','Gói')}</th>{comparisonPlans.map(x=><td key={x.key} data-selected={stayId===x.key}>
            <button onClick={()=>{selectPlan(x.key);comparison.current.close()}}>{stayId===x.key?selectedLabel:chooseLabel}</button>
          </td>)}</tr></tfoot>
        </table></div>
      </dialog>
    </section>
    <section className="hm-sign" id="hm-1">
      <h2>{tr('특별한 경험','Trải nghiệm & nâng cấp')}</h2>
      <div className="hm-stories">{h.experiences.map((x,i)=><article key={x.upgradeKey||i}>
        {photo(x.image)}<h3>{text(x.title)}</h3><p>{text(x.description)}</p><div className="hm-option">
          {rule(x)==='included'?<b><Check/> {included}</b>:rule(x)==='unavailable'?<span>{notAvailable}</span>:x.upgradeKey&&x.marketPrices?.[currency]?<>
            <b>+{money(x.marketPrices[currency])} / {text(x.unit)||unit}</b>
            <button className="hm-add" aria-pressed={upgradeIds.includes(x.upgradeKey)} onClick={()=>toggle(x.upgradeKey)}>
              {upgradeIds.includes(x.upgradeKey)?<><Check/>{selectedLabel} · {tr('삭제','Gỡ')}</>:<><Plus/>{tr('추가','Thêm dịch vụ')}</>}
            </button>
          </>:label('quote')}
        </div>
        {text(x.conditions)&&<small>{text(x.conditions)}</small>}
      </article>)}</div>
      <article><div className="hm-kicker">Honeymoon · {text(h.subtitle)}</div><h2>{text(h.summary)}</h2>
        {h.videos?.map((v,i)=><p key={i}><ProductMedia media={{kind:'video',url:v.url}} resolveMedia={url=>url} alt={text(v.title)} tr={tr}/></p>)}
        <SafeRichTextOverview text={text(h.overview)} className="hm-prose"/>
        <ul>{h.highlights.map((x,i)=><li key={i}><Sparkle/>{text(x)}</li>)}</ul>
      </article>
    </section>
    <section className="hm-wrap" id="hm-2">
      <div className="hm-kicker">Itinerary</div><h2>{tr('하루하루의 여정','Hành trình từng ngày')}</h2>
      <div className="hm-days">{h.days.map((d,i)=><button key={i} aria-pressed={i===day} onClick={()=>chooseDay(i)}>

        <span>{tr((i+1)+'일차','Ngày '+(i+1))}</span></button>)}</div>
      {selected&&<div key={day} className="hm-day">
        {photo(dayCover,'hm-day-cover')}<h3>{text(selected.title)}</h3>
        <p>{text(selected.summary)}</p>
        <div className="hm-day-meta">{[[Utensils,selected.meals],[BedDouble,text(selected.lodging)?selected.lodging:day<h.nights?chosen?.lodging:null],[Car,selected.transport]].map(([Icon,v],i)=>text(v)&&<span key={i}><Icon/>{text(v)}</span>)}</div>
        {dayPics.some(id=>id!==dayCover)&&<div className="hm-pics">{dayPics.filter(id=>id!==dayCover).map(id=>photo(id))}</div>}
        {selected.activities.map((a,i)=>{
          const Icon=periodIcons[a.period]||Sun;
          const ids=a.images.filter(id=>id!==dayCover&&image(id)&&!selected.activities[i-1]?.images.includes(id));
          const repeated=a.images.filter(id=>image(id)&&!ids.includes(id));
          return <article key={i}><div><small><Icon/>{periods[a.period]}</small><h4>{text(a.title)}</h4><p>{text(a.description)}</p>
            {!!repeated.length&&<button className="hm-repeated" onClick={()=>openPhoto(repeated[0])}><Images/>{tr('관련 사진','Ảnh liên quan')} · {repeated.length}</button>}</div>
          {!!ids.length&&<div className="hm-pics">{ids.map(id=>photo(id))}</div>}</article>;
        })}
      </div>}
    </section>
    <section id="hm-3"><div className="hm-wrap hm-columns">{services.map((rows,i)=>rows.length>0&&<div key={i} data-excluded={i===1}>
      <h2>{i?tr('불포함 사항','Không bao gồm'):tr('포함 사항','Bao gồm')}</h2>
      <ul>{rows.map((x,j)=><li key={j}>{i?<Minus/>:<Check/>}{x}</li>)}</ul></div>)}</div></section>
    <section className="hm-wrap hm-columns" id="hm-4">{[h.policies,(h.faq||[]).filter(x=>!/사진\s*출처|이미지\s*출처|Nguồn\s*ảnh|giấy\s*phép\s*(sử\s*dụng|hình\s*ảnh)|commons\.wikimedia\.org|creativecommons\.org/i.test([x.question?.ko,x.question?.vi,x.answer?.ko,x.answer?.vi].filter(Boolean).join(' ')))].map((rows,i)=>rows.length>0&&<div key={i}>
      <h2>{i?tr('자주 묻는 질문','Câu hỏi thường gặp'):tr('이용 안내','Chính sách')}</h2>
      {rows.map((x,j)=><Disclosure key={j} title={text(x.title||x.question)} body={text(x.body||x.answer)}/>)}</div>)}</section>
    </div><aside>{panel()}</aside></div>
    {!preview&&<div className="hm-bar"><span><strong style={{display:"block"}}>{total}</strong></span><button onClick={()=>sheet.current.showModal()}>{canBook?tr('예약 요청','Đặt gói'):contact}</button></div>}
    <dialog className="hm-sheet" ref={sheet} aria-label={packageTitle}>{panel(true)}</dialog>
    <dialog className="hm-request" ref={formDialog} data-lenis-prevent aria-label={label(action==='trip'?'trip':'cta')}>
      <button className="hm-close" aria-label={tr('닫기','Đóng')} onClick={()=>formDialog.current.close()}><X/></button>
      <form className="hm-fields" id="hm-form" onSubmit={submit}>
        <div className="hm-kicker">{place} · {duration}</div><h2>{text(h.name)}</h2>
        <p>{amount?formattedMoney(amount,currency,l)+' · '+guests:label('quote')}</p>
        <p>{serviceDate} · {text(h.stays.find(x=>x.key===stayId)?.label)} {result?.upgrades?.map(x=>text(x.title)).join(' · ')}</p>
        <Preferences h={h} l={l} detailsOnly/>
        <button disabled={locked}>{action==='trip'?label('trip'):action==='book'?booking:contact}</button>
      <div role="status">{state==='reconfirm'?tr('가격이 변경되었습니다. 새 금액을 확인해 주세요.','Giá đã thay đổi. Vui lòng xác nhận lại tổng mới.'):state==='changed'?<button type="button" onClick={()=>location.reload()}>{tr('상품이 변경되었습니다. 다시 확인해 주세요.','Gói đã thay đổi. Tải lại để chọn lại.')}</button>:state==='error'?tr('다시 시도해 주세요.','Vui lòng thử lại.'):['saved','duplicate'].includes(state)?<Link to="/my-trip">{state==='saved'?tr('저장됨','Đã lưu'):tr('이미 저장됨','Đã có trong chuyến đi')} · My Trip</Link>:null}</div>
      </form>
    </dialog>
    <dialog ref={dialog} className="hm-light" aria-label={galleryTitle} data-lenis-prevent
      onTouchStart={e=>{touch.current=e.touches[0].clientX}}
      onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current;if(Math.abs(dx)>50)move(dx<0?1:-1)}}
      onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>
      {current?<>
      <button aria-label={tr('닫기','Đóng')} onClick={()=>dialog.current.close()}><X/></button>
      <img style={{cursor:zoom?"zoom-out":"zoom-in",transform:zoom?"scale(1.8)":""}} onClick={()=>enlarge(!zoom)} key={current.id} src={src(current.id)} alt={text(current.alt)} onError={()=>{markBroken(prev=>[...prev,current.id]);setIndex(0)}}/><div><button aria-label={tr('이전','Trước')} onClick={()=>move(-1)}><ChevronLeft/></button>
      <span>{index+1} / {photos.length} · {current.concept?concept+' · ':''}{text(current.caption)} · {current.source?<a href={current.source} target="_blank" rel="noreferrer">{current.credit}</a>:current.credit} {current.license&&<a href={current.license} target="_blank" rel="noreferrer">{tr('라이선스','Giấy phép')}</a>}</span>
      <button aria-label={tr('다음','Sau')} onClick={()=>move(1)}><ChevronRight/></button></div></>:<button onClick={()=>dialog.current.close()}><X/></button>}</dialog>
  </main>;
}
function Disclosure({title,body}){
 const [open,toggle]=useState(false);
 return <div className="hm-answer"><button aria-expanded={open} onClick={e=>{if(!open)e.currentTarget.scrollIntoView({block:'nearest'});toggle(!open)}}>{title}<ChevronDown/></button>
   <div aria-hidden={!open}><p>{body}</p></div></div>;
}
