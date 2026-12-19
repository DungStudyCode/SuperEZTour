import ProductCode from './ProductCode';
import {displayCurrency,estimateContext,formattedMoney} from '../displayCurrency.js';
import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {Bookmark,Images,ChevronDown,ChevronLeft,ChevronRight,X} from 'lucide-react';
import {seoulToday} from '@superez/contracts';
import {useCatalog,catalogPaths} from '../../../pages/Marketplace/catalogClient';
import {createItem,checkProduct} from '../../my-trip/catalog';
import {saveItemToActiveTrip} from '../../my-trip/store';
import './honeymoon.css';

function Preferences({h,l,initial={}}){
  const label=k=>h.labels[k][l];
  return <>
    <label>{label('date')}<input type="date" name="date" min={seoulToday(new Date())} defaultValue={initial.serviceDate||''}/><small>{label('help')}</small></label>
    {['stay','occasion'].map(k=><label key={k}>{label(k)}
      <select name={k} defaultValue={initial[k+'Id']||h[k+'sDefault']} required>
        {h[k+'s'].map(o=><option key={o.key} value={o.key}>{o.label[l]}</option>)}
      </select></label>)}
    <label>{label('notes')}<textarea rows={3} name="notes" maxLength={h.maxLength} defaultValue={initial.coupleNotes||''} placeholder={label('placeholder')}/></label>
  </>;
}
function selection(form,kind){
  const f=new FormData(form);
  return {kind,adults:2,childAges:[],serviceDate:f.get('date')||null,stayId:f.get('stay'),occasionId:f.get('occasion'),coupleNotes:f.get('notes').trim()};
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
  const h=product.honeymoon,dialog=useRef(),[index,setIndex]=useState(0),[expanded,expand]=useState(false),[state,set]=useState(''),[active,activate]=useState(0);
  const currency=displayCurrency(l),amount=h.marketPrices?.[currency];
  const photos=[...h.gallery].sort((a,b)=>Number(b.id===h.coverId)-Number(a.id===h.coverId)),current=photos[index];
  const destinationId=product.destinationIds[0],label=k=>h.labels[k][l];
  const src=id=>'/api/v1/'+(preview?'admin/':'')+'catalog/media/'+id;
  const locked=preview||!['open','inquiry'].includes(product.salesStatus)||state==='busy';
  useEffect(()=>{
    const sections=[0,1,2,3,4].map(i=>document.getElementById('hm-'+i));
    const update=()=>activate(Math.max(0,sections.findLastIndex(el=>el&&el.getBoundingClientRect().top<180)));
    window.addEventListener('scroll',update,{passive:true});
    return ()=>window.removeEventListener('scroll',update);
  },[]);
  const periods={arrival:tr('도착','Đến nơi'),morning:tr('오전','Buổi sáng'),afternoon:tr('오후','Buổi chiều'),evening:tr('저녁','Buổi tối'),departure:tr('출발','Khởi hành')};
  function photo(id,all=false){
    const i=photos.findIndex(a=>a.id===id),a=photos[i];
    return a&&<button type="button" key={id} className="hm-photo" onClick={()=>{setIndex(i);dialog.current.showModal()}}>
      <img src={src(id)} alt={a.alt[l]}/>{a.concept&&<small>{tr('예시 이미지','Hình minh họa')}</small>}
      {all&&<span><Images size={15}/> {photos.length}</span>}</button>;
  }
  function move(by){setIndex(i=>(i+by+photos.length)%photos.length)}
  async function submit(e){
    e.preventDefault();if(locked)return;
    const c=selection(e.currentTarget,product.categoryId),consult=e.nativeEvent.submitter?.value==='consult';
    set('busy');
    try{
      const fresh=await checkProduct(product.slug,product.id,destinationId);
      if(fresh.revision!==product.revision){set('changed');return}
      const item=createItem(fresh,destinationId,c);
      if(consult){
        const display=[h.name[l],c.serviceDate||tr('날짜 미정','Chưa chọn ngày'),h.stays.find(o=>o.key===c.stayId).label[l],h.occasions.find(o=>o.key===c.occasionId).label[l],c.coupleNotes].filter(Boolean);
        openNewConsultation({source:'honeymoon-pdp',destinationId,travelers:'2',departureDate:c.serviceDate,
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
  return <main className="hm">
    <div className="hm-crumb"><Link to="/marketplace">Marketplace</Link> / <Link to="/marketplace?category=honeymoon">{tr('허니문','Honeymoon')}</Link> / <span>{place}</span></div>
    <h1>{h.name[l]}</h1><ProductCode product={product} locale={l} /><p className="hm-sub">{h.subtitle[l]}</p>
    <p>{tr(h.nights+'박 '+h.days.length+'일',h.days.length+' ngày '+h.nights+' đêm')}　·　{tr('성인 2명','2 người lớn')}　·　{tr('프라이빗 투어','Tour riêng')}</p>
    <div className="hm-grid"><article>
      <div className="hm-gallery" id="hm-0">{photos.slice(0,3).map((a,i)=>photo(a.id,i===Math.min(2,photos.length-1)))}</div>
      <nav>{[tr('개요','Tổng quan'),tr('체험','Trải nghiệm'),tr('일정','Lịch trình'),tr('서비스','Dịch vụ'),tr('이용 안내','Chính sách')].map((s,i)=><a key={i} href={'#hm-'+i} aria-current={i===active} onClick={()=>activate(i)}>{s}</a>)}</nav>
      <section id="hm-1"><h2>{tr('두 분을 위한 특별한 경험','Trải nghiệm dành cho hai bạn')}</h2>
        <div className="hm-cards">{h.experiences.slice(0,expanded?undefined:4).map((x,i)=><div key={i}>{photo(x.image)}<details><summary>{x.title[l]} <ChevronDown size={14}/></summary><p>{x.description[l]}</p></details>
          <small className={x.optional?'hm-opt':''}>{x.optional?tr('선택 · 별도 견적','Tùy chọn · Báo giá riêng'):tr('제안 패키지','Theo gói đề xuất')}</small></div>)}</div>
        {h.experiences.length>4&&<button className="hm-more" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?tr('접기','Thu gọn'):tr('체험 더 보기','Xem thêm trải nghiệm')} <ChevronDown size={15}/></button>}
        <details className="hm-detail"><summary>{h.summary[l]}</summary><p>{h.overview[l]}</p><ul>{h.highlights.map((x,i)=><li key={i}>{x[l]}</li>)}</ul></details>
      </section>
      <section id="hm-2">{h.days.map((d,i)=><details className="hm-day" key={i}><summary>
        {d.images[0]&&<span className="hm-day-cover"><img src={src(d.images[0])} alt={photos.find(a=>a.id===d.images[0])?.alt[l]}/>{photos.find(a=>a.id===d.images[0])?.concept&&<small>{tr('예시 이미지','Hình minh họa')}</small>}</span>}
        <strong>{tr(i+1+'일차','Ngày '+(i+1))} · {d.title[l]}</strong><ChevronDown size={18}/></summary>
        <p>{d.summary[l]}</p><div className="hm-strip">{d.images.map(id=>photo(id))}</div>
        {d.activities.map((a,j)=><div className="hm-activity" key={j}><div><small>{periods[a.period]}</small><h3>{a.title[l]}</h3><p>{a.description[l]}</p></div>
          <div className="hm-strip">{a.images.map(id=>photo(id))}</div></div>)}</details>)}</section>
      <section id="hm-3">{[h.includes,h.excludes].map((rows,i)=><div key={i}><h2>{i?tr('불포함','Không bao gồm'):tr('포함 예정 서비스','Dịch vụ dự kiến bao gồm')}</h2><ul>{rows.map((x,j)=><li key={j}>{x[l]}</li>)}</ul></div>)}</section>
      <section id="hm-4">{[h.policies,h.faq].map((rows,i)=><div key={i}><h2>{i?tr('자주 묻는 질문','Câu hỏi thường gặp'):tr('이용 안내','Chính sách')}</h2>
        {rows.map((x,j)=><details className="hm-detail" key={j}><summary>{(x.title||x.question)[l]}</summary><p>{(x.body||x.answer)[l]}</p></details>)}</div>)}</section>
    </article>
    <form className="hm-fields" id="hm-form" onSubmit={submit}><h2>{tr('두 분만의 여행을 설계해 보세요','Thiết kế kỳ nghỉ của hai bạn')}</h2>
      <p className="hm-sub">{amount?formattedMoney(amount,currency,l)+' · '+tr('2인','2 khách'):label('quote')}</p><Preferences h={h} l={l}/>
      <button value="consult" disabled={locked}>{label('cta')}</button>
      <button value="trip" disabled={locked}><Bookmark size={18}/>{label('trip')}</button>
      <div role="status">{state==='changed'?<button type="button" onClick={()=>location.reload()}>{tr('상품이 변경되었습니다. 다시 확인해 주세요.','Gói đã thay đổi. Tải lại để chọn lại.')}</button>:state==='error'?tr('다시 시도해 주세요.','Vui lòng thử lại.'):['saved','duplicate'].includes(state)?<Link to="/my-trip">{state==='saved'?tr('저장됨','Đã lưu'):tr('이미 저장됨','Đã có trong chuyến đi')} · My Trip</Link>:null}</div>
    </form></div>
    {!preview&&<a className="hm-mobile" href="#hm-form">{label('cta')}</a>}
    <dialog ref={dialog} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}}>{current&&<>
      <button aria-label={tr('닫기','Đóng')} onClick={()=>dialog.current.close()}><X/></button>
      <img src={src(current.id)} alt={current.alt[l]}/><div><button aria-label={tr('이전','Trước')} onClick={()=>move(-1)}><ChevronLeft/></button>
      <span>{index+1} / {photos.length} · {current.caption[l]} · {current.source?<a href={current.source} target="_blank" rel="noreferrer">{current.credit}</a>:current.credit} {current.license&&<a href={current.license} target="_blank" rel="noreferrer">{tr('라이선스','Giấy phép')}</a>}</span>
      <button aria-label={tr('다음','Sau')} onClick={()=>move(1)}><ChevronRight/></button></div></>}</dialog>
  </main>;
}
