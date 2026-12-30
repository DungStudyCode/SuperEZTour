import {useCallback} from 'react';
import {getDestinationLabel} from '../products/tourOverviewModel';
import {Chat,Inbox,type ChatResult} from '../../../../../packages/ui/Chat';
import {productRegistry} from '@superez/contracts/marketplace';
import {ProductTierBadge} from '@superez/contracts/tier-badge';
import {Link,useNavigate} from 'react-router-dom';
import {useLocale} from '../../app/locale';
import {useEffect,useState} from 'react';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {AdminError,apiQuery,item} from '../../api/client';
import type {Detail,EmployeePage,Status} from '../../api/types';
import {statuses} from '../../api/types';
import {useSession} from '../../app/session';
import {Badge,ErrorMessage,Modal,StateView} from '../../ui/components';
import {closureReasons,dateTime,destinations,statusLabel} from '../../ui/format';
import type {CustomerDetail} from '../customers/model';
import {Disclosure} from './Disclosure';
import {Notes,History} from './Records';
import style from './leads.module.css';
const interestLabels:Record<string,[string,string]>={rest:['Nghỉ dưỡng','휴양'],discover:['Khám phá','관광'],family:['Gia đình','가족 여행'],honeymoon:['Trăng mật','허니문'],food:['Ẩm thực','미식'],photo:['Chụp ảnh','사진 촬영']};
const optionLabels = {
  ticketTypeId:['Loại vé','티켓 종류'],ageBandId:['Nhóm tuổi','연령대'],slotId:['Khung giờ','시간대'],
  sailingId:['Chuyến tàu','운항편'],cabinTypeId:['Loại cabin','객실 유형'],cabinCount:['Số cabin','객실 수'],
  pickupTime:['Giờ đón','픽업 시간'],pickupPlaceId:['Điểm đón','픽업 장소'],dropoffPlaceId:['Điểm trả','하차 장소'],
  vehicleTypeId:['Loại xe','차량 종류'],vehicleCount:['Số xe','차량 수'],passengers:['Hành khách','승객 수'],
  luggageCount:['Hành lý','수하물 수'],tripMode:['Hành trình','운행 방식'],groupSize:['Số khách','인원'],
  guests:['Số khách','인원'],adults:['Người lớn','성인'],childAges:['Tuổi trẻ em','어린이 나이'],
  areaId:['Khu vực','지역'],languageCode:['Ngôn ngữ','언어'],startTime:['Bắt đầu','시작 시간'],
  durationMinutes:['Số phút','시간(분)'],treatmentId:['Liệu trình','프로그램'],variantId:['Lựa chọn','옵션'],
  seatingTime:['Giờ ăn','식사 시간'],menuId:['Thực đơn','메뉴'],holes:['Số hố','홀 수'],teeTime:['Giờ phát bóng','티타임'],
  addOnIds:['Dịch vụ thêm','추가 서비스'],occasionId:['Dịp','기념일'],roomCount:['Số phòng','객실 수'],
  roomTypeId:['Hạng phòng','객실 유형'],ratePlanId:['Gói phòng','요금제'],surchargeIds:['Phụ phí','추가 요금'],
} as const;

function SelectedOptions({config}:{config:Record<string,unknown>}){
  const {t}=useLocale();
  return <>{Object.entries(optionLabels).map(([key,labels])=>{
    const value=config[key];
    const text=(Array.isArray(value)?value:[value]).filter(v=>typeof v==='number'||typeof v==='string').join(', ');
    return text ? <p key={key}>{t(labels[0],labels[1])} · {text}</p> : null;
  })}</>;
}

