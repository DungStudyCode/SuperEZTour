import { tripUrl } from '../trip-center/tripCenterModel';
﻿import { bookingAvailable } from '../../../../../packages/ui/bookingAvailability';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { BookingList } from '../../../../../packages/ui/Booking';
import { customerChat } from '../../../../../packages/ui/Chat';
import { CalendarCheck } from 'lucide-react';
import { ChatHistory } from './ChatPage';
import { MessageCircle, ArrowUpRight, CircleUserRound, ClipboardList, Shield, Smartphone, BriefcaseBusiness } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useConsultation } from '../../context/ConsultationContext';
import { useCustomerAccount } from './CustomerAccount';
import { readLocalTripCandidates, useAccountData, validateAccountForm } from './accountWorkspaceModel';
import './accountWorkspace.css';

const tabs = [
  ['profile', CircleUserRound, '개인 정보', 'Thông tin cá nhân'],
  ['requests', ClipboardList, '상담 요청', 'Yêu cầu tư vấn'],
  ...(bookingAvailable?[['bookings',CalendarCheck,'예약 내역','Đặt dịch vụ']]:[]),
  ['messages', MessageCircle, '상담 메시지', 'Tin nhắn tư vấn'],
  ['security', Shield, '계정 보안', 'Bảo mật tài khoản'],
];
const actions = {
  password: ['비밀번호 변경', 'Đổi mật khẩu'],
  revoke: ['이 기기에서 로그아웃', 'Đăng xuất thiết bị này'],
  revokeAll: ['모든 기기에서 로그아웃', 'Đăng xuất tất cả thiết bị'],
  remove: ['계정 삭제', 'Xóa tài khoản'],
  merge: ['여행 합치기', 'Hợp nhất chuyến đi'],
};

function Avatar({ url, name }) {
  const [failed, setFailed] = useState(false);
  return <span className="ac-avatar">{url && !failed ? <img src={url} alt="" onError={() => setFailed(true)} /> : name?.trim().slice(0, 1) || <CircleUserRound aria-hidden="true" />}</span>;
}

function Confirmation({ command, close, apply, t }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const title = t(...actions[command.kind]);
  return <dialog ref={ref} className="ac-dialog" aria-labelledby="ac-confirm-title" onCancel={e => { e.preventDefault(); close(); }}>
    <form onSubmit={event=>{event.preventDefault();const password=new FormData(event.currentTarget).get("password");apply(password);}}><h2 id="ac-confirm-title">{title}</h2>
    <p>{command.kind === 'remove'
      ? t('계정을 삭제하면 다시 복구할 수 없습니다.', 'Tài khoản đã xóa sẽ không thể khôi phục.')
      : command.kind === 'merge'
        ? t('선택한 여행을 기존 계정의 여행과 합칩니다.', 'Các chuyến đã chọn sẽ được hợp nhất vào tài khoản.')
        : t('선택한 기기의 로그인 세션을 종료합니다.', 'Phiên đăng nhập trên thiết bị đã chọn sẽ kết thúc.')}</p>
    {command.kind === 'remove' && !command.kakao && <label>{t('현재 비밀번호', 'Mật khẩu hiện tại')}<input name="password" type="password" autoComplete="current-password" required /></label>}
    <div className="ac-actions">
      <button type="button" onClick={close}>{t('취소', 'Hủy')}</button>
      <button type="submit" className="ac-primary">{command.kakao ? t('카카오로 본인 확인', 'Xác thực qua Kakao') : title}</button>
    </div></form>
  </dialog>;
}

