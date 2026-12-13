import {moneyText} from '../../displayCurrency.js';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Flag, Images, MapPin, Mountain, X, ConciergeBell, Maximize2 } from 'lucide-react';
import { mediaUrl } from '../../../../pages/Marketplace/marketplaceData';
import { catalogPaths, useCatalog } from '../../../../pages/Marketplace/catalogClient';
import { productDetailPath } from '../../../../pages/Marketplace/paths';
import GolfRequest from './GolfRequest.jsx';
import './golf.css';
import LocationMap from './LocationMap.jsx';
import './golfPremium.css';

function pictures(product, locale) {
  const media = [product.cover, ...(product.media || []).filter(m => m.kind === 'image')];
  const seen = new Set();
  return media.flatMap(m => {
    const url = m?.url?.startsWith('/api/v1/admin/catalog/media/') ? m.url : mediaUrl(m?.url);
    if (!url || seen.has(url)) return [];
    seen.add(url);
    return [{ url, title: product.name[locale], alt: m.alt?.[locale] || product.name[locale], illustration: product.illustrative }];
  });
}

function Album({ images, index, setIndex, dialog, tr }) {
  const image = images[index];
  const move = step => setIndex(current => (current + step + images.length) % images.length);
  return <dialog className="gf-light" ref={dialog} aria-label={tr('사진 앨범','Album ảnh')}
    onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
    onKeyDown={e => {
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    }}>
    <button type="button" className="gf-close" aria-label={tr('닫기','Đóng')} onClick={() => dialog.current.close()}><X/></button>
    {image && <figure>
      <img src={image.url} alt={image.alt}/>
      <figcaption aria-live="polite">{image.title} · {index + 1} / {images.length}</figcaption>
    </figure>}
    {images.length > 1 && <>
      <button className="gf-prev" aria-label={tr('이전 사진','Ảnh trước')} onClick={() => move(-1)}><ChevronLeft/></button>
      <button className="gf-next" aria-label={tr('다음 사진','Ảnh sau')} onClick={() => move(1)}><ChevronRight/></button>
    </>}
  </dialog>;
}

export default function GolfExperience(props) {
  return props.product.golf ? <Course {...props}/> : <RegionalGolf {...props}/>;
}

