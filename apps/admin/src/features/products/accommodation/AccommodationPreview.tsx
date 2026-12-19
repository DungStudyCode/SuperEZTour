import {formatClock} from '../../../../../../packages/ui/clock';
﻿import {useEffect,useState} from 'react';
import {Link,useParams,useSearchParams} from 'react-router-dom';
import {useLocale} from '../../../app/locale';
import {SafeRichTextView} from '../content/SafeRichTextView';
import {parseSafeVideoSource} from '../media/uploadService';
import {AMENITY_CATEGORIES,AMENITY_CONDITIONS} from './amenities/amenitiesModel';
import {BED_TYPES,ROOM_AMENITIES,ROOM_UNIT_TYPES} from './roomManagerModel';
import css from './AccommodationWorkspace.module.css';

type Localized={ko:string;vi:string};
type Media={id:string;url:string;kind:'image'|'video';alt:Localized};
type Bed={type:string;quantity:number};
type Room={
  id:string;unitType:string;name:Localized;description:Localized;view:Localized;policy:Localized;extraBedPolicy:Localized;
  area:{min:number;max:number|null};
  capacity:{maxAdults:number;maxChildren:number;maxGuests:number;childAgeFrom:number|null;childAgeTo:number|null};
  bedrooms:{id:string;name:Localized;configurations:{id:string;beds:Bed[]}[]}[];
  beds:Bed[];amenities:string[];coverUrl:string;media:Media[];
  highlights:{ko:string[];vi:string[]};
};
type Projection={
  name:Localized;summary:Localized;overview:Localized;cover:{url:string;alt:Localized};media:Media[];
  property:{address:string;district:string;checkInTime:string;checkOutTime:string;childPolicy:Localized;extraBedPolicy:Localized;cancellationNote:Localized};
  rooms:Room[];
  amenities:{id:string;name:Localized;note:Localized;category:string;condition:string}[];
  content:{id:string;kind:string;heading:Localized;body:Localized}[];
};

function MediaList({items,locale}:{items:Media[];locale:'ko'|'vi'}){
  return <div className={css.previewMediaGrid}>{items.map(item=>{
    if(item.kind==='image')return <img key={item.id} loading="lazy" src={item.url} alt={item.alt[locale]}/>;
    const video=parseSafeVideoSource(item.url);
    if(video?.provider==='youtube'||video?.provider==='vimeo'){
      return <iframe key={item.id} loading="lazy" title={item.alt[locale]} src={video.embedUrl} allowFullScreen/>;
    }
    return <video key={item.id} controls preload="none" src={item.url} aria-label={item.alt[locale]}/>;
  })}</div>;
}

