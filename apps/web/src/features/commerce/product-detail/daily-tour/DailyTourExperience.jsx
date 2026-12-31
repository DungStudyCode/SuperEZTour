import ProductCode from '../ProductCode';
import {formatClock} from '../../../../../../../packages/ui/clock';
import {Clock3,UsersRound,CarFront,Utensils,Images,MapPin,Check,ChevronRight,Maximize2} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {mediaUrl} from '../../../../pages/Marketplace/marketplaceData';
import {dailyTourModel} from './dailyTourModel';
import DailyTourRequest from './DailyTourRequest';
import './dailyTour.css';

export default function DailyTourExperience({product,locale:l,tr,returnTo,place,openNewConsultation,preview=false}) {
  const tour = dailyTourModel(product), dialog=useRef(null), root=useRef(null);
  const [index,setIndex]=useState(0),[active,setActive]=useState('overview'),[priceLabel,setPriceLabel]=useState('');
  const currency=l==='ko'?'KRW':'VND';
  const money=value=>new Intl.NumberFormat(currency==='KRW'?'ko-KR':'vi-VN',{style:'currency',currency,maximumFractionDigits:0}).format(value);
  const images=[product.cover,...(product.media||[])].filter((x,i,a)=>x?.url&&x.kind!=='video'&&a.findIndex(v=>v?.url===x.url)===i);
  const heroCount=images.length>=5?5:Math.min(3,images.length);
  const url=x=>preview&&x.url.startsWith('/api/v1/admin/')?x.url:mediaUrl(x.url);
  const show=i=>{setIndex(i);dialog.current.showModal()};
  const move=n=>setIndex(i=>(i+n+images.length)%images.length);
  const customerFaqs=(tour.faq||[]).filter(x=>!/사진\s*출처|이미지\s*출처|Nguồn\s*ảnh|giấy\s*phép\s*(sử\s*dụng|hình\s*ảnh)|commons\.wikimedia\.org|creativecommons\.org/i.test([x.question?.ko,x.question?.vi,x.answer?.ko,x.answer?.vi].filter(Boolean).join(' ')));
  const sections=[['overview',tr('투어 소개','Giới thiệu'),product.overview?.[l]||tour.highlights?.length],
    ['itinerary',tr('일정','Lịch trình'),tour.itinerary?.length],['services',tr('포함 사항','Dịch vụ'),tour.includes?.length||tour.excludes?.length],
    ['pickup',tr('픽업','Đưa đón'),tour.pickupZones?.length],['policy',tr('이용 안내','Chính sách'),tour.policies?.length],['faq',tr('자주 묻는 질문','Hỏi đáp'),customerFaqs.length]].filter(x=>x[2]);
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActive(entry.target.id.replace('daily-',''))}, {rootMargin:'-100px 0px -55% 0px'});
    root.current?.querySelectorAll('article section').forEach(x=>observer.observe(x));
    return ()=>observer.disconnect();
  },[product.id]);
  useEffect(()=>{
    const tabs=root.current.querySelector('.tabs');
    const link=tabs?.querySelector('[aria-current]');
    if(link)tabs.scrollLeft=link.offsetLeft-(tabs.clientWidth-link.clientWidth)/2;
  },[active]);
  const photo=(image,i,className)=><button type="button" className={className} onClick={()=>show(i)} aria-label={image.alt?.[l]||product.name[l]}>
    <img src={url(image)} alt={image.alt?.[l]||product.name[l]} width="960" height="640" decoding="async" loading={className==='photo'?'eager':'lazy'} fetchpriority={i?undefined:'high'}/>
    {className==='photo'&&i===heroCount-1&&<span className="all-photos"><Images size={16}/>{tr('사진 모두 보기','Xem album')} · {images.length}</span>}{className==='step-photo'&&<Maximize2 size={15}/>}</button>;
  return <main lang={l} className="dt" ref={root}><div className="wrap">
    <nav className="breadcrumbs"><Link to={returnTo}>{place}</Link><ChevronRight size={14}/><strong>{tr('데일리 투어','Daily Tour')}</strong></nav>
    {!!images.length&&<div className={'hero count-'+heroCount}>{images.slice(0,heroCount).map((x,i)=><div key={x.url} className={i===0?'main-image':i===heroCount-1?'last-image':'secondary-image'}>{photo(x,i,'photo')}</div>)}</div>}
    <section className="heading"><div><h1>{product.name[l]}</h1><ProductCode product={product} locale={l} /><p>{product.summary?.[l]}</p></div>{priceLabel&&<div className="heading-price"><small>{tr('성인 1인 기준','Giá từ / người lớn')}</small><b>{priceLabel}</b></div>}</section>
    <div className="factbar">{[
      [Clock3,tour.durationMinutes&&(tour.durationMinutes%60===0?tr(tour.durationMinutes/60+'시간',tour.durationMinutes/60+' giờ'):tr(tour.durationMinutes+'분',tour.durationMinutes+' phút')),[tour.startTime,tour.endTime].filter(Boolean).map(formatClock).join(' – ')],
      [UsersRound,tour.format?.[l]||tr('조인 투어','Tour ghép'),tr('상담 후 확정','Xác nhận khi tư vấn')],
      [CarFront,tour.transferEnabled&&tr('호텔 픽업','Đón tại khách sạn'),tour.transferNote?.[l]],
      [Utensils,tour.meal?.[l],tr('식사','Bữa ăn')],
    ].filter(x=>x[1]).map(([Icon,title,note])=><div className="fact" key={title}><span className="ico" aria-hidden="true"><Icon size={21}/></span><div><strong>{title}</strong><small>{note}</small></div></div>)}</div>
    <div className="layout"><article className="article">
      <nav className="tabs" aria-label={tr('상세 정보','Thông tin chi tiết')}>{sections.map(([id,label])=><a key={id} className={active===id?'active':''} href={'#daily-'+id} aria-current={active===id?'location':undefined}>{label}</a>)}</nav>
      {sections.map(([id,label])=><section className="section" id={'daily-'+id} key={id}><h2>{label}</h2>
        {id==='overview'&&<><p className="lead">{product.overview?.[l]}</p><div className="highlight-grid">{tour.highlights.map((x,i)=><div className="highlight" key={i}><span className="check"><Check size={15}/></span><p>{x[l]}</p></div>)}</div></>}
        {id==='itinerary'&&<ol className="timeline">{tour.itinerary.map((x,i)=>{
          const photos=[x.assetId,...(x.extraAssetIds||[])].filter(Boolean)
            .map(id=>images.findIndex(m=>m.id===id||m.url?.endsWith('/'+id))).filter(n=>n>=0);
          const image=photos[0]??-1;
          // Existing imports put the location on the first line of the activity text.
          const lines=(x.description?.[l]||'').split(/\r?\n/);
          const location=x.location?.[l]||(!x.location&&lines.length>1?lines.shift():null);
          return <li className={'step'+(image<0?' compact':'')} key={x.key||i}>
            <span className="step-index">{String(i+1).padStart(2,'0')}</span>
            <div className="step-row">
              <div className="step-info">
                <time className="time" dateTime={x.time||undefined}>{formatClock(x.timeLabel?.[l]||[x.time,x.endTime].filter(Boolean).join(' – '))}</time>
                <h3>{x.title?.[l]}</h3>
                {location&&<div className="step-place"><MapPin size={14}/>{location}</div>}
                <p className="step-copy">{lines.join('\n')}</p>
              </div>
              {image>=0&&photo(images[image],image,'step-photo')}
            </div>
          {photos.length>1&&<div className="step-album">{photos.slice(1).map(n=>photo(images[n],n,'step-thumb'))}</div>}
          </li>;
        })}</ol>}
        {id==='services'&&<div className="split">{['includes','excludes'].map(key=>tour[key]?.length>0&&<div className={key==='includes'?'included':'excluded'} key={key}><h3>{key==='includes'?tr('포함 사항','Bao gồm'):tr('불포함 사항','Không bao gồm')}</h3><ul className="checklist">{tour[key].map((x,i)=><li key={i}>{x[l]}</li>)}</ul></div>)}</div>}
        {id==='pickup'&&<><p className="lead">{tour.transferNote?.[l]}</p><div className="zone-table">{tour.pickupZones.map(x=><div className="zone-row" key={x.key}><div><p>{x.title[l]}</p><small>{x.note?.[l]}</small></div><span className="zone-fee">{x.mode==='included'?tr('포함','Đã bao gồm'):x.mode==='fixed'&&tour.marketPrices?.[x.key]?.[currency]!=null?' + '+money(tour.marketPrices[x.key][currency]):tr('상담','Cần tư vấn')}</span></div>)}</div></>}
        {id==='policy'&&<div className="faqs">{tour.policies.map((x,i)=><details key={x.key||i}><summary>{x.title?.[l]}</summary><p>{x.description?.[l]}</p></details>)}</div>}
        {id==='faq'&&<div className="faqs">{customerFaqs.map((x,i)=><details key={x.key||i}><summary>{x.question[l]}</summary><p>{x.answer[l]}</p></details>)}</div>}
      </section>)}
    </article><DailyTourRequest {...{product,tour,tr,locale:l,openNewConsultation,preview}} onPriceLabel={setPriceLabel}/></div>
    {!!images.length&&<dialog ref={dialog} aria-label={tr('사진 앨범','Album ảnh')} onKeyDown={e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="modal-head"><strong>{product.name[l]}</strong><button className="modal-close" onClick={()=>dialog.current.close()} aria-label={tr('닫기','Đóng')}>×</button></div>
      <div className="modal-body"><img className="dialog-photo" src={url(images[index])} alt={images[index].alt?.[l]||product.name[l]}/>{images[index].caption?.[l]&&<p className="photo-credit">{images[index].caption[l].split(/(https:\/\/[^\s]+)/).map((part,i)=>part.startsWith("https://")?<a href={part} key={i} target="_blank" rel="noreferrer">{part.split("/")[2]}</a>:part)}</p>}<div className="gallery-control"><button className="gal-btn" onClick={()=>move(-1)}>{tr('이전','Trước')}</button><span aria-live="polite">{index+1} / {images.length}</span><button className="gal-btn" onClick={()=>move(1)}>{tr('다음','Sau')}</button></div></div>
    </dialog>}
  </div></main>;
}
