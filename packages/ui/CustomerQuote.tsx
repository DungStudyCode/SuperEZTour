import {useEffect,useRef,useState,type ReactNode} from 'react';
import {CalendarDays,Users,Images,ChevronLeft,ChevronRight,X,Check,CheckCircle2,Clock3,Info,Minus,ShieldCheck} from 'lucide-react';
import type {Draft,Line} from './Quotation';
import './CustomerQuote.css';

type Props={bookingView?:{today?:string;progress:ReactNode;notice:ReactNode;summary:ReactNode;mobile:ReactNode;details:ReactNode};quote:Draft;previous?:Draft;vi:boolean;v:boolean;number:number;status:string;actions:ReactNode;history:ReactNode;printing?:boolean};
const formatDate=(date?:string)=>date?.split('-').reverse().join('/')||'';
function Gallery({images,index,close,title}:{images:string[];index:number;close:()=>void;title:string}){
 const ref=useRef<HTMLDialogElement>(null);
 const [at,go]=useState(index);
 const step=(n:number)=>go(i=>(i+n+images.length)%images.length);
 useEffect(()=>{ref.current?.showModal()},[]);
 return <dialog ref={ref} className="cq-gallery" onCancel={e=>{e.preventDefault();e.stopPropagation();close()}} onKeyDown={e=>{e.stopPropagation();if(e.key==="Escape"){e.preventDefault();close()}if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}>
 <button aria-label="×" onClick={close}><X/></button><img src={images[at]} alt={title}/>
 <div><button aria-label="←" onClick={()=>step(-1)}><ChevronLeft/></button>{at+1} / {images.length}<button aria-label="→" onClick={()=>step(1)}><ChevronRight/></button></div>
 </dialog>
}

export function CustomerQuote({bookingView,quote:q,previous,vi,v,status,actions,history,printing}:Props){
 const [day,pick]=useState(0),[photo,show]=useState<number>(),[bad,skip]=useState<string[]>([]);
 const lang=vi?'vi':'ko',t=(a:string,b:string)=>vi?a:b;
 const p=q.plan,base=p?.tour?q.lines[0]:undefined;
 const title=base&&[base.vi,base.ko].includes(q.title)?base[lang]:q.title||q.lines[0]?.[lang];
 const images=[...new Set(q.lines.map(l=>l.image).filter(x=>x&&!bad.includes(x)))];
 const unavailable=(url:string)=>skip(old=>old.includes(url)?old:[...old,url]);
 const money=(n:number)=>n.toLocaleString(vi?'vi-VN':'ko-KR')+(v?' ₫':' ₩');
 const total=(d:Draft)=>(v?d.totalV:d.totalK)!;
 const deposit=v?p?.depositV:p?.depositK,balance=v?p?.balanceV:p?.balanceK;
 const discount=v?q.discountV:q.discountK;
 const guests=p?.adults!=null?[p.adults+t(' người lớn','명 성인'),p.children?p.children+t(' trẻ em','명 아동'):''].filter(Boolean).join(' · '):'';
 const date=(i:number)=>p?.start?new Date(Date.parse(p.start)+86400000*i).toISOString().slice(0,10):'';
 const days=p?.tour&&q.lines.length>1?Array.from({length:p.days},(_,i)=>i):[0];
 const schedule=days.length>1;
 const current=bookingView?.today?days.findIndex(i=>date(i)===bookingView.today):-1;
 useEffect(()=>{if(current>=0)pick(current)},[current]);
 const range=[p?.start||base?.date,base?.end].filter((x,i,a)=>x&&a.indexOf(x)===i).map(formatDate).join(' – ');
 const price=(l:Line)=>l.billing==='included'?t('Đã bao gồm','포함'):l.billing==='free'?t('Miễn phí','무료'):money((v?l.sumV:l.sumK)!);
 const details=(l:Line)=>l[vi?'option':'optionKo'];

const parseItems=(raw:string,dedupe=false)=>{
 const out:string[]=[],seen=new Set<string>();
 for(const line of raw.split(/\r?\n+/)){
  const clean=line.replace(/^\s*(?:[-•*✓✔✗✕+]|\d+[.)])\s+/,'').trim();
  if(!clean)continue;
  const key=clean.toLowerCase();
  if(dedupe&&seen.has(key))continue;
  seen.add(key);
  out.push(clean);
 }
 return out;
};
 const activities=base&&q.lines.length>1?q.lines.slice(1):q.lines;
 return <div className="cq-page">
 <div className={'cq-banner cq-n'+Math.min(images.length,3)}>
 {images.slice(0,3).map((url,i)=><button key={url} onClick={()=>show(i)}><img src={url} alt={title} onError={()=>unavailable(url)}/></button>)}
 <div className="cq-heading"><b>{[p?.destination?.[lang],base?.code,base&&p&&p.days+t(' ngày','일')+' '+Math.max(0,p.days-1)+t(' đêm','박')].filter(Boolean).join('　·　')}</b>
 <h1>{title}</h1><div>{range&&<span><CalendarDays size={16}/> {range}</span>}{guests&&<span><Users size={16}/> {guests}</span>}</div></div>
 {!!images.length&&<button className="cq-photos" onClick={()=>show(0)}><Images size={16}/> {t('Xem ảnh','사진 보기')} · {images.length}</button>}
 </div>
 {photo!==undefined&&<Gallery images={images} index={photo} close={()=>show(undefined)} title={title}/>}
 {bookingView?.progress}
 <div className="cq-layout"><div className="cq-left">
 {bookingView?.notice}
 <div className="cq-box">
 <div className="cq-row"><h2>{base?t('Lịch trình của bạn','여행 일정'):t('Dịch vụ của bạn','서비스 내역')}</h2>{activities.some(l=>l.from)&&<small>{t('Giờ Việt Nam','베트남 현지 시각')}</small>}</div>
 {base&&details(base)&&<p>{details(base)}</p>}
 {schedule&&!printing&&<div className="cq-tabs">{days.map(i=><button key={i} aria-current={current===i?"date":undefined} aria-pressed={i===day} onClick={()=>pick(i)}>{t('Ngày ','일차 ')}{i+1} <small>{formatDate(date(i)).slice(0,5)}</small></button>)}</div>}
 {days.filter(i=>printing||i===day).map(i=>{
 const lines=activities.filter(l=>!schedule||(l.day??0)===i).sort((a,b)=>(a.from||'').localeCompare(b.from||''));
 return <div className="cq-day" key={i}>{printing&&schedule&&<h3>{t('Ngày ','일차 ')}{i+1} · {formatDate(date(i))}</h3>}
 {!lines.length&&<p>{t('Chưa có hoạt động','등록된 일정 없음')}</p>}
 {lines.map((l,j)=><div key={j} className={'cq-event '+(l.from?'':'cq-untimed')}>
 {l.from&&<div className="cq-time">{l.from}<small>{l.to}</small></div>}
 <div className="cq-copy"><strong>{l[lang]||l[vi?'ko':'vi']}</strong>
 {!schedule&&<small>{[l.date,l.end].filter(Boolean).map(formatDate).join(' – ')} {l.qty>1?' × '+l.qty:''}</small>}
 {details(l)&&<p>{details(l)}</p>}
 {l.billing==='free'&&<small>{price(l)}</small>}</div>
 {images.includes(l.image)&&<button onClick={()=>show(images.indexOf(l.image))}><img src={l.image} alt={l[lang]} onError={()=>unavailable(l.image)}/></button>}
 </div>)}</div>})}
 </div>
 <div className="cq-box cq-inclusions">
 {(()=>{
  const included=parseItems(p?.included?.[lang]||q.lines.filter(l=>l.billing==='included'||l.billing==='free').map(l=>l[lang]).join('\n'),!p?.included?.[lang]);
  const excluded=parseItems(p?.excluded?.[lang]||'');
  const policies=parseItems(vi?q.termsVi:q.termsKo);
  const emptyNote=(text:string)=><div className="cq-empty-note"><Info size={15} aria-hidden="true"/><span>{text}</span></div>;
  return <>
   <section className="cq-info-block cq-info-included">
    <div className="cq-info-head">
     <span className="cq-info-icon is-included" aria-hidden="true"><CheckCircle2 size={16}/></span>
     <h3>{t('Đã bao gồm','포함 사항')}</h3>
     {included.length>0&&<span className="cq-info-count is-included">{included.length} {t('hạng mục','개 항목')}</span>}
    </div>
    {included.length>0?<ul className="cq-check-grid">{included.map((item,i)=><li key={i}><span className="cq-mark is-included" aria-hidden="true"><Check size={12} strokeWidth={3}/></span><span>{item}</span></li>)}</ul>
     :emptyNote(t('Chưa có thông tin — chuyên viên sẽ xác nhận rõ khi tư vấn.','세부 안내 없음 — 상담 시 담당자가 명확히 안내해 드립니다.'))}
   </section>

   <section className="cq-info-block cq-info-excluded">
    <div className="cq-info-head">
     <span className="cq-info-icon is-excluded" aria-hidden="true"><Minus size={16} strokeWidth={2.5}/></span>
     <h3>{t('Chi phí chưa bao gồm','불포함 사항')}</h3>
     {excluded.length>0&&<span className="cq-info-count is-excluded">{excluded.length} {t('hạng mục','개 항목')}</span>}
    </div>
    {excluded.length>0?<ul className="cq-check-grid">{excluded.map((item,i)=><li key={i}><span className="cq-mark is-excluded" aria-hidden="true"><Minus size={12} strokeWidth={3}/></span><span>{item}</span></li>)}</ul>
     :emptyNote(t('Chưa có thông tin — mọi chi phí phát sinh sẽ được báo rõ trước khi xác nhận.','세부 안내 없음 — 추가 비용은 확정 전에 명확히 안내해 드립니다.'))}
   </section>

   <section className="cq-info-block cq-info-policy">
    <div className="cq-info-head">
     <span className="cq-info-icon is-policy" aria-hidden="true"><ShieldCheck size={16}/></span>
     <h3>{t('Chính sách','이용 약관')}</h3>
    </div>
    {policies.length>0?<div className="cq-policy-card">{policies.map((item,i)=><p key={i}>{item}</p>)}</div>
     :emptyNote(t('Chưa có điều khoản riêng — áp dụng chính sách tiêu chuẩn khi xác nhận dịch vụ.','별도 약관 없음 — 서비스 확정 시 기본 정책이 적용됩니다.'))}
   </section>
  </>;
 })()}
 </div>
 {!printing&&(history||previous)&&<div className="cq-box cq-history">{history}
 {previous&&<details><summary>{t('So với báo giá trước','이전 견적 비교')} {!previous.currency||previous.currency===q.currency?'· Δ '+money(total(q)-total(previous)):''}</summary>
 <strong>{previous.title} · {previous.currency&&previous.currency!==q.currency?((previous.currency==="VND"?previous.totalV:previous.totalK)?.toLocaleString()+" "+previous.currency):money(total(previous))}</strong>
 {previous.lines.map((l,i)=><p key={i}>{l[lang]} · {details(l)} {formatDate(l.date)} {l.from} {l.to} × {l.qty} {!previous.plan?.bundle&&(!previous.currency||previous.currency===q.currency)&&price(l)}</p>)}
 <p>{vi?previous.termsVi:previous.termsKo}</p></details>}</div>}
 {bookingView?.details}
 </div>
 {bookingView?bookingView.summary:<aside className="cq-box cq-summary">
 <div className="cq-row"><span>{t('Báo giá','견적서')}</span><b><CheckCircle2 size={13}/>{status}</b></div>
 <h3>{p?.bundle?t('Giá trọn gói','패키지 금액'):t('Tổng báo giá','총 견적 금액')}</h3>
 <strong className="cq-amount">{money(total(q))}</strong>
 {!p?.bundle&&<div className="cq-breakdown">{q.lines.filter(l=>!l.billing||l.billing==='extra').map((l,i)=><div key={i}>
 <div className="cq-row"><span>{l[lang]} × {l.qty}</span><b>{price(l)}</b></div>
 {!!(v?l.extraV:l.extraK)&&<small>{t('Đã gồm phụ thu','추가 요금 포함')} {money(v?l.extraV:l.extraK)}</small>}</div>)}
 {!!discount&&<div className="cq-row">{t('Giảm giá','할인')}<b>−{money(discount)}</b></div>}</div>}
 {deposit!=null&&<div className="cq-payment"><div className="cq-row">{t('Đặt cọc','예약금')} {p?.deposit}%<b>{money(deposit)}</b></div>
 {balance!=null&&<div className="cq-row">{t('Còn lại sau cọc','잔금')}<b>{money(balance)}</b></div>}</div>}
 <div className="cq-exp"><Clock3 size={16}/> {t('Hạn đến','유효 기간')} {formatDate(q.expires)} (UTC+7)</div>
 {!printing&&<div className="cq-controls">{actions}</div>}
 </aside>}</div>
 {bookingView?.mobile}
 {!bookingView&&!printing&&<div className="cq-bottom"><strong>{money(total(q))}</strong><button onClick={e=>e.currentTarget.closest('.cq-page')?.querySelector('.cq-summary')?.scrollIntoView({block:'start'})}>{t('Xem báo giá','견적 보기')}</button></div>}
 </div>
}
