
import type {BookingRow} from '../../../../../packages/contracts/booking.d.ts';
import {bookingLabel} from '../../../../../packages/ui/Booking';

import {useCallback} from 'react';
import {Inbox,type ChatResult} from '../../../../../packages/ui/Chat';
import {tierKeys} from '@superez/contracts/marketplace';
import {useLocale} from '../../app/locale';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {getCoreRowModel,useReactTable,flexRender,createColumnHelper} from '@tanstack/react-table';
import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {Search,CalendarCheck,CalendarDays,Clock3,Wallet,Bell,Download,SlidersHorizontal} from 'lucide-react';
import {apiQuery} from '../../api/client';
import {isUuid} from '../../api/params';
import {statuses} from '../../api/types';
import type {Lead,Page,EmployeePage} from '../../api/types';
import {useSession} from '../../app/session';
import {Badge,ErrorMessage,Heading,Modal,Panel,Pager,StateView} from '../../ui/components';
import {DESTINATION_LABELS} from '../products/tourOverviewModel';
import {dateTime,statusLabel} from '../../ui/format';
import {LeadDrawer} from './LeadDrawer';
import style from './leads.module.css';
const helper=createColumnHelper<Lead>();
const keys=['tier','reference','status','destination','from','to','assignee','assigneeId','sort'] as const;
export function LeadsPage(){
 const {t,locale}=useLocale();
 const {api,state}=useSession(),{leadId}=useParams(),navigate=useNavigate(),[search,setSearch]=useSearchParams();
 const chatCall=useCallback(async(payload:Record<string,unknown>)=>(await api.write<ChatResult>('/chat','lead_chat',payload)).data,[api]);
 const [pages,setPages]=useState<string[]>([]);
 const [validation,setValidation]=useState('');
 const destinations=Object.fromEntries(Object.entries(DESTINATION_LABELS).map(([k,v])=>[k,v[locale]]));
 const statusText=locale==='vi'?statusLabel:{NEW:'신규',CONTACTED:'연락 완료',CONSULTING:'상담 중',QUOTED:'견적 발송',CONFIRMED:'확정',CLOSED:'종료'};
 const source=(value='')=>{
  if(/trip/.test(value))return t('Hành trình','내 여행');
  if(/product|market|tour|pdp/.test(value))return t('Sản phẩm','상품');
  if(/blog/.test(value))return t('Blog','블로그');
  if(/destination/.test(value))return t('Điểm đến','여행지');
  return t('Tư vấn chung','일반 상담');
 };
 const allowed=state.kind==='ready'&&state.identity.role==='ADMIN';
 const shape=Object.fromEntries(keys.map(k=>[k,search.get(k)??'']));
 const cursor=search.get('cursor')??'';
 const result=useQuery({queryKey:['leads',state.kind==='ready'?state.identity.id:'',search.toString()],queryFn:({signal})=>api.get<Page<Lead>&{counts?:number[]}>('/leads'+apiQuery({...shape,cursor}),'lead_list',signal)});
 function toPage(value:string){const p=new URLSearchParams(search);if(value)p.set('cursor',value);else p.delete('cursor');setSearch(p);}
 const query=search.toString()?'?'+search.toString():'';
 const table=useReactTable({data:result.data?.items??[],columns:[
 helper.accessor('nameMasked',{header:t('Khách hàng','고객'),cell:({row:{original:x}})=><><Link className="link-button" to={'/leads/'+x.id+query}>{x.nameMasked||x.reference}</Link><small>{x.nameMasked&&x.reference} {x.contactMasked}</small></>}),
 helper.accessor('destination',{header:t('Chuyến đi','여행'),cell:({row:{original:x}})=><><b>{destinations[x.destination]??x.destination}</b><small>{x.tripDate} · {x.adults+x.children} {t('khách','명')}</small></>}),
 helper.accessor('source',{header:t('Nguồn / Dịch vụ','유입 경로'),cell:c=>source(c.getValue())}),
 helper.accessor('estimate',{header:t('Tạm tính','예상 금액'),cell:c=>c.getValue()||t('Cần báo giá','견적 필요')}),
 helper.accessor('status',{header:t('Trạng thái','상태'),cell:c=><Badge status={c.getValue()}/>}),
 helper.accessor('assigneeId',{header:t('Phụ trách','담당자'),cell:c=>c.row.original.agent||(c.getValue()?t('Đã phân công','배정 완료'):t('Chưa phân công','미배정'))}),
 helper.accessor('receivedAt',{header:t('Tiếp nhận · Seoul','접수 시간 · 서울'),cell:c=>dateTime(c.getValue())}),
 ],getCoreRowModel:getCoreRowModel(),manualPagination:true,manualSorting:true,manualFiltering:true});
 const [inbox,showInbox]=useState(false),[expanded,expand]=useState(false);
 const labels=locale==='ko'?['전체 문의','미배정','내 상담','기한 초과']:['Tất cả yêu cầu','Chưa phân công','Tôi phụ trách','Quá hẹn'];
 const icons=[CalendarCheck,Bell,Wallet,Clock3];
 const scopes=['','unassigned','mine','overdue'];
 function scope(value:string){
  const next=new URLSearchParams(search);next.delete('cursor');next.delete('assigneeId');
  if(value)next.set('assignee',value);else next.delete('assignee');
  setPages([]);setSearch(next)
 }
 if(leadId&&isUuid(leadId))return <LeadDrawer inline key={leadId} id={leadId} close={()=>navigate('/leads'+query,{replace:true})}/>;
 return <div className={style.crm}>
 <Heading title={t('Yêu cầu tư vấn','상담 요청')} subtitle={t('Tiếp nhận và theo dõi hành trình của khách hàng','상담 접수 및 고객 여정 관리')}/>
 <div className={style.bookingSummary}>{labels.map((name,i)=>{
  if(i===1&&!allowed)return null;
  const Icon=icons[i];
  return <button key={i} aria-pressed={!inbox&&shape.assignee===scopes[i]} onClick={()=>{showInbox(false);scope(scopes[i])}}>
   <Icon size={21}/><span>{name}<strong>{result.data?.counts?.[i]??'—'}</strong></span>
  </button>
 })}</div>
 <div className={style.bookingTabs}>
 <button aria-pressed={!inbox} onClick={()=>showInbox(false)}>{t('Yêu cầu tư vấn','상담 요청')}</button>
 <button aria-pressed={inbox} onClick={()=>showInbox(true)}>{t('Hội thoại tư vấn','상담 메시지')}</button>
 </div>
 {inbox?<Panel title={t('Hội thoại tư vấn','상담 메시지')}>
 <div className={style.inbox}><Inbox admin ko={locale==='ko'} call={chatCall} open={id=>navigate('/leads/'+id+query)}/></div>
 </Panel>:
 <Panel title={t('Danh sách yêu cầu','상담 목록')}><form key={keys.map(k=>shape[k]).join('|')} className={style.filters} onSubmit={e=>{
  e.preventDefault();const data=new FormData(e.currentTarget);const params=new URLSearchParams();
  const ref=String(data.get('reference')??'').trim().toUpperCase();
  if(ref&&!/^[A-Z0-9][A-Z0-9._-]{1,39}$/.test(ref)){setValidation(t('Nhập mã lead hoặc mã sản phẩm.','상담 또는 상품 코드를 입력하세요.'));return;}
  if(Boolean(data.get('from'))!==Boolean(data.get('to'))){setValidation('Chọn cả ngày bắt đầu và ngày kết thúc.');return;}
  for(const k of keys){const value=k==='reference'?ref:String(data.get(k)??(k==='assignee'?shape.assignee:''));if(value)params.set(k,value);}
  setValidation('');setPages([]);setSearch(params);
 }}>
 <label>{t("Mã lead hoặc mã sản phẩm","상담 코드 또는 상품 코드")}<input name="reference" placeholder="SEZ-… / PT-PQC-0001" defaultValue={shape.reference}/></label>
 <label>{t('Trạng thái','상태')}<select name="status" defaultValue={shape.status}><option value="">{t('Tất cả','전체')}</option>{statuses.map(s=><option key={s} value={s}>{statusText[s]}</option>)}</select></label>
 <label>{t('Điểm đến','여행지')}<select name="destination" defaultValue={shape.destination}><option value="">{t('Tất cả','전체')}</option>{Object.entries(destinations).map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>
 <button type="button" aria-expanded={expanded} onClick={()=>expand(!expanded)}><SlidersHorizontal size={15}/>{t('Bộ lọc','필터')}</button>
 <div hidden={!expanded} className={style.moreFilters}>
 <label>{t('Phân hạng','서비스 등급')}<select name="tier" defaultValue={shape.tier}><option value="">{t('Tất cả','전체')}</option>{tierKeys.map(v=><option key={v} value={v}>EZ {v}</option>)}<option value="ADVICE">{t('Cần tư vấn thêm','상담 필요')}</option></select></label>
 <label>{t('Từ ngày','시작일')}<input type="date" name="from" defaultValue={shape.from}/></label><label>{t('Đến ngày','종료일')}<input type="date" name="to" defaultValue={shape.to}/></label>
 {allowed&&<label>{t('Phân công','담당자')}<select name="assignee" defaultValue={shape.assignee}><option value="">{t('Tất cả','전체')}</option><option value="unassigned">{t('Chưa phân công','미배정')}</option><option value="mine">{labels[2]}</option><option value="overdue">{labels[3]}</option></select></label>}
 <label>{t('Sắp xếp','정렬')}<select name="sort" defaultValue={shape.sort||'newest'}><option value="newest">{t('Mới nhất','최신순')}</option><option value="oldest">{t('Cũ nhất','오래된 순')}</option></select></label>
 </div>
 <div className="actions"><button className="primary"><Search size={15}/> {t('Lọc','검색')}</button><button type="button" onClick={()=>{setValidation('');setPages([]);setSearch({});}}>{t('Bỏ lọc','초기화')}</button></div>
 {validation&&<p className={style.validation} role="alert">{validation}</p>}
 </form>
 {keys.some(k=>k!=='sort'&&shape[k])&&<div className="pad actions" aria-label="Bộ lọc đang dùng">
 {keys.filter(k=>k!=='sort'&&shape[k]).map(k=><button key={k} type="button" onClick={()=>{
  const p=new URLSearchParams(search);p.delete(k);p.delete('cursor');if(k==='from'||k==='to'){p.delete('from');p.delete('to');}
  setPages([]);setSearch(p);
 }}>{t('Bỏ','해제')} {k==='status'?statusText[shape[k] as keyof typeof statusText]??shape[k]:destinations[shape[k]]??shape[k]}</button>)}
 </div>}
 {result.isPending?<StateView kind="loading"/>:result.isError?<div className="pad stack"><ErrorMessage error={result.error}/><button onClick={()=>void result.refetch()}>{t('Thử lại','다시 시도')}</button></div>:!result.data?.items.length?<StateView kind="empty" message={t('Không tìm thấy yêu cầu.','상담 요청이 없습니다.')}/>:
 <div className="scroll-table"><table><thead>{table.getHeaderGroups().map(g=><tr key={g.id}>{g.headers.map(h=><th scope="col" key={h.id}>{flexRender(h.column.columnDef.header,h.getContext())}</th>)}</tr>)}</thead><tbody>{table.getRowModel().rows.map(row=><tr key={row.original.id}>{row.getVisibleCells().map(c=><td key={c.id}>{flexRender(c.column.columnDef.cell,c.getContext())}</td>)}</tr>)}</tbody></table></div>}
 <Pager previous={pages.length?()=>{toPage(pages[pages.length-1]);setPages(pages.slice(0,-1));}:cursor?()=>toPage(''):undefined} next={result.data?.nextCursor?()=>{setPages([...pages,cursor]);toPage(result.data!.nextCursor!);}:undefined}/>
 </Panel>}
 {leadId&&(<Modal drawer title="Không tìm thấy lead" description="Mã lead không hợp lệ." close={()=>navigate('/leads'+query,{replace:true})}><StateView kind="empty"/></Modal>)}
 </div>;
}

export function BookingsPage(){
 const {api,state}=useSession(),{locale,t}=useLocale(),ko=locale==='ko';
 const [params,change]=useSearchParams(),lead=params.get('lead');
 const manager=state.kind==='ready'&&state.identity.role==='ADMIN';
 const me=state.kind==='ready'?state.identity.id:'';
 const [filters,set]=useState<Record<string,string>>({}),[page,go]=useState(0),[chosen,pick]=useState<Map<string,BookingRow>>(new Map());
 const [assign,prompt]=useState(false),[working,lock]=useState(false),[message,notify]=useState('');
 const query=useQuery({queryKey:['bookings',me],queryFn:async()=> (await api.write<ChatResult>('/chat','lead_chat',{action:'bookings'})).data.bookings??[],refetchInterval:15000});
 const employees=useQuery({queryKey:['booking-staff',me],enabled:manager&&assign,queryFn:async({signal})=>{
  const list:EmployeePage['employees']=[];let after='';
  do{
   const result:EmployeePage=await api.get('/employees'+apiQuery({limit:'50',after}),'auth_list',signal);
   list.push(...result.employees);after=result.nextCursor||'';
  }while(after);
  return list.filter(x=>x.role==='CONSULTANT'&&x.status==='ACTIVE');
 }});
 const items=query.data||[],label=(value:string)=>bookingLabel(value,ko);
 const update=(key:string,value:string)=>{set({...filters,[key]:value});go(0);pick(new Map())};
 const control=(key:string)=>({name:key,value:filters[key]||'',onChange:(e:{target:{value:string}})=>update(key,e.target.value)});
 const reset=()=>{set({});go(0);pick(new Map())};
 const active=(x:BookingRow)=>!['CANCELLED','EXPIRED','REQUOTE','COMPLETED'].includes(x.status);
 const risk=(x:BookingRow)=>x.reported||x.overdue||['ISSUE','CANCEL_REQUESTED'].includes(x.status);
 const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10);
 const soon=new Date(Date.now()+7*3600000+6*86400000).toISOString().slice(0,10);
 const partial=(x:BookingRow)=>x.paid>0&&x.balance>0;
 const scopes=[()=>true,risk,(x:BookingRow)=>x.reported,(x:BookingRow)=>active(x)&&x.date>=today&&x.date<=soon,partial];
 const views=[()=>true,active,(x:BookingRow)=>x.assignee===me,(x:BookingRow)=>!x.assignee,(x:BookingRow)=>x.status==='COMPLETED',(x:BookingRow)=>x.status==='CANCELLED'];
 const fold=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d');
 const scope=Number(filters.scope||0),view=Number(filters.view||0);
 const order=filters.sort||'updated',dir=filters.direction==='asc'?1:-1;
 const money=(n:number,x:BookingRow)=>new Intl.NumberFormat(ko?'ko-KR':'vi-VN',{currency:x.currency,style:'currency',maximumFractionDigits:0}).format(n);
 const rows=items.filter(x=>scopes[scope](x)&&views[view](x)&&
  (!filters.search||fold([x.code,x.name,x.lead,x.title,'V'+x.version,x.destination,...x.categories].join(' ')).includes(fold(filters.search.trim())))&&
  (['destination','status','currency'] as const).every(k=>!filters[k]||x[k]===filters[k])&&
  (!filters.agent||x.assignee===filters.agent)&&(!filters.category||x.categories.includes(filters.category))&&
  (!filters.from||x.date>=filters.from)&&(!filters.to||!!x.date&&x.date<=filters.to)&&
  (!filters.payment||[x.overdue,x.paid===0&&x.balance>0,partial(x),x.paid===x.total][Number(filters.payment)-1]));
 const key=order as 'total'|'paid'|'balance'|'date'|'code'|'updated';
 rows.sort((a,b)=>{
  if(['total','paid','balance'].includes(order)&&a.currency!==b.currency)return a.currency.localeCompare(b.currency);
  return dir*(a[key]===b[key]?0:a[key]>b[key]?1:-1)||a.code.localeCompare(b.code);
 });
 const size=Number(filters.size||15),last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(last,page);
 const visible=rows.slice(current*size,(current+1)*size),selected=rows.filter(x=>chosen.has(x.code));
 function check(records:BookingRow[],value:boolean){
  const copy=new Map(chosen);for(const row of records)if(value)copy.set(row.code,row);else copy.delete(row.code);pick(copy)
 }
 async function apply(agent:string){
  lock(true);let failed=0;
  const targets=new Map(selected.map(x=>[x.ref,chosen.get(x.code)!]));
  for(const [id,row] of targets){
   if((row.assignee||'')===agent)continue;
   try{await api.write('/leads/'+id+'/assignment','lead_mutation',{assigneeId:agent||null},{method:'PATCH',version:row.tag})}
   catch{failed++}
  }
  await query.refetch();lock(false);prompt(false);pick(new Map());
  notify(t('Đã xử lý','처리')+' '+(targets.size-failed)+' / '+targets.size+(failed?' · '+t('Kiểm tra lại phân công','배정을 다시 확인하세요'):''));
 }
 function download(data:BookingRow[]){
  const headings=ko?['예약 번호','상담 번호','견적','고객','목적지','날짜','인원','서비스','통화','합계','입금','잔액','상태','담당자','수정일']:['Mã đơn','Lead','Phiên bản','Khách','Điểm đến','Ngày đi','Số khách','Dịch vụ','Tiền tệ','Tổng','Đã thu','Còn lại','Trạng thái','Nhân viên','Cập nhật'];
  const values=data.map(x=>[x.code,x.lead,'V'+x.version,x.name,x.destination,x.date,x.guests,x.count,x.currency,x.total,x.paid,x.balance,label(x.status),x.agent,x.updated]);
  const content=[headings,...values].map(row=>row.map(value=>{
   const text=String(value).replace(/[\r\n\t]/g,' ');
   return '"'+(/^\s*[=+@-]/.test(text)?"'":'')+text.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+content],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='bookings-'+new Date().toISOString().slice(0,10)+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 const [expanded,expand]=useState(false),[calendar,display]=useState(false);
 if(query.isPending)return <StateView kind="loading"/>;
 if(query.isError)return <ErrorMessage error={query.error}/>;
 const titles=ko?['전체 예약','처리 필요','입금 확인 대기','7일 이내 출발','잔금 미수']:['Tất cả Booking','Cần xử lý','Chờ đối soát','Khởi hành 7 ngày','Còn nợ sau cọc'];
 const tabs=ko?['전체','진행 중','내 예약','미배정','완료','취소']:['Tất cả','Đang xử lý','Của tôi','Chưa phân công','Hoàn thành','Đã hủy'];
 const metrics=[CalendarCheck,Bell,Clock3,CalendarDays,Wallet];
 return <div className={style.bookingPage}>
 <Heading title={t('Quản lý Booking','예약 관리')} subtitle={t('Điều hành dịch vụ, xác nhận và theo dõi công nợ','서비스와 예약 확정 및 잔금 관리')} action={<div className="actions">
 <select aria-label={t('Tiền tệ','통화')} {...control('currency')}><option value="">{t('Mọi tiền tệ','모든 통화')}</option><option>KRW</option><option>VND</option></select>
 {manager&&<button disabled={!rows.length} onClick={()=>download(rows)}><Download size={15}/>{t('Xuất CSV','CSV 내보내기')}</button>}
 <button className="primary" onClick={()=>display(true)}><CalendarDays size={15}/>{t('Lịch khởi hành','출발 일정')}</button></div>}/>
 <div className={style.bookingSummary}>{titles.map((name,i)=>{const Icon=metrics[i];return <button key={name} aria-pressed={scope===i} onClick={()=>{reset();set({scope:String(i)})}}><Icon size={21}/><span>{name}<strong>{items.filter(scopes[i]).length}</strong></span></button>})}</div>
 <Panel title={titles[scope]+' · '+rows.length}>
 <div className={style.bookingTabs}>{tabs.map((name,i)=><button key={name} aria-pressed={view===i} onClick={()=>update('view',String(i))}>{name}</button>)}</div>
 <div className={style.bookingFilters}>
 <input type="search" placeholder={t('Mã Booking, Lead, báo giá, tên khách','예약, 상담, 견적, 고객명')} {...control('search')}/>
 {(['destination','category','status','agent'] as const).map((key,i)=>{
 const title=(ko?['지역','서비스','상태','담당자']:['Điểm đến','Dịch vụ','Trạng thái','Phụ trách'])[i];
 const options=new Map(items.flatMap(x=>key==='category'?x.categories.map(v=>[v,v] as const):key==='agent'?[[x.assignee||'',x.agent] as const]:[[x[key],x[key]] as const]));
 return <select key={key} aria-label={title} {...control(key)}><option value="">{title}</option>{[...options].filter(([v])=>v).map(([v,n])=><option key={v} value={v}>{label(n)}</option>)}</select>})}
 <button aria-expanded={expanded} onClick={()=>expand(!expanded)}><SlidersHorizontal size={15}/>{t('Bộ lọc','필터')}</button><button onClick={reset}>{t('Xóa lọc','초기화')}</button>
 {expanded&&<>
 <label>{t('Khởi hành từ','출발일 시작')}<input type="date" {...control('from')}/></label>
 <label>{t('Đến ngày','종료일')}<input type="date" {...control('to')}/></label>
 <label>{t('Thu tiền','입금')}<select {...control('payment')}>{(ko?['전체','연체','미수','부분 입금','완납']:['Tất cả','Quá hạn','Chưa thu','Còn nợ sau cọc','Đã thu đủ']).map((v,i)=><option key={v} value={i||''}>{v}</option>)}</select></label>
 <label>{t('Sắp xếp','정렬')}<select {...control('sort')}>{['updated','code','date','total','paid','balance'].map((v,i)=><option key={v} value={v}>{(ko?['수정일','예약 번호','출발일','총액','입금','잔액']:['Cập nhật','Mã Booking','Khởi hành','Tổng tiền','Đã thu','Còn lại'])[i]}</option>)}</select></label>
 <select aria-label={t('Thứ tự','순서')} {...control('direction')}><option value="desc">{t('Giảm dần','내림차순')}</option><option value="asc">{t('Tăng dần','오름차순')}</option></select></>}
 </div>
 {filters.from&&filters.to&&filters.from>filters.to&&<p role="alert">{t('Ngày kết thúc phải sau hoặc bằng ngày bắt đầu','종료일을 확인하세요')}</p>}
 {message&&<p role="status">{message}</p>}
 <div className="actions">{['KRW','VND'].map(c=><span key={c}>{t('Còn lại','잔액')} {rows.filter(x=>x.currency===c).reduce((s,x)=>s+BigInt(x.balance),0n).toLocaleString()} {c}</span>)}</div>
 {!!selected.length&&<div className="actions"><strong>{selected.length} {t('đã chọn','선택')}</strong>
 <button onClick={()=>prompt(true)}>{t('Phân công','담당자 배정')}</button><button onClick={()=>download(selected)}>{t('Xuất đã chọn','선택 내보내기')}</button>
 <button onClick={()=>pick(new Map())}>{t('Bỏ chọn','선택 해제')}</button></div>}
 <div className="scroll-table"><table><thead><tr>
 {manager&&<th><input type="checkbox" aria-label={t('Chọn trang này','페이지 선택')} checked={!!visible.length&&visible.every(x=>chosen.has(x.code))} onChange={e=>check(visible,e.target.checked)}/></th>}
 {(ko?['예약 번호','고객','지역','출발일','서비스','상태','총액','잔액','담당자']:['Mã Booking','Khách hàng','Điểm đến','Khởi hành','Dịch vụ','Trạng thái','Tổng tiền','Còn lại','Phụ trách']).map((h,i)=><th key={h}>{h}</th>)}</tr></thead>
 <tbody>{visible.map(x=><tr key={x.code}>
 {manager&&<td><input aria-label={x.code} type="checkbox" checked={chosen.has(x.code)} onChange={e=>check([x],e.target.checked)}/></td>}
 <td><button className="link-button" onClick={()=>change({lead:x.ref,booking:String(x.version)})}>{x.code}</button><small>V{x.version} · {dateTime(x.updated)}</small></td>
 <td>{x.name}<small>{x.guests} {t('khách','명')}</small></td><td>{x.destination}<small>{x.categories[0]}</small></td><td>{x.date||'—'}</td>
 <td>{x.ready}/{x.count}<progress max={x.count} value={x.ready}/></td><td><strong>{label(x.status)}</strong><small>{x.reported?titles[2]:x.overdue?t('Quá hạn','연체'):''}</small></td>
 <td>{money(x.total,x)}<small>{t('Đã thu','입금')} {money(x.paid,x)}</small></td><td>{money(x.balance,x)}</td>
 <td><button className="link-button" onClick={()=>change({lead:x.ref})}>{x.agent||tabs[3]} · CRM</button></td></tr>)}</tbody></table></div>
 {!rows.length&&<StateView kind="empty"/>}
 <div className="actions"><select aria-label={t('Số dòng','페이지 크기')} {...control('size')}>{[15,25,50,100].map(n=><option key={n}>{n}</option>)}</select>
 <button disabled={!current} onClick={()=>go(current-1)}>‹</button>{current+1} / {last+1}<button disabled={current===last} onClick={()=>go(current+1)}>›</button></div>
 </Panel>
 {assign&&<Modal title={t('Phân công','담당자 배정')} description={t('Áp dụng theo Lead cho các đơn đã chọn','선택한 예약의 상담 담당자 변경')} close={()=>{if(!working)prompt(false)}}>
 <form onSubmit={e=>{e.preventDefault();void apply(String(new FormData(e.currentTarget).get('agentId')))}}><select name="agentId" required><option value="">{tabs[3]}</option>
 {employees.data?.map(x=><option value={x.id} key={x.id}>{x.displayName}</option>)}</select>
 {employees.isError&&<ErrorMessage error={employees.error}/>}<button disabled={working||employees.isPending} className="primary">{t('Xác nhận','확인')}</button></form></Modal>}
 {calendar&&<Modal drawer title={t('Lịch khởi hành','출발 일정')} description={t('Theo bộ lọc hiện tại','현재 필터 기준')} close={()=>display(false)}>
 {rows.filter(x=>x.date&&active(x)).sort((a,b)=>a.date.localeCompare(b.date)).map(x=><p key={x.code}><strong>{x.date}</strong> · {x.name} · {x.destination} <button onClick={()=>change({lead:x.ref,booking:String(x.version)})}>{x.code}</button></p>)}</Modal>}
 {lead&&isUuid(lead)&&<LeadDrawer key={lead} id={lead} close={()=>{change({},{replace:true});void query.refetch()}}/>}
 </div>
}
