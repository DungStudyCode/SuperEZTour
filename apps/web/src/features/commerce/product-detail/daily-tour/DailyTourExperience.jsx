import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {mediaUrl} from '../../../../pages/Marketplace/marketplaceData';
import {dailyTourModel} from './dailyTourModel';
import DailyTourRequest from './DailyTourRequest';
import './dailyTour.css';

export default function DailyTourExperience({product,locale:l,tr,returnTo,place,openNewConsultation,preview=false}) {
  const tour = dailyTourModel(product), dialog=useRef(null), root=useRef(null);
  const [index,setIndex]=useState(0),[active,setActive]=useState('overview'),[priceLabel,setPriceLabel]=useState(''),[currency,setCurrency]=useState(l==='ko'?'KRW':'VND');
  const money=value=>new Intl.NumberFormat(currency==='KRW'?'ko-KR':'vi-VN',{style:'currency',currency,maximumFractionDigits:0}).format(value);
  const images=[product.cover,...(product.media||[])].filter((x,i,a)=>x?.url&&x.kind!=='video'&&a.findIndex(v=>v?.url===x.url)===i);
  const url=x=>preview&&x.url.startsWith('/api/v1/admin/')?x.url:mediaUrl(x.url);
  const show=i=>{setIndex(i);dialog.current.showModal()};
  const move=n=>setIndex(i=>(i+n+images.length)%images.length);
  const sections=[['overview',tr('투어 소개','Giới thiệu'),product.overview?.[l]||tour.highlights?.length],
    ['itinerary',tr('일정','Lịch trình'),tour.itinerary?.length],['services',tr('포함 사항','Dịch vụ'),tour.includes?.length||tour.excludes?.length],
    ['pickup',tr('픽업','Đưa đón'),tour.pickupZones?.length],['policy',tr('이용 안내','Chính sách'),tour.policies?.length],['faq',tr('자주 묻는 질문','Hỏi đáp'),tour.faq?.length]].filter(x=>x[2]);
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActive(entry.target.id.replace('daily-',''))}, {rootMargin:'-100px 0px -55% 0px'});
    root.current?.querySelectorAll('article section').forEach(x=>observer.observe(x));
    return ()=>observer.disconnect();
  },[product.id]);
  const photo=(image,i,className)=><button type="button" className={className} onClick={()=>show(i)} aria-label={image.alt?.[l]||product.name[l]}>
    <img src={url(image)} alt={image.alt?.[l]||product.name[l]} width="960" height="640" decoding="async" loading={i?'lazy':'eager'} fetchPriority={i?undefined:'high'}/>
    {i===Math.min(2,images.length-1)&&<span className="all-photos">{tr('사진 모두 보기','Xem album')} · {images.length}</span>}</button>;
  return <main className="dt" ref={root}><div className="wrap">
    <nav className="breadcrumbs"><Link to={returnTo}>{place}</Link><span>›</span><strong>{tr('데일리 투어','Daily Tour')}</strong></nav>
    {!!images.length&&<div className={'hero count-'+Math.min(3,images.length)}>{images.slice(0,3).map((x,i)=><div key={x.url} className={i===0?'main-image':i===2?'last-image':'secondary-image'}>{photo(x,i,'photo')}</div>)}</div>}
    <section className="heading"><div><h1>{product.name[l]}</h1><p>{product.summary?.[l]}</p></div>{priceLabel&&<div className="heading-price"><small>{tr('성인 1인 기준','Giá từ / người lớn')}</small><b>{priceLabel}</b></div>}</section>
    <div className="factbar">{[
      [tour.durationMinutes&&(tour.durationMinutes%60===0?tr(tour.durationMinutes/60+'시간',tour.durationMinutes/60+' giờ'):tr(tour.durationMinutes+'분',tour.durationMinutes+' phút')),[tour.startTime,tour.endTime].filter(Boolean).join(' – ')],
      [tr('조인 투어','Tour ghép'),tr('상담 후 확정','Xác nhận khi tư vấn')],
      [tour.transferEnabled&&tr('호텔 픽업','Đón tại khách sạn'),tour.transferNote?.[l]],
      [tour.meal?.[l],tr('식사','Bữa ăn')],
    ].filter(x=>x[0]).map(([title,note],i)=><div className="fact" key={title}><span className="ico" aria-hidden="true">{['◷','♧','◎','♨'][i]}</span><div><strong>{title}</strong><small>{note}</small></div></div>)}</div>
    <div className="layout"><article className="article">
      <nav className="tabs" aria-label={tr('상세 정보','Thông tin chi tiết')}>{sections.map(([id,label])=><a key={id} className={active===id?'active':''} href={'#daily-'+id} aria-current={active===id?'location':undefined}>{label}</a>)}</nav>
      {sections.map(([id,label])=><section className="section" id={'daily-'+id} key={id}><h2>{label}</h2>
        {id==='overview'&&<><p className="lead">{product.overview?.[l]}</p><div className="highlight-grid">{tour.highlights.map((x,i)=><div className="highlight" key={i}><span className="check">✓</span><p>{x[l]}</p></div>)}</div></>}
        {id==='itinerary'&&<div className="timeline">{tour.itinerary.map((x,i)=>{const image=x.assetId?images.findIndex(m=>m.id===x.assetId||m.url?.endsWith('/'+x.assetId)):-1;return <div className="step" key={x.key||i}><div className="step-row"><div className="step-info"><div className="time">{x.time||x.timeLabel?.[l]}</div><h3>{x.title?.[l]}</h3><p>{x.description?.[l]}</p></div>{image>=0&&photo(images[image],image,'step-photo')}</div></div>})}</div>}
        {id==='services'&&<div className="split">{['includes','excludes'].map(key=>tour[key]?.length>0&&<div className={key==='includes'?'included':'excluded'} key={key}><h3>{key==='includes'?tr('포함 사항','Bao gồm'):tr('불포함 사항','Không bao gồm')}</h3><ul className="checklist">{tour[key].map((x,i)=><li key={i}>{x[l]}</li>)}</ul></div>)}</div>}
        {id==='pickup'&&<><p className="lead">{tour.transferNote?.[l]}</p><div className="zone-table">{tour.pickupZones.map(x=><div className="zone-row" key={x.key}><div><p>{x.title[l]}</p><small>{x.note?.[l]}</small></div><span className="zone-fee">{x.mode==='included'?tr('포함','Đã bao gồm'):x.mode==='fixed'&&tour.marketPrices?.[x.key]?.[currency]!=null?' + '+money(tour.marketPrices[x.key][currency]):tr('상담','Cần tư vấn')}</span></div>)}</div></>}
        {id==='policy'&&<div className="policy-grid">{tour.policies.map((x,i)=><div className="policy" key={x.key||i}><h3>{x.title?.[l]}</h3><p>{x.description?.[l]}</p></div>)}</div>}
        {id==='faq'&&<div className="faqs">{tour.faq.map((x,i)=><details key={x.key||i}><summary>{x.question[l]}</summary><p>{x.answer[l]}</p></details>)}</div>}
      </section>)}
    </article><DailyTourRequest {...{product,tour,tr,locale:l,openNewConsultation,preview}} onPriceLabel={setPriceLabel} onCurrency={setCurrency}/></div>
    {!!images.length&&<dialog ref={dialog} aria-label={tr('사진 앨범','Album ảnh')} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="modal-head"><strong>{product.name[l]}</strong><button className="modal-close" onClick={()=>dialog.current.close()} aria-label={tr('닫기','Đóng')}>×</button></div>
      <div className="modal-body"><img className="dialog-photo" src={url(images[index])} alt={images[index].alt?.[l]||product.name[l]}/><div className="gallery-control"><button className="gal-btn" onClick={()=>move(-1)}>{tr('이전','Trước')}</button><span aria-live="polite">{index+1} / {images.length}</span><button className="gal-btn" onClick={()=>move(1)}>{tr('다음','Sau')}</button></div></div>
    </dialog>}
  </div></main>;
}