function Profile({ profile, emailChangeEnabled, save, busy, t }) {
  const [avatar, setAvatar] = useState(null);
  useEffect(() => {
    if (!avatar) return;
    return () => URL.revokeObjectURL(avatar);
  }, [avatar]);
  return <form className="ac-card ac-form" onSubmit={event => save(event, 'profile')}>
    <h2>{t('개인 정보', 'Thông tin cá nhân')}</h2>
    <fieldset disabled={busy}>
      <input type="hidden" name="revision" value={profile.revision} />
      <Avatar key={avatar || profile.avatarUrl} url={avatar || profile.avatarUrl} name={profile.name} />
      <label>{t('프로필 사진', 'Ảnh đại diện')}
        <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => {
          const file = e.target.files[0];
          setAvatar(file && file.size <= 5 * 1024 * 1024 && /^image\/(jpeg|png|webp)$/.test(file.type) ? URL.createObjectURL(file) : null);
        }} />
      </label>
      <label>{t('이름', 'Họ và tên')}<input name="name" autoComplete="name" defaultValue={profile.name} maxLength={80} required /></label>
      <label>{t('이메일', 'Email')}<input readOnly={emailChangeEnabled === false} name="email" type="email" autoComplete="email" defaultValue={profile.email ?? ''} required={Boolean(profile.email)} /></label>
      <label>{t('전화번호', 'Số điện thoại')}<input name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone} maxLength={30} /></label>
      <button className="ac-primary" type="submit">{t('변경 저장', 'Lưu thay đổi')}</button>
    </fieldset>
  </form>;
}

function Security({ sessions, save, confirm, t, busy, format, settings }) {
  return <>
    {settings.passwordEnabled && <form className="ac-card ac-form" onSubmit={event => save(event, 'password')}>
      <h2>{t('비밀번호 변경', 'Đổi mật khẩu')}</h2>
      <fieldset disabled={busy}>
        <label>{t('현재 비밀번호', 'Mật khẩu hiện tại')}<input name="currentPassword" type="password" autoComplete="current-password" required /></label>
        <label>{t('새 비밀번호', 'Mật khẩu mới')}<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
        <label>{t('새 비밀번호 확인', 'Xác nhận mật khẩu mới')}<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>
        <button className="ac-primary" type="submit">{t(...actions.password)}</button>
      </fieldset>
    </form>}
    {settings.kakaoEnabled && <section className="ac-card">
      <h2>{t('카카오 계정', 'Tài khoản Kakao')}</h2>
      {settings.kakaoLinked ? <p>{t('카카오 계정이 연결되어 있습니다.', 'Đã liên kết tài khoản Kakao.')}</p> :
        settings.passwordEnabled && <form className="ac-form" onSubmit={event => save(event, 'linkKakao')}>
          <label>{t('현재 비밀번호', 'Mật khẩu hiện tại')}<input name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit" disabled={busy}>{t('카카오 계정 연결', 'Liên kết tài khoản Kakao')}</button>
        </form>}
    </section>}
    <section className="ac-card">
      <h2>{t('로그인 기기', 'Thiết bị và phiên đăng nhập')}</h2>
      {sessions.length ? <ul className="ac-list">{sessions.map(session => <li key={session.id}>
        <Smartphone size={20} aria-hidden="true" />
        <div><strong>{session.device || t('알 수 없는 기기', 'Thiết bị chưa xác định')}</strong>
          <p>{format(session.lastActiveAt)}{session.current ? ' · ' + t('현재 기기', 'Thiết bị hiện tại') : ''}</p></div>
        <button disabled={busy || session.current} onClick={() => confirm({kind:'revoke', id:session.id})}>{t('로그아웃', 'Đăng xuất')}</button>
      </li>)}</ul> : <p>{t('로그인 기기가 없습니다.', 'Chưa có phiên đăng nhập.')}</p>}
      <button disabled={busy || !sessions.length} onClick={() => confirm({kind:'revokeAll'})}>{t(...actions.revokeAll)}</button>
    </section>
    <section className="ac-card">
      <h2>{t(...actions.remove)}</h2>
      <button className="ac-danger" disabled={busy || !settings.deletionEnabled || (!settings.passwordEnabled && !settings.kakaoLinked)}
        onClick={() => confirm({kind:'remove',kakao:!settings.passwordEnabled})}>{t(...actions.remove)}</button>
    </section>
  </>;
}

