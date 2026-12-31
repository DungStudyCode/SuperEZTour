import { useSession } from '../../app/session';
import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleUserRound, Search, Trash2, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useLocale } from '../../app/locale';
import { Heading, Modal, Pager, StateView } from '../../ui/components';
import { customerAdapter, initialFilters } from './model';
import type { Customer, CustomerAction, CustomerAdapter, CustomerDetail, CustomerFilters } from './model';
import styles from './customers.module.css';

function useCustomerCopy() {
  const { t, locale } = useLocale();
  const date = (value?:string) => value && Number.isFinite(Date.parse(value))
    ? new Intl.DateTimeFormat(locale==='ko'?'ko-KR':'vi-VN',{dateStyle:'medium',timeStyle:'short',hourCycle:'h23',numberingSystem:'latn'}).format(new Date(value)) : '—';
  return {t,date};
}

function Identity({ customer }:{customer:Customer}) {
  const [failed,setFailed]=useState(false);
  return <div className={styles.identity}><span className={styles.avatar}>{customer.avatarUrl && !failed
    ? <img src={customer.avatarUrl} alt="" onError={()=>setFailed(true)} />
    : <CircleUserRound size={21} aria-hidden="true" />}</span>
    <strong>{customer.name || '—'}</strong></div>;
}

function Flags({ customer }:{customer:Customer}) {
  const {t}=useLocale();
  return <div className={styles.flags}>
    <span data-tone={customer.status==='locked'?'danger':'positive'}>{customer.status==='locked'?t('Đã khóa','잠김'):t('Đang hoạt động','활성')}</span>
    <span>{customer.emailVerified === undefined ? '—' : customer.emailVerified?t('Đã xác minh','인증됨'):t('Chưa xác minh','미인증')}</span>
  </div>;
}

function DetailBody({ customer, onAction }:{customer:CustomerDetail;onAction:(kind:CustomerAction['kind'])=>void}) {
  const {t,date}=useCustomerCopy();
  const [tab,setTab]=useState('profile');
  const tabs=[
    ['profile',t('Thông tin cá nhân','개인 정보')],
    ['trips',t('Chuyến đi','여행')],
    ['requests',t('Yêu cầu tư vấn','상담 요청')],
    ['activity',t('Lịch sử hoạt động','활동 기록')],
  ];
  const empty = <StateView kind="empty" message={t('Chưa có dữ liệu.','표시할 내역이 없습니다.')} />;
  return <>
    <div className={styles.detailIdentity}><Identity customer={customer}/><Flags customer={customer}/></div>
    <div className={styles.actions}>
      {customer.canManage ? <>
        <button onClick={()=>onAction(customer.status==='locked'?'unlock':'lock')}>{customer.status==='locked'?t('Mở khóa','잠금 해제'):t('Khóa tài khoản','계정 잠금')}</button>
        <button onClick={()=>onAction('revoke')}>{t('Thu hồi phiên đăng nhập','로그인 세션 해제')}</button>
        <button className={styles.danger} onClick={()=>onAction('delete')}><Trash2 size={16}/>{t('Xóa tài khoản','계정 삭제')}</button>
      </> : <p>{t('Bạn không có quyền thay đổi tài khoản này.','이 계정을 수정할 권한이 없습니다.')}</p>}
    </div>
    <nav className={styles.tabs} aria-label={t('Chi tiết khách hàng','고객 상세')}>
      {tabs.map(([id,label])=><button type="button" key={id} onClick={()=>setTab(id)} aria-pressed={tab===id}>{label}</button>)}
    </nav>
    {tab==='profile' && <dl className={styles.fields}>
      {[[t('Email','이메일'),customer.email],[t('Số điện thoại','전화번호'),customer.phone],
        [t('Phương thức đăng ký','가입 방식'),customer.method==='KAKAO'?'Kakao':customer.method==='EMAIL'?t('Email','이메일'):null],
        [t('Ngày đăng ký','가입일'),date(customer.registeredAt)],[t('Đăng nhập gần nhất','최근 로그인'),date(customer.lastLoginAt)]
      ].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'—'}</dd></div>)}
    </dl>}
    {tab==='trips' && (customer.trips?.length ? <ul className={styles.records}>{customer.trips.map(trip=><li key={trip.id}><strong>{trip.name}</strong><span>{date(trip.updatedAt)}</span></li>)}</ul>:empty)}
    {tab==='requests' && (customer.consultationRequests?.length ? <ul className={styles.records}>{customer.consultationRequests.map(request=><li key={request.id}>{request.leadId ? <Link to={'/leads/'+encodeURIComponent(request.leadId)}>{request.title}</Link> : <strong>{request.title}</strong>}<span>{date(request.createdAt)}</span></li>)}</ul>:empty)}
    {tab==='activity' && (customer.history?.length ? <ul className={styles.records}>{customer.history.map(item=><li key={item.id}><strong>{item.description}</strong><span>{date(item.occurredAt)}</span></li>)}</ul>:empty)}
  </>;
}