function Course(props) {
  const {product,locale:l,tr,returnTo,place}=props;
  const {facts,packages,facilities,location,servicePolicy,pricing,galleryAssetIds}=product.golf;
  const [choice,choose]=useState();
  const selected=packages.find(p=>p.key===choice)??packages[0];
  const setSelected=p=>choose(p.key);
  const [index,setIndex]=useState(0);
  const dialog=useRef(null);
  const images=pictures(product,l).filter(img=>img.url!=='/assets/golf-travel.svg');
  const show=i=>{setIndex(i);dialog.current.showModal()};
  const q=encodeURIComponent(location.pin ? location.pin.lat+','+location.pin.lng : location.mapsQuery||location.address[l]||"");
  const details=[facts.designer,facts.lengthMeters&&facts.lengthMeters.toLocaleString(l)+' m',facts.openedYear&&tr(facts.openedYear+'년 개장','Khai trương '+facts.openedYear),facts.nightGolf&&tr('야간 골프','Golf ban đêm')].filter(Boolean);
  const money=(value,units=1,pkg=selected)=>moneyText(value,pkg?.price.currency,l,units,product.id,pkg?.key,pkg?.price.manualKrw);
  return <main className="gf gc">
    <nav className="gf-trail"><Link to={returnTo}><ArrowLeft size={16}/>{tr('상품 둘러보기','Khám phá sản phẩm')}</Link> / <Link to="/marketplace?category=golf">{tr('골프','Golf')}</Link> / {place}</nav>
    <div className={'gc-gallery '+(images.length>=4?'gc-mosaic':'')}>
      <section className="gf-hero">
        {images.length>0 && <img fetchPriority="high" src={images[0].url} alt={images[0].alt}/>}
        <div className="gf-caption"><div className="gf-kicker"><Flag size={17}/> {tr('골프 여행','Du lịch Golf')}</div>
          <h1>{product.name[l]}</h1><div className="gf-place"><MapPin size={17}/>{[place,product.summary[l]].filter(Boolean).join(' · ')}</div>
        </div>
        {images.length ? <button onClick={()=>show(0)}><Images size={17}/>{tr('전체 사진','Album ảnh')} · {images.length}</button>
          : <small>{tr('일러스트','Tranh minh họa')}</small>}
      </section>
      {images.length>=4 && images.slice(1,4).map((img,i)=><button key={img.url} onClick={()=>show(i+1)}><img src={img.url} alt={img.alt}/></button>)}
      <Album {...{images,index,setIndex,dialog,tr}}/>
    </div>
    <div className="gf-layout" style={props.preview||!selected?{display:'block'}:undefined}>
      <article className="gf-story">
        <section><dl>{[[tr('홀 수','Số hố'),facts.holes],['Par',facts.par],[tr('지형','Địa hình'),facts.terrain[l]],[tr('호텔 이동','Đưa đón'),packages.some(p=>p.hotelTransfer)?tr('패키지 선택','Theo gói'):tr('상담','Tư vấn')]].filter(([,v])=>v).map(([key,v])=><div key={key}><dt>{key}</dt><dd>{v}</dd></div>)}</dl>
          <h2>{tr('코스 소개','Trải nghiệm sân Golf')}</h2><p>{product.overview[l]}</p>
          {details.length>0&&<p className="gc-sign">{details.join(' · ')}</p>}
          {facilities.length>0&&<div className="gc-fac">{facilities.map(f=>{
            const asset=product.media[galleryAssetIds.indexOf(f.assetIds[0])];
            const i=images.findIndex(image=>image.url===asset?.url);
            return <div key={f.key}>{images[i] && <button onClick={()=>show(i)}><img loading="lazy" src={images[i].url} alt={images[i].alt}/></button>}<b>{f.title[l]}</b><p>{f.description[l]}</p></div>
          })}</div>}
        </section>
        {selected&&<><section><h2>{tr('라운드 패키지','Gói dịch vụ')}</h2>
          <div className="gc-offers">{packages.map(p=><button key={p.key} aria-pressed={p===selected} onClick={()=>setSelected(p)}>
            <b>{p.title[l]}</b><span>{p.description[l]}</span>
            <strong>{money(p.price.amount,1,p)}</strong>{pricing.displayPriceLabel[l]}
          </button>)}</div><p>{pricing.quoteNotice[l]}</p>
        </section>
        <section aria-live="polite"><h2>{selected.title[l]}</h2>
          {(selected.includes.length>0||selected.excludes.length>0||product.golf.commonExclusions?.length>0)&&<div className="gc-terms">{[['includes',tr('포함 사항','Bao gồm')],['excludes',tr('불포함 사항','Không bao gồm')]].map(([key,label])=>{const items=key==='excludes'?[...selected[key],...(product.golf.commonExclusions||[])]:selected[key];return items.length>0&&<div key={key}><b>{label}</b><ul>{items.map(v=><li key={v.ko}>{v[l]}</li>)}</ul></div>})}</div>}
          {selected.conditions?.[l]&&<p>{selected.conditions[l]}</p>}
        </section></>}
        {servicePolicy.some(p=>p.title[l]&&p.description[l])&&<section><h2>{tr('이용 안내 및 유의 사항','Chính sách và lưu ý')}</h2>
          {servicePolicy.filter(p=>p.title[l]&&p.description[l]).map((p,i)=><details className="gc-policy" key={i} open={i===0}><summary>{p.title[l]}</summary><p>{p.description[l]}</p></details>)}</section>}
        {q&&<section><h2>{tr('오시는 길','Vị trí và di chuyển')}</h2><b>{location.address[l]}</b><p>{location.locationNote[l]}</p>
          {location.pin&&<LocationMap pin={location.pin} title={product.name[l]} tr={tr}/>}
          <a className="gf-map" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+q}>{tr('지도에서 보기','Mở Google Maps')}<ArrowUpRight size={16}/></a>
        </section>}
      </article>
      {selected&&!props.preview&&<GolfRequest {...props} {...{selected,setSelected,money}}/>}
    </div>
    {selected&&!props.preview&&<a className="gc-jump" href="#golf-plan"><b>{money(selected.price.amount)} · {tr('1인','người')}</b><span>{tr('일정 선택','Chọn ngày chơi')} ↗</span></a>}
  </main>
}