export default function AccommodationPreview(){
  const {productId}=useParams();
  const [search]=useSearchParams();
  const adminLocale=useLocale().locale;
  const requested=search.get('lang');
  const locale=requested==='ko'||requested==='vi'?requested:adminLocale;
  const t=(vi:string,ko:string)=>locale==='vi'?vi:ko;
  const label=(value:Localized)=>value[locale]||value[locale==='vi'?'ko':'vi'];
  const [result,setResult]=useState<{id:string;data:Projection|null;status:number}>();
  useEffect(()=>{
    if(!productId)return;
    const controller=new AbortController();
    fetch('/api/v1/admin/catalog/accommodation/drafts/'+encodeURIComponent(productId)+'/preview',{
      credentials:'same-origin',cache:'no-store',signal:controller.signal,
      headers:{Accept:'application/json'},
    }).then(async response=>{
      const data=response.ok?await response.json() as Projection:null;
      if(!controller.signal.aborted)setResult({id:productId,data,status:response.status});
    }).catch(()=>{
      if(!controller.signal.aborted)setResult({id:productId,data:null,status:0});
    });
    return ()=>controller.abort();
  },[productId]);
  const data=result?.id===productId?result?.data:undefined;
  const back='/products/accommodation/'+productId;
  if(!data)return <div role="status">
    {result?.id!==productId?t('Đang tải dữ liệu đã lưu…','저장된 데이터를 불러오는 중…'):
      [401,403].includes(result?.status??0)?t('Cần quyền Admin để xem.','관리자 권한이 필요합니다.'):
        t('Không thể mở bản xem trước.','미리보기를 열 수 없습니다.')}{' '}
    <Link to={back}>{t('Về hồ sơ','편집으로 돌아가기')}</Link>
  </div>;

  const bedLabel=(beds:Bed[])=>beds.map(bed=>{
    const type=BED_TYPES.find(([id])=>id===bed.type);
    return bed.quantity+' × '+(type?t(type[1],type[2]):t('Giường phụ','엑스트라 베드'));
  }).join(', ');
  const content=(kind:string)=>data.content.filter(item=>item.kind===kind);
  const translated=(options:[string,string,string][],key:string)=>{
    const option=options.find(item=>item[0]===key);
    return option?t(option[1],option[2]):key;
  };
  return <article className={css.workspace} lang={locale}>
    <div className="actions">
      <Link to={back}>{t('Về hồ sơ','편집으로 돌아가기')}</Link>
      <Link to="?lang=vi" aria-current={locale==='vi'?'page':undefined}>VI</Link>
      <Link to="?lang=ko" aria-current={locale==='ko'?'page':undefined}>KO</Link>
      <span>{t('Xem trước · Dữ liệu đã lưu','미리보기 · 저장된 데이터')}</span>
    </div>
    <section className={css.moduleCard}>
      <h1>{label(data.name)}</h1>
      <p>{[data.property.address,data.property.district].filter(Boolean).join(' · ')}</p>
      <p>{label(data.summary)}</p>
      {data.cover.url&&<img className={css.previewHero} src={data.cover.url} alt={label(data.cover.alt)}/>}
      <SafeRichTextView html={label(data.overview)}/>
      {content('highlight').length>0&&<ul>{content('highlight').map(item=><li key={item.id}>{label(item.body)}</li>)}</ul>}
      <MediaList items={data.media.filter(item=>item.url!==data.cover.url)} locale={locale}/>
    </section>
    <section className={css.moduleCard}>
      <h2>{t('Hạng phòng','객실 유형')}</h2>
      {data.rooms.map(room=><details key={room.id} className={css.moduleCard}>
        <summary>{label(room.name)} · {translated(ROOM_UNIT_TYPES,room.unitType)}</summary>
        <p>{room.area.min}{room.area.max&&room.area.max!==room.area.min?'–'+room.area.max:''} m² · {label(room.view)}</p>
        <p>{t('Tối đa','최대')} {room.capacity.maxGuests} · {t('Người lớn','성인')} {room.capacity.maxAdults} · {t('Trẻ em','아동')} {room.capacity.maxChildren}
          {room.capacity.childAgeFrom!=null&&' ('+room.capacity.childAgeFrom+'–'+room.capacity.childAgeTo+')'}</p>
        <p>{label(room.description)}</p>
        {room.bedrooms.length?<ul>{room.bedrooms.map(bedroom=><li key={bedroom.id}>
          {label(bedroom.name)} · {bedroom.configurations.map(config=>bedLabel(config.beds)).join(t(' hoặc ',' 또는 '))}
        </li>)}</ul>:<p>{bedLabel(room.beds)}</p>}
        {room.amenities.length>0&&<ul>{room.amenities.map(id=>{
          const amenity=ROOM_AMENITIES.find(item=>item.id===id);
          return amenity?<li key={id}>{label(amenity)}</li>:null;
        })}</ul>}
        {room.highlights[locale].length>0&&<ul>{room.highlights[locale].map((value,index)=><li key={index}>{value}</li>)}</ul>}
        {label(room.policy)&&<p>{label(room.policy)}</p>}
        {label(room.extraBedPolicy)&&<p>{label(room.extraBedPolicy)}</p>}
        {room.coverUrl&&<img className={css.previewHero} src={room.coverUrl} alt={label(room.name)}/>}
        <MediaList items={room.media.filter(item=>item.url!==room.coverUrl)} locale={locale}/>
      </details>)}
    </section>
    <section className={css.moduleCard}>
      <h2>{t('Tiện ích & dịch vụ','편의시설 및 서비스')}</h2>
      {AMENITY_CATEGORIES.map(([id,vi,ko])=>{
        const group=data.amenities.filter(item=>item.category===id);
        return group.length>0&&<section key={id}><h3>{t(vi,ko)}</h3>
          <ul>{group.map(item=><li key={item.id}>
            {label(item.name)} · {translated(AMENITY_CONDITIONS,item.condition)} {label(item.note)}
          </li>)}</ul>
        </section>;
      })}
    </section>
    <section className={css.moduleCard}>
      <h2>{t('Chính sách & FAQ','정책 및 자주 묻는 질문')}</h2>
      <p>{t('Nhận phòng','체크인')} {formatClock(data.property.checkInTime||'')} · {t('Trả phòng','체크아웃')} {formatClock(data.property.checkOutTime||'')}</p>
      {[data.property.childPolicy,data.property.extraBedPolicy,data.property.cancellationNote].map((item,index)=>
        label(item)&&<p key={index}>{label(item)}</p>)}
      {data.content.filter(item=>item.kind==='policy'||item.kind==='faq').map(item=>
        <details key={item.id}><summary>{label(item.heading)}</summary><p>{label(item.body)}</p></details>)}
    </section>
    <section className={css.moduleCard}>
      <h2>{t('Giá lưu trú','숙박 요금')}</h2>
      <p>{t('Cần báo giá theo yêu cầu','별도 견적 필요')}</p>
    </section>
  </article>;
}