function CustomerDrawer({ id, adapter, close, deleted }:{id:string;adapter:CustomerAdapter;close:()=>void;deleted:()=>void}) {
  const {t}=useLocale();
  const cache=useQueryClient();
  const [command,setCommand]=useState<CustomerAction['kind']|null>(null);
  const detail=useQuery({queryKey:['customer-ui',adapter.cacheKey,'detail',id],queryFn:({signal})=>adapter.detail(id,signal),retry:false});
  const change=useMutation({mutationFn:(action:CustomerAction)=>adapter.perform(id,action),onSuccess:(_,action)=>{
    if(action.kind==='delete'){
      cache.removeQueries({queryKey:['customer-ui',adapter.cacheKey,'detail',id]});
      deleted();
      close();
    }
    setCommand(null);
    void cache.invalidateQueries({queryKey:['customer-ui',adapter.cacheKey]});
  }});
  const names={delete:t('Xóa tài khoản','계정 삭제'),lock:t('Khóa tài khoản','계정 잠금'),unlock:t('Mở khóa tài khoản','계정 잠금 해제'),revoke:t('Thu hồi phiên đăng nhập','로그인 세션 해제')};

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!command || !detail.data?.canManage || change.isPending) return;
    const form=event.currentTarget;
    const input=form.elements.namedItem('reason') as HTMLTextAreaElement | null;
    const reason=input?.value.trim() || '';
    if ((command==='lock'||command==='delete') && !reason) {
      input?.setCustomValidity(t('Nhập lý do.','사유를 입력해 주세요.'));
      form.reportValidity();
      return;
    }
    if(command==='delete'){
      const confirmation=String(new FormData(form).get('confirmation')||'');
      change.mutate({kind:command,confirmation,reason});
      return;
    }
    change.mutate(command==='lock'?{kind:command,reason}:{kind:command});
  }
  return <>
    <Modal title={t('Hồ sơ khách hàng','고객 프로필')} description={detail.data?.name || t('Thông tin tài khoản khách hàng','고객 계정 정보')} close={close} closeLabel={t("Đóng","닫기")} drawer>
      {detail.isPending && <StateView kind="loading" message={t('Đang tải…','불러오는 중…')}/>}
      {detail.isError && <StateView kind="error" message={t('Không thể tải hồ sơ.','고객 정보를 불러올 수 없습니다.')} retry={()=>void detail.refetch()} retryLabel={t("Thử lại","다시 시도")}/>}
      {detail.data && <DetailBody key={id} customer={detail.data} onAction={kind=>{change.reset();setCommand(kind);}}/>}
      {change.isSuccess && <p role="status">{t('Đã cập nhật tài khoản.','계정이 업데이트되었습니다.')}</p>}
    </Modal>
    {command && <Modal closeLabel={t("Đóng","닫기")} title={names[command]} description={t('Xác nhận thao tác với tài khoản này.','이 계정에 대한 작업을 확인해 주세요.')} close={()=>{if(!change.isPending)setCommand(null);}}>
      <form className={styles.form} onSubmit={submit}>
        {command==='delete'&&<>
          <strong>{detail.data?.name} · {detail.data?.email||id}</strong>
          <p>{t('Tài khoản, phiên đăng nhập và My Trip sẽ bị xóa vĩnh viễn. Lịch sử tư vấn và Booking được giữ lại.','계정, 로그인 세션 및 내 여행이 영구 삭제됩니다. 상담 및 예약 기록은 유지됩니다.')}</p>
          <label>{t('Nhập 6 ký tự cuối của mã khách hàng','고객 ID 마지막 6자리 입력')} · {id.slice(-6)}
            <input name="confirmation" autoComplete="off" required pattern={id.slice(-6)} maxLength={6}/>
          </label>
        </>}
        {(command==='lock'||command==='delete') && <label>{t('Lý do','사유')}<textarea name="reason" rows={3} required maxLength={500} onChange={event=>event.target.setCustomValidity('')}/></label>}
        {change.isError && <p role="alert">{t('Không thể hoàn tất thao tác.','요청을 완료할 수 없습니다.')}</p>}
        <div className={styles.actions}><button type="button" disabled={change.isPending} onClick={()=>setCommand(null)}>{t('Hủy','취소')}</button>
          <button className={command==='delete'?styles.danger:undefined} type="submit" disabled={change.isPending}>{change.isPending?t('Đang xử lý…','처리 중…'):names[command]}</button></div>
      </form>
    </Modal>}
  </>;
}