function RegionalGolf(props) {
  const { product, locale, tr, place, returnTo, suggestions } = props;
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const destination = product.destinationIds?.[0];
  const regional = useCatalog(destination ? catalogPaths.products({ destination, category:'golf' }) : null);
  const own = pictures(product, locale);
  const regionalAlbum = own.length < 2;
  const images = regionalAlbum ? [...own, ...(regional.data?.items || [])
    .filter(p => p.id !== product.id).flatMap(p => pictures(p, locale).slice(0,1))] : own;
  const show = i => { setIndex(i); dialog.current.showModal(); };
  const title = product.name[locale];
  const highlight = product.content?.find(c => c.kind === 'highlight')?.body?.[locale];
  const intro = product.overview?.[locale] || product.summary?.[locale];
  const travelTip = {
    'da-nang-coastal-links-round': tr(
      '해안의 바람에 맞춰 클럽을 고르고 모래 지형을 읽어 보세요. 라운드 후에는 해변을 산책하며 일행과 느긋한 저녁을 즐겨 보세요.',
      'Đón gió biển, đọc địa hình cát và cân nhắc cách tiếp cận từng hố. Sau vòng chơi, hãy dành buổi chiều dạo biển và cùng người thân thưởng thức bữa tối bên bờ Đà Nẵng.'),
    'da-nang-foothill-round': tr(
      '경사에 따라 달라지는 거리를 가늠하며 한 홀씩 공략해 보세요. 산기슭에서 보낸 하루를 마친 뒤에는 스파에서 쉬어 가는 일정을 추천해요.',
      'Độ dốc khiến mỗi cú đánh đòi hỏi một cách ước lượng cự ly khác nhau. Sau vòng chơi dưới chân núi, bạn có thể dành thời gian nghỉ ngơi tại spa.'),
  }[product.slug];
  const facts = [
    [Mountain, tr('코스 특징','Đặc điểm'), highlight],
    [Flag, tr('홀 수','Số hố'), product.holes ? tr(product.holes+'홀', product.holes+' hố') : null],
    [ConciergeBell, tr('시설 및 서비스','Tiện ích & dịch vụ'), product.content?.find(c => c.kind === 'amenities')?.body?.[locale]],
  ];
  const others = suggestions.filter(p => p.categoryId !== 'golf' && p.cover && p.salesStatus !== 'paused');
  const picks = Array.from(new Map(others.map(p => [p.categoryId,p])).values()).slice(0,3);
  const mapQuery = encodeURIComponent(place + ', Vietnam');
  return <main className="gf">
    <nav className="gf-trail"><Link to={returnTo}><ArrowLeft size={16}/> Marketplace</Link><span>/</span>
      <Link to="/marketplace?category=golf">{tr('골프','Golf')}</Link><span>/</span>{place}</nav>
    <section className="gf-hero">
      {own.length > 0 && <img fetchPriority="high" src={own[0].url} alt={own[0].alt}/>}
      <div className="gf-caption">
        <div className="gf-kicker"><Flag size={17}/> {tr('골프 여행','Du lịch Golf')}</div>
        <h1>{title}</h1>
        {place && <div className="gf-place"><MapPin size={17}/>{place} · {tr('베트남','Việt Nam')}</div>}
      </div>
      {own.length > 0 && <button onClick={() => show(0)}><Images size={18}/>{tr('사진 보기','Xem ảnh')} · {images.length}</button>}
    </section>
    <div className="gf-layout">
      <div className="gf-story">
        {product.illustrative && <small>{tr('여행을 위한 AI 일러스트로 실제 골프장 사진이 아닙니다.','Ảnh minh họa bằng AI, không phải ảnh chụp sân thực tế.')}</small>}
        <section>
          <h2>{tr('골프와 함께하는 하루','Một ngày cùng Golf')}</h2>
          <p>{product.illustrative && travelTip ? travelTip : intro}</p>
          <dl>{facts.map(([Icon,label,value]) => <div key={label}><dt><Icon size={19}/>{label}</dt>
            <dd>{value || tr('상담 시 확인','Xác nhận khi tư vấn')}</dd></div>)}</dl>
          {!travelTip && <p>{tr('골프를 즐긴 후에는 현지 식사나 스파를 일정에 더해 보세요.',
            'Sau buổi chơi, bạn có thể cùng người thân khám phá ẩm thực địa phương hoặc thư giãn tại spa.')}</p>}
        </section>
        {!!images.length && <section>
          <h2>{regionalAlbum ? tr('골프 여행 앨범','Album Golf')+' · '+place : tr('사진 앨범','Album ảnh')}</h2>
          <div className="gf-photos">{images.map((image,i) => <button key={image.url+i} onClick={() => show(i)}>
            <img loading="lazy" src={image.url} alt={image.alt}/><Maximize2 size={16}/><span>{image.title}</span>
          </button>)}</div>
          <Album {...{images,index,setIndex,dialog,tr}}/>
        </section>}
        {place && <section>
          <h2>{tr('여행 지역','Khu vực trải nghiệm')} · {place}</h2>
          <p>{tr('지역 지도입니다. 골프장 이름과 정확한 위치는 상담 시 확인해 주세요.',
            'Bản đồ hiển thị khu vực chung. Tên sân và địa chỉ cụ thể cần được xác nhận khi tư vấn.')}</p>
          <iframe loading="lazy" referrerPolicy="no-referrer" title={tr('지역 지도','Bản đồ khu vực')} src={'https://www.google.com/maps?q='+mapQuery+'&z=11&output=embed'}/>
          <a className="gf-map" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+mapQuery}>{tr('지도에서 보기','Mở Google Maps')}<ArrowUpRight size={17}/></a>
        </section>}
      </div>
      <GolfRequest {...props}/>
    </div>
    {picks.length > 0 && <section className="gf-picks"><h2>{tr('라운드와 함께 즐기는 여행','Kết hợp trong hành trình')}</h2>
      <div>{picks.map(p => <Link key={p.id} to={productDetailPath(p.slug)}>
        <img loading="lazy" src={mediaUrl(p.cover.url)} alt={p.cover.alt?.[locale] || ''}/>
        <span>{p.name[locale]}<ArrowUpRight size={19}/></span>
      </Link>)}</div>
    </section>}
  </main>;
}