function Requests({ requests, t, format }) {
  const { requestId } = useParams();
  const selected = requests.find(request => request.id === requestId);
  if (requestId) return <section className="ac-card">
    <Link to="/account/requests">{t('상담 목록으로', 'Về danh sách yêu cầu')}</Link>
    {selected ? <>
      <h2>{selected.title}</h2><p>{format(selected.createdAt)} · {selected.statusLabel}</p>
      <p className="ac-note">{selected.summary || '—'}</p>
    </> : <p role="status">{t('상담 요청을 찾을 수 없습니다.', 'Không tìm thấy yêu cầu tư vấn.')}</p>}
  </section>;
  return <section className="ac-card"><h2>{t('상담 요청', 'Yêu cầu tư vấn')}</h2>
    {requests.length ? <ul className="ac-list">{requests.map(request => <li key={request.id}>
      <div><Link to={'/account/requests/' + encodeURIComponent(request.id)}>{request.title}</Link><p>{format(request.createdAt)} · {request.statusLabel}</p></div>
      <ArrowUpRight size={18} aria-hidden="true" />
    </li>)}</ul> : <p>{t('상담 요청이 없습니다.', 'Chưa có yêu cầu tư vấn.')}</p>}
  </section>;
}

function MergeTrips({ trips, confirm, busy, t }) {
  if (!trips.length) return null;
  return <form className="ac-card ac-form ac-merge" onSubmit={event => {
    event.preventDefault();
    const ids = new FormData(event.currentTarget).getAll('trip');
    const choices = [...event.currentTarget.querySelectorAll('input[name=trip]')];
    choices[0].setCustomValidity(ids.length ? '' : t('여행을 선택해 주세요.', 'Chọn chuyến đi để hợp nhất.'));
    if (!ids.length) return event.currentTarget.reportValidity();
    confirm({kind:'merge', ids});
  }}>
    <h2>{t('이 브라우저에 저장된 여행', 'Chuyến đi lưu trong trình duyệt')}</h2>
    <p>{t('계정에 추가할 여행을 선택해 주세요.', 'Chọn các chuyến bạn muốn thêm vào tài khoản.')}</p>
    <fieldset disabled={busy} onChange={event => event.currentTarget.querySelector('input[name=trip]')?.setCustomValidity('')}>
      {trips.map(trip => <label className="ac-choice" key={trip.id}><input type="checkbox" name="trip" value={trip.id} />{trip.name}</label>)}
      <button className="ac-primary" type="submit">{t(...actions.merge)}</button>
      <Link to="/my-trip">{t('내 여행 열기', 'Mở My Trip')}</Link>
    </fieldset>
  </form>;
}