export default function Customers({adapter=customerAdapter}:{adapter?:CustomerAdapter}) {
  const {t,date}=useCustomerCopy();
  const navigate=useNavigate();
  const {customerId}=useParams();
  const [removed,setRemoved]=useState(false);
  const region=useRef<HTMLDivElement>(null);
  const columns=[t('Khách hàng','고객'),t('Liên hệ','연락처'),t('Trạng thái','상태'),t('Tư vấn','상담'),t('Chuyến đi','여행'),t('Ngôn ngữ','언어'),t('Đăng ký qua','가입 방식'),t('Ngày đăng ký','가입일'),t('Đăng nhập gần nhất','최근 로그인'),t('Mã khách hàng','고객 ID'),t('Thao tác','작업')];
  const [filters,setFilters]=useState(initialFilters);
  const data=useQuery({queryKey:['customer-ui',adapter.cacheKey,'list',filters],queryFn:({signal})=>adapter.list(filters,signal),retry:false});
  function updateFilter(key:keyof Omit<CustomerFilters,'search'|'page'>, value:string) {
    setFilters(current=>({...current,[key]:value,page:1}));
  }
  return <div className={styles.workspace}>
    <Heading title={t('Khách hàng','고객')} subtitle={t('Danh sách và trạng thái tài khoản khách hàng','고객 계정 목록 및 상태')}/>
    <form className={styles.filters} onSubmit={event=>{
      event.preventDefault();
      const search=String(new FormData(event.currentTarget).get('search')||'').trim();
      setRemoved(false);
      setFilters(current=>({...current,search,page:1}));
    }}>
      <label>{t('Tìm khách hàng','고객 검색')}<input name="search" type="search" maxLength={120} placeholder={t('Tên, email, điện thoại hoặc mã khách hàng','이름, 이메일, 전화번호 또는 고객 ID')} /></label>
      <button type="submit"><Search size={16} aria-hidden="true"/>{t('Tìm kiếm','검색')}</button>
      <label>{t('Phương thức','가입 방식')}<select value={filters.method} onChange={event=>updateFilter('method',event.target.value)}>
        <option value="">{t('Tất cả','전체')}</option><option value="EMAIL">Email</option><option value="KAKAO">Kakao</option>
      </select></label>
      <label>{t('Trạng thái','계정 상태')}<select value={filters.status} onChange={event=>updateFilter('status',event.target.value)}>
        <option value="">{t('Tất cả','전체')}</option><option value="active">{t('Hoạt động','활성')}</option><option value="locked">{t('Đã khóa','잠김')}</option>
      </select></label>
      <label>{t('Xác minh email','이메일 인증')}<select value={filters.verification} onChange={event=>updateFilter('verification',event.target.value)}>
        <option value="">{t('Tất cả','전체')}</option><option value="verified">{t('Đã xác minh','인증됨')}</option><option value="unverified">{t('Chưa xác minh','미인증')}</option>
      </select></label>
      <button type="reset" aria-label={t('Đặt lại bộ lọc','필터 초기화')} onClick={()=>setFilters(initialFilters)}><RotateCcw size={16}/></button>
    </form>
    {removed&&!customerId&&<p role="status">{t('Đã xóa tài khoản và thu hồi các phiên đăng nhập.','계정 삭제 및 로그인 세션 해제가 완료되었습니다.')}</p>}
    {data.isPending && <StateView kind="loading" message={t('Đang tải danh sách…','고객 목록을 불러오는 중…')}/>}
    {data.isError && <StateView kind="error" message={t('Không thể tải danh sách khách hàng.','고객 목록을 불러올 수 없습니다.')} retry={()=>void data.refetch()} retryLabel={t("Thử lại","다시 시도")}/>}
    {data.data && (data.data.items.length ? <>
    <div className={styles.toolbar}>
      <strong>{t('Danh sách khách hàng','고객 목록')}</strong>
      <span>{t('Trang','페이지')} {filters.page} · {data.data.items.length} {t('tài khoản','계정')}</span>
      <button aria-label={t('Cuộn trái','왼쪽으로 이동')} onClick={()=>region.current?.scrollBy({left:-380})}><ChevronLeft size={17}/></button>
      <button aria-label={t('Cuộn phải','오른쪽으로 이동')} onClick={()=>region.current?.scrollBy({left:380})}><ChevronRight size={17}/></button>
    </div>
    <div ref={region} className={styles.tableRegion} tabIndex={0} role="region" aria-label={t('Danh sách khách hàng','고객 목록')}><table className={styles.table} role="table">
      <thead role="rowgroup"><tr role="row">{columns.map(label=><th key={label} scope="col" role="columnheader">{label}</th>)}</tr></thead>
      <tbody role="rowgroup">{data.data.items.map(customer=><tr key={customer.id} role="row"><td role="cell" data-label={columns[0]}><Identity key={customer.avatarUrl} customer={customer}/><small className={styles.mobileContact}>{customer.phone||customer.email}</small></td>
        <td role="cell" data-label={columns[1]}><div>{customer.email||'—'}</div><small>{customer.phone||'—'}</small></td>
        <td><Flags customer={customer}/></td>
        <td>{customer.inquiries??'—'}</td><td>{customer.tripCount??'—'}</td><td>{customer.locale?.toUpperCase()||'—'}</td>
        <td>{customer.method==='KAKAO'?'Kakao':customer.method==='EMAIL'?'Email':'—'}</td>
        <td>{date(customer.registeredAt)}</td><td>{date(customer.lastLoginAt)}</td>
        <td><code>{customer.id}</code></td>
        <td><Link onClick={()=>setRemoved(false)} to={'/customers/'+encodeURIComponent(customer.id)}>{t('Chi tiết','상세')}</Link></td></tr>)}</tbody>
    </table></div></> : <StateView kind="empty" message={t('Không tìm thấy khách hàng.','고객을 찾을 수 없습니다.')}/>)}
    {data.data && (filters.page>1 || data.data.hasNext) && <Pager labels={{pagination:t("Phân trang","페이지 이동"),previous:t("Trang trước","이전"),next:t("Trang sau","다음")}} previous={filters.page>1?()=>setFilters(current=>({...current,page:current.page-1})):undefined}
      next={data.data.hasNext?()=>setFilters(current=>({...current,page:current.page+1})):undefined}/>}
    {customerId && <CustomerDrawer key={customerId} id={customerId} adapter={adapter} deleted={()=>{setRemoved(true);if(filters.page>1&&data.data?.items.length===1)setFilters(f=>({...f,page:f.page-1}))}} close={()=>navigate('/customers',{replace:true})}/>}
  </div>;
}


export function ConnectedCustomers() {
  const {api,state}=useSession();
  const identity=state.kind==='ready'?state.identity.id:null;
  const adapter=useMemo<CustomerAdapter>(()=>({
    cacheKey:'customer:'+identity,
    list:(filters,signal)=>api.get('/customers?'+new URLSearchParams({...filters,page:String(filters.page)}),'customer_list',signal),
    detail:(id,signal)=>api.get('/customers/'+encodeURIComponent(id),'customer_detail',signal),
    perform:async(id,action)=>{await api.write('/customers/'+encodeURIComponent(id)+'/action','customer_action',action);},
  }),[api,identity]);
  return <Customers adapter={adapter}/>;
}