type Flow='contact'|'special'|'assignment'|'status'|'close'|'reopen';
type WriteFlow=Exclude<Flow,'contact'|'special'>;
const titles:Record<WriteFlow,string>={assignment:'Phân công lead',status:'Cập nhật trạng thái',close:'Đóng lead',reopen:'Mở lại lead'};
function Assignment({lead}:{lead:Detail}){
 const {api,state}=useSession();
 const [after,setAfter]=useState(''),[selected,setSelected]=useState(lead.assigneeId??'');
 const data=useQuery({queryKey:['employees',state.kind==='ready'?state.identity.id:'','assignment',after],queryFn:({signal})=>api.get<EmployeePage>('/employees'+apiQuery({limit:'50',after}),'auth_list',signal)});
 const eligible=data.data?.employees.filter(x=>x.role==='CONSULTANT'&&x.status==='ACTIVE')??[];
 return <div className="stack"><label>Chuyên viên tư vấn<select name="assigneeId" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Bỏ phân công</option>
 {selected&&!eligible.some(x=>x.id===selected)&&<option value={selected}>Người đang chọn</option>}
 {eligible.map(x=><option key={x.id} value={x.id}>{x.displayName}</option>)}</select></label>
 {data.isPending&&<small>Đang tải danh sách…</small>}<ErrorMessage error={data.error}/>
 <div className="actions">{after&&<button type="button" onClick={()=>setAfter('')}>Trang đầu</button>}{data.data?.nextCursor&&<button type="button" onClick={()=>setAfter(data.data!.nextCursor!)}>Thêm nhân viên</button>}</div></div>;
}
function LeadAction({flow,lead,path,close,refresh}:{flow:WriteFlow;lead:Detail;path:string;close:()=>void;refresh:()=>Promise<void>}){
 const {api}=useSession();const [error,setError]=useState<unknown>(),[busy,setBusy]=useState(false),[reason,setReason]=useState('');
 const [tag]=useState(lead.mutationTag);
 const stale=error instanceof AdminError&&(error.status===412||error.status===428);
 const next=statuses[statuses.indexOf(lead.status)+1];
 return <Modal title={titles[flow]} description="Kiểm tra dữ liệu trước khi xác nhận thay đổi." close={()=>{if(!busy)close();}}>
 <form onSubmit={async e=>{
  e.preventDefault();if(busy||stale)return;
  const f=new FormData(e.currentTarget);const explanation=String(f.get('explanation')??'').trim();
  const body=flow==='assignment'?{assigneeId:f.get('assigneeId')||null}:flow==='status'?{status:next}:flow==='close'?{reasonCode:reason,...(explanation?{explanation}:{})}:{reason:String(f.get('reason')??'').trim()};
  setBusy(true);setError(null);
  try{await api.write(path+'/'+flow,'lead_mutation',body,{method:flow==='assignment'||flow==='status'?'PATCH':'POST',version:tag});await refresh();close();}
  catch(e){setError(e);}
  finally{setBusy(false);}
 }}>
 {flow==='assignment'&&<Assignment lead={lead}/>}
 {flow==='status'&&<p>{statusLabel[lead.status]} → {next?statusLabel[next]:''}</p>}
 {flow==='close'&&<><label>Lý do đóng<select required value={reason} onChange={e=>setReason(e.target.value)}><option value="">Chọn lý do</option>{Object.entries(closureReasons).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>{reason==='OTHER'&&<label>Giải thích<textarea name="explanation" required maxLength={500}/></label>}</>}
 {flow==='reopen'&&<label>Lý do mở lại<textarea name="reason" required maxLength={500}/></label>}
 <ErrorMessage error={error}/>
 <div className="actions">{stale?<button type="button" onClick={()=>void refresh().then(close)}>Tải lại lead</button>:<button className="primary" disabled={busy}>Xác nhận</button>}<button type="button" disabled={busy} onClick={close}>Hủy</button></div>
 </form></Modal>;
}
function ConsultationCustomer({id,lead}:{id:string;lead:Detail}){
 const {api,state}=useSession();
 const {t}=useLocale();
 const profile=useQuery({
  queryKey:['customer-ui','customer:'+(state.kind==='ready'?state.identity.id:''),'detail',id],
  queryFn:({signal})=>api.get<CustomerDetail>('/customers/'+encodeURIComponent(id),'customer_detail',signal),
  retry:false,
 });
 const customer=profile.data;
 if(profile.isError)return <button type="button" onClick={()=>void profile.refetch()}>{t('Tải lại hồ sơ khách hàng','고객 프로필 다시 불러오기')}</button>;
 if(!customer)return null;
 const requests=customer.consultationRequests??[];
 const currency=lead.preferences.preferredCurrency??lead.preferences.budget?.currency??lead.privateTour?.currency??lead.myTrip?.items.find(i=>i.estimate)?.estimate?.currency;
 return <section>
  <h3>{customer.avatarUrl&&<img src={customer.avatarUrl} width={32} height={32} alt=""/>} {customer.name} · {requests.length>1?t('Khách quay lại','재방문 고객'):t('Khách mới','신규 고객')}</h3>
  <dl>
   <dt>{t('Mã khách hàng','고객 ID')}</dt><dd style={{overflowWrap:'anywhere'}}>{id}</dd>
   {customer.email&&<><dt>Email</dt><dd style={{overflowWrap:'anywhere'}}>{customer.email}</dd></>}
   {customer.phone&&<><dt>{t('Điện thoại','전화번호')}</dt><dd>{customer.phone}</dd></>}
   {customer.locale&&<><dt>{t('Ngôn ngữ hồ sơ','계정 언어')}</dt><dd>{customer.locale.toUpperCase()}</dd></>}
   {currency&&<><dt>{lead.preferences.preferredCurrency?t('Tiền tệ ưu tiên','선호 통화'):t('Tiền tệ yêu cầu','상담 통화')}</dt><dd>{currency}</dd></>}
  </dl>
  <details><summary>{t('Tư vấn, Chat, báo giá và Booking','상담, 채팅, 견적 및 예약')} ({requests.length})</summary>
   {requests.map(r=><p key={r.id}><Link style={{overflowWrap:'anywhere'}} to={'/leads/'+encodeURIComponent(r.leadId||r.id)}>{r.title}</Link></p>)}
  </details>
 </section>;
}

export function LeadDrawer({id,close,inline=false,desk}:{desk?:{booked:boolean;list:import('react').ReactNode;summary:import('react').ReactNode};id:string;close:()=>void;inline?:boolean}){
 const {t,locale}=useLocale();
 const {api,state}=useSession(),cache=useQueryClient();
 const navigate=useNavigate();
 const chatCall=useCallback(async(payload:Record<string,unknown>)=>(await api.write<ChatResult>('/chat','lead_chat',payload)).data,[api]);
 const path='/leads/'+item(id);
 const detail=useQuery({queryKey:['lead',state.kind==='ready'?state.identity.id:'',id],queryFn:({signal})=>api.get<Detail>(path,'lead_detail',signal)});
 const [tab,setTab]=useState<'summary'|'notes'|'activity'>('summary'),[flow,setFlow]=useState<Flow>(),[draft,setDraft]=useState(false);
 const lead=detail.data;
 const tour=lead?.privateTour;
 useEffect(()=>{
  if(!detail.isError)return;
  setFlow(undefined);
  setDraft(false);
  cache.removeQueries({predicate:({queryKey})=>
   (queryKey[0]==='notes'||queryKey[0]==='activity')&&queryKey[2]===path});
 },[cache,detail.isError,path]);
 const refresh=async()=>{await Promise.all([cache.invalidateQueries({queryKey:['lead']}),cache.invalidateQueries({queryKey:['leads']}),cache.invalidateQueries({queryKey:['trip-desk']}),cache.invalidateQueries({queryKey:['dashboard']}),cache.invalidateQueries({queryKey:['activity']})]);};
 const choice=(value:Flow,label:string)=> <button type="button" onClick={()=>setFlow(value)}>{label}</button>;
 const next=(status:Status)=>statuses[statuses.indexOf(status)+1];
 const discard=()=>!draft||window.confirm('Bỏ ghi chú chưa lưu?');
 useEffect(()=>{
  if(!draft)return;
  const protect=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
  window.addEventListener('beforeunload',protect);
  return()=>window.removeEventListener('beforeunload',protect);
 },[draft]);
 const contents=<>
 {detail.isPending?<StateView kind="loading"/>:detail.isError?<div className="stack"><ErrorMessage error={detail.error}/><button onClick={()=>void detail.refetch()}>Tải lại</button></div>:lead&&<div className="stack">
 {!desk&&<><div><Badge status={lead.status}/>{state.kind==='ready' && state.identity.role==='ADMIN' && 'customerId' in lead && typeof lead.customerId==='string' && lead.customerId && <Link to={'/customers/'+encodeURIComponent(lead.customerId)}>{t("Hồ sơ khách hàng","고객 프로필")}</Link>}</div>
<div className={style.actions}>{lead.permissions.assign&&choice('assignment',t('Phân công','담당자 배정'))}{lead.permissions.changeStatus&&next(lead.status)&&next(lead.status)!=='CLOSED'&&choice('status',desk&&lead.status==='NEW'?t('Tiếp nhận yêu cầu','상담 접수'):t('Chuyển trạng thái','상태 변경'))}{lead.permissions.changeStatus&&choice('close',t('Đóng lead','상담 종료'))}{lead.permissions.reopen&&choice('reopen',t('Mở lại lead','상담 재개'))}</div>
</>}
 <div className={style.conversation+(desk?' td-conversation':'')}>{desk?desk.list:<aside className={style.threads}><h3>{t("Hội thoại","상담 채팅")}</h3><Inbox compact admin destination={id=>getDestinationLabel(id,locale==='ko'?'ko':'vi')||id} ko={locale==="ko"} call={chatCall} open={next=>{if(next!==id&&discard())navigate("/leads/"+next)}}/></aside>}<Chat desk={!!desk} key={id} admin seed={{destinationName:id=>({vi:getDestinationLabel(id,'vi')||'',ko:getDestinationLabel(id,'ko')||''}),adults:lead.adults,children:lead.children,ages:tour?.childAges,packageId:tour?.package?.id,surcharges:tour?.surcharges.map(s=>s.id),customer:lead.nameMasked??id,destination:lead.destination,budget:lead.preferences.budget,request:[...lead.preferences.interests||[],...lead.preferences.services||[],...lead.preferences.attractionIds,...lead.preferences.culinaryIds].join(', '),tour:!!tour&&!lead.myTrip,departure:lead.departureDate,days:lead.durationDays,
   titleKo:[getDestinationLabel(lead.destination,'ko'),lead.departureDate,lead.adults+' + '+lead.children].filter(Boolean).join(' · '),
   title:[getDestinationLabel(lead.destination,'vi'),lead.departureDate,lead.adults+' + '+lead.children].filter(Boolean).join(' · '),
   items:lead.myTrip?.items.length?lead.myTrip.items.map(item=>{
     const config=item.configuration;
     const description=(locale:'ko'|'vi')=>[
       item.productTier??item.actualTier,item.packageTier,item.packageName?.[locale]??config.packageId,
       item.golf?.title[locale],config.preferredTimeWindow,config.players,
       item.honeymoon?.stay[locale],item.honeymoon?.lodging?.[locale],item.honeymoon?.room?.[locale],
       item.honeymoon?.occasion[locale],...item.honeymoon?.breakdown?.upgrades.map(x=>x.title[locale])??[],
       ...item.dailyTour?.lines?.map(x=>x.title[locale]+' × '+x.quantity)??[],
       config.occupancy?.map(x=>x.adults+' + '+x.childAges.length).join(', ')
     ].filter(Boolean).join(' · ');
     // Legacy catalog records share the experiences storage category.
     const categoryId=item.honeymoon?'honeymoon':item.dailyTour?'daily-tours':item.categoryId;
     return {...item,categoryId,packageName:{ko:description('ko'),vi:description('vi')}};
   }):tour?[{...tour,categoryId:'private-tours',quantity:1,configuration:{departureDate:tour.departureDate},
     packageName:{ko:[tour.package?.name.ko,...tour.surcharges.map(s=>s.name.ko)].filter(Boolean).join(' · '),
       vi:[tour.package?.name.vi,...tour.surcharges.map(s=>s.name.vi)].filter(Boolean).join(' · ')},
     estimate:tour.total===null?null:{currency:tour.currency,amount:tour.total}
   }]:lead.accommodation?[{...lead.accommodation,categoryId:'accommodation',
     name:{ko:lead.accommodation.nameKo||lead.accommodation.productId,vi:lead.accommodation.nameVi||lead.accommodation.productId},
     configuration:lead.accommodation,packageName:{ko:lead.accommodation.roomId||'',vi:lead.accommodation.roomNameVi||''}
   }]:[]
 }} customerName={lead.nameMasked??undefined} reference={id} call={chatCall} ko={locale==='ko'} replyKo={lead.locale==='ko'}/><div>{desk?.summary}
 {desk&&<div className="td-steps">
 {!desk.booked&&lead.permissions.changeStatus&&next(lead.status)&&next(lead.status)!=='CLOSED'&&choice('status',lead.status==='NEW'?t('Tiếp nhận yêu cầu','상담 접수'):t('Chuyển trạng thái','상태 변경'))}
 {lead.permissions.assign&&choice('assignment',t('Phân công tư vấn','상담사 배정'))}
 {lead.permissions.changeStatus&&choice('close',t('Đóng tư vấn','상담 종료'))}
 {lead.permissions.reopen&&choice('reopen',t('Mở lại tư vấn','상담 재개'))}
 {state.kind==='ready'&&state.identity.role==='ADMIN'&&'customerId' in lead&&typeof lead.customerId==='string'&&lead.customerId&&<Link to={'/customers/'+encodeURIComponent(lead.customerId)}>{t('Hồ sơ khách hàng','고객 프로필')}</Link>}
 </div>}
 <div className={style.tabs} aria-label="Nội dung lead">{(['summary','notes','activity'] as const).map((value,i)=><button key={value} aria-pressed={tab===value} onClick={()=>{if(value!==tab&&discard()){setDraft(false);setFlow(undefined);setTab(value);}}}>{[t('Tổng quan','요약'),t('Ghi chú','메모'),t('Hoạt động','활동')][i]}</button>)}</div>
 {tab==='summary'&&<><div className={style.summary}>{state.kind==='ready' && state.identity.role==='ADMIN' && 'customerId' in lead && typeof lead.customerId==='string' && lead.customerId && <ConsultationCustomer id={lead.customerId} lead={lead}/>}<section><h3>{t('Khách hàng','고객')}</h3><dl><dt>{t('Họ tên','이름')}</dt><dd>{lead.nameMasked??'—'}</dd><dt>{t('Liên hệ','연락처')} · {lead.contactMethod==='whatsapp'?'WhatsApp':lead.contactMethod==='kakao'?'KakaoTalk':lead.contactMethod}</dt><dd>{lead.contactMasked??'—'}</dd><dt>{t('Ngôn ngữ','언어')}</dt><dd>{lead.locale==='ko'?t('Tiếng Hàn','한국어'):t('Tiếng Việt','베트남어')}</dd>{lead.specialRequests&&<><dt>{t('Yêu cầu đặc biệt','특별 요청')}</dt><dd>{lead.specialRequests}</dd></>}<dt>{t('Đồng ý lưu dữ liệu','정보 저장 동의')}</dt><dd>{lead.consent?dateTime(lead.consent.acceptedAt):'—'}</dd></dl></section>
 <section><h3>{t('Chuyến đi','여행 정보')}</h3><dl><dt>{t('Điểm đến','여행지')}</dt><dd>{destinations[lead.destination]??lead.destination}</dd><dt>{t('Ngày đi','출발일')}</dt><dd>{lead.departureDate??t('Chưa chốt','미정')}</dd><dt>{t('Số ngày','기간')}</dt><dd>{lead.durationDays??t('Chưa chốt','미정')}</dd><dt>{t('Khách','인원')}</dt><dd>{lead.adults} {t('người lớn','성인')} · {lead.children} {t('trẻ em','아동')}</dd> {lead.preferences.desiredTier&&<><dt>{t('Hạng mong muốn','희망 등급')}</dt><dd>{lead.preferences.desiredTier==='ADVICE'?'Cần tư vấn thêm':<ProductTierBadge tier={lead.preferences.desiredTier} locale={lead.locale}/>}</dd></>}<dt>{t('Sở thích','관심사')}</dt><dd>{[...lead.preferences.attractionIds,...lead.preferences.culinaryIds].join(', ')||'—'}</dd><dt>{t('Phân công','담당자')}</dt><dd>{lead.assigneeId?t('Đã phân công','배정 완료'):t('Chưa phân công','배정 대기 중')}</dd></dl></section></div>
  {lead.source&&<p>{t('Nguồn','접수 경로')} · {lead.source} · {lead.entryRoute}</p>}
 {lead.preferences.budget&&<p>{t('Ngân sách tối đa','최대 예산')} · {lead.preferences.budget.maximum.toLocaleString()} {lead.preferences.budget.currency}</p>}
 {lead.preferences.interests?.length ? <p>{t('Sở thích','관심사')} · {lead.preferences.interests.map(id=>interestLabels[id]?t(...interestLabels[id]):id).join(', ')}</p>:null}
 {lead.preferences.services?.length ? <p>{t('Dịch vụ','서비스')} · {lead.preferences.services.map(id=>productRegistry[id]?t(productRegistry[id].name.vi,productRegistry[id].name.ko):id).join(', ')}</p>:null}
 {lead.accommodation&&<section>
   <h3>{t('Yêu cầu lưu trú','숙박 문의')}</h3>
   <strong>{lead.accommodation.productCode} {lead.accommodation.name}</strong>
   {lead.accommodation.categoryId&&<>
     <p lang="vi">{lead.accommodation.nameVi}</p>
     <p lang="ko">{lead.accommodation.nameKo}</p>
     <p>{lead.accommodation.destinationId} · {t('Liên hệ báo giá','견적 문의')}</p>
     {lead.accommodation.checkIn&&<p>{lead.accommodation.checkIn} – {lead.accommodation.checkOut}</p>}
     {lead.accommodation.roomNameVi&&<p>{lead.accommodation.roomNameVi}</p>}
   </>}
   <ProductTierBadge tier={lead.accommodation.productTier}/>
   <p>{lead.accommodation.categoryId&&lead.accommodation.categoryId+' · '}{lead.accommodation.productId}</p>
   {lead.accommodation.roomId&&<p>{t('Hạng phòng','객실 유형')} · {lead.accommodation.roomId}</p>}
 </section>}
 {lead.myTrip&&<section><h3>Yêu cầu chuyến đi tại thời điểm gửi</h3>
 <p>{lead.myTrip.requestKind==='GENERAL'?t('Tư vấn chung','일반 상담'):t('Tư vấn dịch vụ · Giá tạm tính','서비스 상담 · 예상 금액')} · {dateTime(lead.myTrip.capturedAt)}</p>
 {lead.myTrip.destinationIds.map(id=><div key={id}>
   <h4>{destinations[id]??id}{id===lead.myTrip?.primaryDestinationId?' · Điểm đến chính':''}</h4>
   <ul>{lead.myTrip?.items.filter(item=>item.destinationId===id).map(item=><li key={item.itemId}>
     <strong><ProductTierBadge tier={'productTier' in item?item.productTier:item.actualTier} locale={lead.locale}/>{item.productCode&&item.productCode+" · "}{item.name.vi} · {item.name.ko}</strong>
     {item.productId&&<p>{item.categoryId&&item.categoryId+' · '}{item.productId}</p>}
     {(item.configuration.packageId || item.configuration.stayId)&&<p>
       {t('Gói dịch vụ','패키지')} · {item.configuration.packageId ?? item.configuration.stayId}
       {[item.packageName?.vi,item.packageName?.ko,item.golf?.title.ko,item.honeymoon?.stay.ko].filter(Boolean).map(value=>' · '+value).join('')}
     </p>}
     {item.configuration.pickupZoneId&&<p>{t('Khu vực đón','픽업 구역')} · {item.configuration.pickupZoneId}</p>}
     {item.configuration.upgradeIds?.length ? <p>{t('Nâng cấp','업그레이드')} · {item.configuration.upgradeIds.join(', ')}</p> : null}
     {item.dailyTour?.lines?.map((line,index)=><p key={line.key+'-'+index}>
       {line.title.vi} · {line.title.ko} · {line.quantity} × {line.unitAmount.toLocaleString()} = {line.amount.toLocaleString()} {item.dailyTour?.currency}
     </p>)}
     <SelectedOptions config={item.configuration}/>
     {item.configuration.occupancy?.map((room,i)=><p key={i}>
       {t('Phòng','객실')} {i+1} · {t('Người lớn','성인')} {room.adults} · {t('Trẻ em','어린이')} {room.childAges.length}
     </p>)}
     {item.packageTier&&<p>{t('Hạng gói','패키지 등급')} <ProductTierBadge tier={item.packageTier} locale={lead.locale}/></p>}
     {item.priceSnapshot?.unitAmount!=null&&<p>{t('Đơn giá','단가')} · {item.priceSnapshot.unitAmount.toLocaleString()} {item.priceSnapshot.currency} / {item.priceSnapshot.pricingUnit}</p>}{' · '}{item.honeymoon ? ['Honeymoon · 2',item.honeymoon.packageRequest?'Yêu cầu đặt gói':'',item.honeymoon.breakdown&&[item.honeymoon.breakdown.baseAmount,item.honeymoon.breakdown.seasonAmount,...item.honeymoon.breakdown.upgrades.map(u=>u.title.vi+' '+u.amount)].join(' + ')+' = '+item.honeymoon.breakdown.total+' '+item.honeymoon.breakdown.currency,item.honeymoon.stay.vi,item.honeymoon.lodging?.vi,item.honeymoon.room?.vi,item.honeymoon.occasion.vi,item.honeymoon.notes].filter(Boolean).join(' · ') : item.golf ? [item.golf.title.vi,item.configuration.players+' golfer',({morning:'Sáng',afternoon:'Chiều',flexible:'Linh hoạt'} as Record<string,string>)[item.configuration.preferredTimeWindow||'']].join(' · ') : item.quantity}{' · '}
     {[item.configuration.departureDate??item.configuration.serviceDate??item.configuration.checkIn,item.configuration.checkOut].filter(Boolean).join(' – ')||'Chưa chốt ngày'}{' · '}
     {item.estimate?new Intl.NumberFormat('vi-VN',{style:'currency',currency:item.estimate.currency}).format(item.estimate.amount):'Cần báo giá'}
   </li>)}</ul>
 </div>)}
 </section>}
 {tour&&<div className={style.summary}><section><h3>Tour riêng tại thời điểm gửi</h3><dl>
 <dt>Tour</dt><dd><ProductTierBadge tier={'productTier' in tour?tour.productTier:tour.actualTier} locale={lead.locale}/>{tour.productCode&&tour.productCode+" · "}{tour.name.vi} · {tour.name.ko}</dd>
 <dt>{t('Sản phẩm','상품')}</dt><dd>{[tour.categoryId,tour.destinationId,tour.productId].filter(v=>v!=null).join(' · ')}</dd>
 {tour.unitAmount!=null&&<><dt>{t('Đơn giá','단가')}</dt><dd>{tour.unitAmount.toLocaleString()} {tour.currency} / {tour.pricingUnit}</dd></>}
 <dt>Ngày khởi hành</dt><dd>{tour.departureDate??t('Chưa chốt','미정')}</dd>
 <dt>Đoàn khách</dt><dd>{tour.adults} người lớn · {tour.childAges.length} trẻ em{tour.childAges.length>0&&` (tuổi ${tour.childAges.join(', ')})`}</dd>
 <dt>Gói dịch vụ</dt><dd><ProductTierBadge tier={tour.packageTier} locale={lead.locale}/>{tour.package?[tour.package.id,tour.package.name.vi,tour.package.name.ko].join(' · '):t('Mặc định','기본')}</dd>
 <dt>Phụ thu</dt><dd>{tour.surcharges.map(option=>option.name.vi).join(', ')||'—'}</dd>
 <dt>Giá dự kiến</dt><dd>{tour.total===null?(tour.quoteReason==='large-group'?'Cần báo giá · đoàn vượt giới hạn':'Cần báo giá riêng')
   :new Intl.NumberFormat('vi-VN',{style:'currency',currency:tour.currency}).format(tour.total)}</dd>
 </dl></section></div>}
 <div className={style.actions}>{lead.permissions.reveal&&choice('contact',t('Mở thông tin liên hệ','연락처 보기'))}{lead.permissions.reveal&&lead.hasSpecialRequests&&choice('special',t('Mở yêu cầu đặc biệt','특별 요청 보기'))}</div></>}
 {tab==='notes'&&<Notes path={path} canWrite={lead.permissions.addNote} dirty={setDraft} changed={()=>void cache.invalidateQueries({queryKey:['activity']})}/>}
 {tab==='activity'&&<History path={path}/>}
 </div></div>
 {(flow==='contact'||flow==='special')&&<Disclosure key={lead.assigneeId+'|'+lead.mutationTag} path={path} contactMethod={lead.contactMethod} special={flow==='special'} close={()=>setFlow(undefined)}/>}
 {flow&&flow!=='contact'&&flow!=='special'&&<LeadAction flow={flow} lead={lead} path={path} close={()=>setFlow(undefined)} refresh={refresh}/>}
 </div>}
 </>;
 if(inline)return <section className={style.workspace}>
 {!desk&&<header><button onClick={()=>{if(discard())close()}}>← {t('Danh sách','목록')}</button><strong>{t('CRM tư vấn','상담 관리')}</strong><small>{lead?.reference}</small></header>}
 {contents}</section>;
 return <Modal drawer title={(!detail.isError&&lead?.reference)||'Chi tiết lead'} description={t('Yêu cầu tư vấn và hội thoại','상담 신청 및 메시지')} closeLabel={t('Đóng','닫기')} close={()=>{if(discard())close();}}>{contents}</Modal>;
}