export default function AccountWorkspace({ adapter }) {
  const { isKorean } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const account = useCustomerAccount();
  const { section } = useParams();
  const t = (ko, vi) => isKorean ? ko : vi;
  adapter = adapter ?? account?.adapter;
  const { state, reload } = useAccountData(adapter);
  const mergeIds = state.kind === 'ready' ? state.data.mergeEligibleIds : null;
  const localTrips = useMemo(() => readLocalTripCandidates(mergeIds), [mergeIds]);
  const [command, setCommand] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const format = iso => Number.isFinite(Date.parse(iso)) ? new Intl.DateTimeFormat(isKorean ? 'ko-KR' : 'vi-VN', {dateStyle:'medium',timeZone:'Asia/Seoul'}).format(new Date(iso)) : '—';
  const tab = tabs.some(([id]) => id === section) ? section : 'profile';

  async function perform(kind, payload, form) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setNotice(null);
    try {
      if (!adapter?.perform) throw Error();
      if (kind === 'merge') {
        const trips = readLocalTripCandidates(mergeIds).filter(trip => payload.ids.includes(trip.id));
        if (trips.length !== payload.ids.length) throw Error();
        await adapter.perform(kind, { trips });
      } else {
        const result = await adapter.perform(kind === 'remove' ? 'delete' : kind, payload);
        if (result?.redirecting) return;
        if (result?.emailChangePending) {
          setNotice({pendingEmail:true});
          reload();
          return;
        }
      }
      if (form?.isConnected && kind === 'password') form.reset();
      setNotice({success:true});
      reload();
    } catch {
      setNotice({error:'request'});
    } finally {
      if (form) for (const input of form.querySelectorAll('input[type=password]')) input.value = '';
      pending.current = false;
      setBusy(false);
    }
  }

  function save(event, kind) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const error = validateAccountForm(kind, data);
    if (error) {
      setNotice({error});
      return;
    }
    if (kind === 'password') data.delete('confirmation');
    void perform(kind, data, form);
  }

  const errors = {
    password: t('새 비밀번호가 일치하지 않습니다.', 'Hai mật khẩu mới chưa khớp.'),
    name: t('이름을 입력해 주세요.', 'Nhập họ và tên.'),
    phone: t('유효한 전화번호를 입력해 주세요.', 'Nhập số điện thoại hợp lệ.'),
    avatar: t('5MB 이하의 JPG, PNG 또는 WebP 파일을 선택해 주세요.', 'Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB.'),
    request: t('요청을 처리할 수 없습니다. 다시 시도해 주세요.', 'Chưa thể xử lý yêu cầu. Vui lòng thử lại.'),
  };
  const status = {
    guest:t('계정을 관리하려면 로그인해 주세요.', 'Đăng nhập để quản lý tài khoản.'),
    locked:t('계정이 잠겼습니다. 도움이 필요하면 문의해 주세요.', 'Tài khoản đã bị khóa. Vui lòng liên hệ để được hỗ trợ.'),
    expired:t('로그인 세션이 만료되었습니다. 다시 로그인해 주세요.', 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'),
    error:t('계정 정보를 불러오지 못했습니다.', 'Không thể tải thông tin tài khoản.'),
    forbidden:t('이 계정 정보를 볼 수 있는 권한이 없습니다.', 'Bạn không có quyền xem thông tin tài khoản này.'),
    loading:t('계정 정보를 불러오는 중…', 'Đang tải thông tin tài khoản…'),
  };

  return <><main className="ac-workspace">
    <header className="ac-heading"><h1>{t('내 계정', 'Tài khoản của tôi')}</h1></header>
    {state.kind === 'ready' ? <div className="ac-frame">
      <nav className="ac-nav" aria-label={t('계정 메뉴', 'Menu tài khoản')}>
        {tabs.map(([id, Icon, ko, vi]) => <NavLink end={id==='profile'} key={id} to={'/account/'+id}><Icon size={18} aria-hidden="true" />{t(ko,vi)}</NavLink>)}
        <Link to="/my-trip"><BriefcaseBusiness size={18} aria-hidden="true" />{t('내 여행', 'Chuyến đi của tôi')}</Link>
      </nav>
      <div className="ac-content">
        <MergeTrips trips={localTrips} busy={busy} confirm={setCommand} t={t} />
        {busy && <p className="ac-status" role="status">{t("처리 중…", "Đang xử lý…")}</p>}
        {notice && <p className="ac-status" role={notice.error ? 'alert' : 'status'}>{notice.error ? errors[notice.error] :
          notice.pendingEmail ? t('새 이메일 주소로 받은 인증 링크를 확인해 주세요.', 'Mở liên kết xác minh tại địa chỉ email mới.') :
          t('변경 사항을 저장했습니다.', 'Đã lưu thay đổi.')}</p>}
        {tab==='profile' && <Profile emailChangeEnabled={state.data.security?.emailChangeEnabled} key={state.data.profile.revision} profile={state.data.profile} save={save} busy={busy} t={t} />}
        {tab==='bookings' && <section className="ac-card"><BookingList call={customerChat} ko={isKorean}
          open={x=>window.location.assign(tripUrl(x.ref,x.version,true))}/></section>}
        {tab==='messages' && <section className="ac-card"><ChatHistory /></section>}
        {tab==='requests' && <Requests requests={state.data.requests || []} t={t} format={format} />}
        {tab==='security' && <Security sessions={state.data.sessions || []} save={save} confirm={setCommand} t={t} busy={busy} format={format}
          settings={state.data.security || {passwordEnabled:true,deletionEnabled:true}} />}
      </div>
    </div> : <section className="ac-card ac-gate" role={state.kind==='error' ? 'alert' : 'status'}>
      <p>{status[state.kind]}</p>
      {account && ['guest','expired'].includes(state.kind) && <button className="ac-primary" onClick={event => account.open(event.currentTarget, "signIn")}>{t('로그인', 'Đăng nhập')}</button>}
      {state.kind==='locked' && <button onClick={() => openNewConsultation({source:'navbar'})}>{t('문의하기', 'Liên hệ hỗ trợ')}</button>}
      {state.kind==='error' && <button onClick={reload}>{t('다시 시도', 'Thử lại')}</button>}
    </section>}
    {command && <Confirmation command={command} t={t} close={() => setCommand(null)} apply={password => {
      setCommand(null);
      void perform(command.kind, {...command,password});
    }} />}
  </main></>;
}

