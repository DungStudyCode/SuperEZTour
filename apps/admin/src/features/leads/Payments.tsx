import {useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Download,ChevronRight,ChartNoAxesCombined,Wallet,CalendarCheck,Clock3} from 'lucide-react';
import {useLocale} from '../../app/locale';
import {Modal} from '../../ui/components';
import type {BookingRow} from '../../../../../packages/contracts/booking.d.ts';
import {bookingLabel} from '../../../../../packages/ui/Booking';
import {day,ledger,sum,type Entry} from './tripLedger';

export function Payments({books}:{books:BookingRow[]}){
 const {locale,t}=useLocale(),ko=locale==='ko';
 const [params,setParams]=useSearchParams();
 const selected=params.get('code'),b=books.find(r=>r.code===selected);
 const [unit,setUnit]=useState(b?.currency||'VND'),[tab,setTab]=useState(0),[query,search]=useState(''),[page,go]=useState(0);
 const [from,start]=useState(''),[until,end]=useState(''),[filter,select]=useState(''),[channel,choose]=useState('');
 const fmt=(n:number,currency=unit)=>n.toLocaleString(ko?'ko-KR':'vi-VN')+(currency==='KRW'?' ₩':' ₫');
 const date=(s:string)=>new Date(s).toLocaleString(ko?'ko-KR':'vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Ho_Chi_Minh'});
 const labels=ko?['거래 내역','예약금','미수금','매출']:['Lịch sử giao dịch','Tiền cọc','Công nợ','Doanh thu'];
 const titles=ko?['매출','실수납','수납 예약금','현재 미수금']:['Doanh thu','Thực thu','Đã thu cọc','Công nợ hiện tại'];
 const kinds={deposit:t('Đặt cọc','예약금'),full:t('Thu đủ','전액'),partial:t('Thu một phần','부분 결제'),rest:t('Thu còn lại','잔금'),reverse:t('Đảo giao dịch','거래 취소'),debt:t('Còn nợ','미수'),revenue:t('Hoàn thành','완료')};
 const method=t('Ghi nhận thủ công','수동 입금');
 const groups=ledger(books,unit,from,until),[cash,deposits,debt,revenue]=groups;
 const state=(r:Entry)=>r.kind==='debt'?(r.b.overdue?t('Quá hạn','기한 초과'):r.b.reported?t('Chờ đối soát','확인 대기'):kinds.debt):kinds[r.kind];
 const rows=groups[tab].filter(r=>tab!==2||(!from||day(r.at)>=from)&&(!until||day(r.at)<=until));
 const statuses=[...new Set(rows.map(state))];
 const filtered=rows.filter(r=>(!channel||!!r.tx)&&(!statuses.includes(filter)||state(r)===filter)&&[r.b.code,r.b.lead,r.b.name,r.tx?.ref,r.b.title].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 const last=Math.max(0,Math.ceil(filtered.length/12)-1),current=Math.min(page,last);
 const open=(i:number)=>{setTab(i);go(0);select('');choose('');search('')};
 const columns=[t('Giao dịch / Ngày','거래 / 일자'),t('Khách hàng / Mã chuyến','고객 / 여행 번호'),t('Nội dung','구분'),t('Số tiền','금액'),t('Trạng thái','상태')];
 const values=(r:Entry)=>[r.tx?.ref||date(r.at),r.b.name+' · '+r.b.code,r.tx?method:r.b.title,fmt(r.amount),state(r)];
 function csv(){
  const content=[columns.concat([t('Thời gian','일시'),t('Tiền tệ','통화')]),...filtered.map(r=>values(r).concat([date(r.at),unit]))]
   .map(row=>row.map(v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/csv;charset=utf-8'}));a.download='payments-'+unit+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 }
 const dates=[...new Set([...cash,...revenue].map(r=>day(r.at)))].sort();
 const series=[revenue,cash].map(entries=>{
  const amounts=new Map<string,number>();for(const r of entries)amounts.set(day(r.at),(amounts.get(day(r.at))||0)+r.amount);
  return dates.map(d=>amounts.get(d)||0);
 });
 const max=Math.max(1,...series.flat()),min=Math.min(0,...series.flat());
 const icons=[ChartNoAxesCombined,Wallet,CalendarCheck,Clock3];
 const overdue=debt.filter(r=>r.b.overdue);
 return <div className="td-admin td-finance">
  <div className="td-row"><h1>{t('Quản lý thanh toán','결제 관리')}</h1><div className="td-row">
   {(['KRW','VND'] as const).map(u=><button key={u} aria-pressed={u===unit} onClick={()=>{setUnit(u);select('');go(0)}}>{u}</button>)}
   <input type="date" aria-label={t('Từ ngày','시작일')} value={from} max={until} onChange={e=>{start(e.target.value);go(0)}}/>
   <input type="date" aria-label={t('Đến ngày','종료일')} value={until} min={from} onChange={e=>{end(e.target.value);go(0)}}/>
   <button className="td-main" onClick={csv}><Download size={16}/> {t('Xuất CSV','CSV 저장')}</button></div></div>
  <div className="td-metrics">{[revenue,cash,deposits,debt].map((data,i)=>{
   const Icon=icons[i];return <button key={i} onClick={()=>open([3,0,1,2][i])}><Icon size={19}/>{titles[i]}<strong>{fmt(sum(data))}</strong>
    <small>{i===3?overdue.length+' '+t('quá hạn','기한 초과')+' · '+fmt(sum(overdue)):data.length+' '+(i?t('giao dịch','건'):t('chuyến hoàn thành','여행 완료'))}</small></button>
  })}</div>
  <div className="td-charts"><section><b>{t('Doanh thu và thực thu','매출 및 실수납')}</b>
   <small>　● {titles[0]}　<span>● {titles[1]}</span></small>
   {dates.length?<><svg viewBox="0 0 550 160" role="img" aria-label={titles[0]+' / '+titles[1]}>
    {[0,1,2,3].map(n=><g key={n}><text x="0" y={14+44*n} fontSize="10">{fmt(Math.round(max-(max-min)*n/3))}</text><path stroke="#e0e8ee" d={'M100 '+(10+44*n)+'H540'}/></g>)}
    {series.map((v,i)=>{const points=v.map((y,j)=>[105+430*j/Math.max(1,dates.length-1),10+132*(max-y)/(max-min)]);
     return <g key={i} stroke={i?'#079e82':'#2456cf'}><polyline fill="none" strokeWidth="2.5" points={points.join(' ')}/>
      {points.map(([x,y],j)=><circle key={j} cx={x} cy={y} r="3" fill="white"><title>{dates[j]} · {titles[i]} {fmt(v[j])}</title></circle>)}</g>})}
    </svg><div className="td-row"><small>{dates[0]}</small><small>{dates.at(-1)}</small></div></>:<p>{t('Chưa có giao dịch','거래 없음')}</p>}</section>
   <section><b>{t('Kênh thanh toán','결제 수단')}</b><button className="td-channel" onClick={()=>{open(0);choose('manual')}}>
    <strong>{cash.length}</strong>{method} · {cash.length?100:0}%</button></section></div>
  <section className="td-table">
   <nav>{labels.map((x,i)=><button key={x} aria-pressed={tab===i} onClick={()=>open(i)}>{x}</button>)}</nav>
   <div className="td-row"><input type="search" placeholder={t('Mã giao dịch, chuyến đi, khách hàng…','거래 번호, 여행, 고객…')} value={query} onChange={e=>{search(e.target.value);go(0)}}/>
    <select value={statuses.includes(filter)?filter:''} onChange={e=>{select(e.target.value);go(0)}}><option value="">{t('Tất cả trạng thái','전체 상태')}</option>{statuses.map(v=><option key={v}>{v}</option>)}</select>
    {tab<2&&<select value={channel} onChange={e=>{choose(e.target.value);go(0)}}><option value="">{t('Tất cả kênh','전체 수단')}</option><option value="manual">{method}</option></select>}</div>
   <div className="td-scroll"><table><thead><tr>{columns.map(x=><th key={x}>{x}</th>)}</tr></thead>
   <tbody>{filtered.slice(current*12,current*12+12).map(r=><tr key={r.tx?.id||r.b.code} onClick={()=>setParams({code:r.b.code,...r.tx?{tx:r.tx.id}:{}})}>
    {values(r).map((v,i)=><td key={i}>{i===0?<><button>{v}</button>{r.tx&&<small>{date(r.at)}</small>}</>:i===4?<em>{v}</em>:v}</td>)}</tr>)}</tbody></table></div>
   <div className="td-row"><small>{filtered.length} {t('kết quả','건')}</small><button disabled={!current} onClick={()=>go(current-1)}>‹</button>{current+1}/{last+1}<button disabled={current>=last} onClick={()=>go(current+1)}>›</button></div>
  </section>
  {b&&<Modal drawer title={b.code} description={b.name+' · '+b.title} close={()=>setParams({})} closeLabel={t('Đóng','닫기')}>
   <div className="td-admin td-bill"><h2>{bookingLabel(b.status,ko)}</h2><p>{b.date} · {b.guests} {t('khách','명')}</p>
    {[[t('Tổng tiền','총액'),b.total],[t('Tiền cọc','예약금'),b.deposit||0],[t('Đã thu','수납'),b.paid],[t('Còn lại','잔액'),b.balance]].map(([k,v])=><div key={k} className="td-row">{k}<b>{fmt(Number(v),b.currency)}</b></div>)}
    <h3>{labels[0]}</h3>{b.transactions?.map(x=><div key={x.id} className="td-row" aria-current={params.get('tx')===x.id}><span>{x.ref}<small>{date(x.at)} · {x.reverse?kinds.reverse:method}</small></span><b>{fmt(x.amount,b.currency)}</b></div>)}
    <Link to={'/trips/'+b.ref}>{t('Mở hồ sơ chuyến đi','여행 정보')}</Link>
    <Link className="td-main" to={'/trips/'+b.ref+'?booking='+b.version}>{t('Đối soát và điều chỉnh','입금 확인 및 정정')}</Link></div></Modal>}
 </div>
}
