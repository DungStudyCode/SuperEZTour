import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Users, X } from 'lucide-react';
import { useCustomerAccount } from '../../../features/customer-account/CustomerAccount';
import { draftKey } from '../../../services/consultationResume';
import { getVerifiedCustomerContact } from '../../../features/customer-account/customerApi';
import { marketCategories } from '@superez/contracts/marketplace';
import { useConsultation } from '../../../context/ConsultationContext';
import { useLanguage } from '../../../context/LanguageContext';
import { VIETNAM_DESTINATIONS as places } from '../../../data/vietnamDestinations';
import { seoulToday, validateConsultation } from './consultationModel';
import { locksDraft, retryable } from '../../../services/consultationAttempts';
import { useNavigate } from 'react-router-dom';
import { useChatWindow } from '../../../features/customer-account/ChatPage';
import { submissionCopy } from './quickSubmissionCopy';
import island from './P3.jpg';
import coast from './D1.jpg';
import hue from './D6.jpg';
import './QuickConsultationForm.css';
import './ConsultationV2.css';

const photos = { 'phu-quoc': island, 'da-nang': coast, hue };
const interests = {
  rest: ['휴양', 'Nghỉ dưỡng'],
  discover: ['관광', 'Khám phá'],
  family: ['가족 여행', 'Gia đình'],
  honeymoon: ['허니문', 'Trăng mật'],
  food: ['미식', 'Ẩm thực'],
  photo: ['사진 촬영', 'Chụp ảnh'],
};
const methods = { kakao: 'KakaoTalk', email: 'Email', phone: '☎ +82 / +84', whatsapp: 'WhatsApp' };
const cacheKey = () => draftKey(location.pathname, getVerifiedCustomerContact()?.id);

export default function QuickConsultationForm({ onClose, page = false }) {
  const { quickDraft: d, submission, quickPolicy: policy, discardQuick } = useConsultation();
  const { language } = useLanguage();
  const overlay = useRef(null);
  const navigate = useNavigate();
  const { open } = useChatWindow();
  const opened = useRef(null);
  const reference = submission?.state === 'success' && submission.receipt.reference;
  useEffect(() => {
    if (reference && opened.current !== reference) {
      opened.current = reference;
      try {
        sessionStorage.removeItem(cacheKey());
      } catch {
        /* storage disabled */
      }
      discardQuick();
      if (page) navigate('/consultation/chat#' + reference, { replace: true });
      else open(reference);
    }
  }, [reference, discardQuick, navigate, open, page]);
  if (reference) return null;
  return (
    <div
      className={page ? 'sez-consult sez-consult-page' : 'sez-consult'}
      ref={overlay}
      {...(!page && { 'data-lenis-prevent': true, role: 'dialog', 'aria-modal': true })}
      aria-label={language === 'ko' ? '여행 상담' : 'Tư vấn du lịch'}
      lang={language}
    >
      {!page && (
        <button type="button" className="quote-modal-close" data-initial-focus
          onClick={onClose} aria-label={language === 'ko' ? '닫기' : 'Đóng'}>
          <X size={20} />
        </button>
      )}
      {d && <Editor key={d.requestId} {...{ d, policy, submission, overlay, onClose, page }} />}
    </div>
  );
}

function Editor({ d, policy, submission, overlay, onClose, page }) {
  const { language: lang, currency } = useLanguage();
  const profile = useCustomerAccount()?.profile;
  const tr = (ko, vi) => (lang === 'ko' ? ko : vi);
  const { editQuick: set, submitQuick, retryQuick, resolveQuickConflict, discardQuick } = useConsultation();
  const [gallery, showGallery] = useState(false);
  const [query, search] = useState('');
  const [warning, warn] = useState('');

  const [selected, select] = useState(() => d.tripRequest?.items.map((x) => x.itemId) || []);
  const base = useRef(d.fullTrip || d.tripRequest);
  const snapshot =
    d.tripRequest || d.catalogSnapshot || d.honeymoonSnapshot || d.dailyTourSnapshot || d.golfSnapshot;
  const product = !!(snapshot || d.privateTour),
    trip = !!base.current;
  const stay =
    d.catalogSnapshot?.items[0]?.categoryId === 'accommodation' ? d.catalogSnapshot.items[0] : null;
  const current = places.find((p) => p.id === d.destinationId);
  const name = (p) => (lang === 'ko' ? p?.nameKr : p?.nameVi);
  const prefs = d.preferences;
  // A currency switch must not reinterpret an amount the customer already entered.
  const budgetCurrency = prefs.budget?.currency || currency;
  const changePref = (k, v) => set('preferences', { ...prefs, [k]: v });
  const day = d.departure.date,
    days = d.duration.days;
  const dayLabel = day || tr('날짜 미정', 'Chưa chốt ngày');
  const setDays = days => set('duration', { days: days || null, status: days ? 'fixed' : 'undecided' });
  const end = day && days && days <= 999 && Number.isFinite(Date.parse(day)) ? new Date(Date.parse(day)+(days-1)*86400000).toISOString().slice(0,10) : '';
  const fold = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
  const options = gallery ? places.filter(p=>fold([p.nameVi,p.nameKr,p.id].join(' ')).includes(fold(query.trim()))) : [...new Set([current,...places.filter(p=>photos[p.id])])].filter(Boolean).slice(0,3);
  const state = submission?.state,
    locked = locksDraft(state);
  const stale = submission?.fields?.some((f) =>
    ['ESTIMATE_CHANGED', 'PRODUCT_CHANGED', 'TOUR_UNAVAILABLE'].includes(f.code),
  );
  const errors = validateConsultation(d, policy || { verified: { kakao: true, whatsapp: true } });
  const money = (amount, unit) =>
    new Intl.NumberFormat(lang === 'ko' ? 'ko-KR' : 'vi-VN', { style: 'currency', currency: unit }).format(
      amount,
    );
  const items = snapshot?.items || [],
    totals = {},
    quotes = items.filter((x) => !x.estimate).length;
  for (const { estimate: e } of items) if (e) totals[e.currency] = (totals[e.currency] || 0) + e.amount;
  if (d.privateTour?.observedTotal != null) totals[d.privateTour.currency] = d.privateTour.observedTotal;
  const panel = useRef(null);
  const owner = useRef(null);
  useEffect(() => {
    const account = getVerifiedCustomerContact();
    if (account && d.accountId && account.id !== d.accountId) {
      onClose();
      return;
    }
    if (!profile?.id || account?.id !== profile.id || owner.current) return;
    owner.current = account.id;
    if (!d.edited.name && account.name) set('name', account.name);
    if (!d.edited.email && account.email) set('email', account.email);
    if (!d.edited.kakao && account.kakao) set('kakao', account.kakao);
    if (!d.edited.phone && account.phone) set('phone', account.phone);
    if (
      !d.edited.method &&
      !d.edited.kakao &&
      !d.edited.whatsapp &&
      !d.edited.phone &&
      !d.edited.email &&
      account.email &&
      policy?.verified.email
    )
      set('method', 'email');
  }, [profile, d.accountId, d.edited, onClose, policy, set]);
  useEffect(() => {
    if (page) window.scrollTo(0, 0);
    else overlay.current.scrollTop = 0;
    panel.current?.focus({ preventScroll: true });
  }, [overlay, page]);
  useEffect(() => {
    if (product || !d.entry) return;
    const { destinationId, guests, departure, duration } = d;
    const { budget, interests, services } = d.preferences;
    const preferences = { budget, interests, services };
    try {
      sessionStorage.setItem(
        cacheKey(),
        JSON.stringify({ destinationId, guests, departure, duration, preferences }),
      );
    } catch {
      /* storage disabled */
    }
  }, [d, product]);
  function toggle(item) {
    const ids = selected.includes(item.itemId)
      ? selected.filter((x) => x !== item.itemId)
      : [...selected, item.itemId];
    select(ids);
    try {
      sessionStorage.setItem(
        'sez.consult.items:' + base.current.tripId,
        JSON.stringify({
          excluded: base.current.items.map((x) => x.itemId).filter((id) => !ids.includes(id)),
        }),
      );
    } catch {
      /* optional storage */
    }
    const chosen = base.current.items.filter((x) => ids.includes(x.itemId));
    const destinations = [...new Set(chosen.map((x) => x.destinationId))];
    if (destinations.length) set('destinationId', destinations[0]);
    set('tripRequest', { ...base.current, items: chosen, destinationIds: destinations });
  }
  function next(e) {
    e.preventDefault();
    if (locked || stale) return;
    if (
      stay &&
      (Boolean(day) !== Boolean(stay.configuration.checkOut) || (day && day >= stay.configuration.checkOut))
    ) {
      warn(tr('체크인과 체크아웃 날짜를 확인하세요', 'Kiểm tra ngày nhận và trả phòng'));

      return;
    }
    if (errors.date || errors.duration || errors.guests) {
      warn(tr('여행 정보를 확인해 주세요', 'Kiểm tra ngày và số khách'));

      return;
    }
    if (trip && base.current.items.length && !selected.length) {
      warn(tr('서비스를 선택하세요', 'Chọn dịch vụ'));
      return;
    }
    if (errors.name || errors.contact || errors.notes) {
      warn(tr('이름과 연락처를 확인하세요', 'Kiểm tra tên và liên hệ'));
      return;
    }
    warn('');

    if (submitQuick(lang).status !== 'pending') warn(tr('신청 내용을 확인하세요', 'Kiểm tra lại yêu cầu'));
  }
  function chips(k, choices) {
    const values = prefs[k] || [];
    return (
      <div className="group">
        {choices.map(([id, label]) => {
          const on = values.includes(id);
          return (
            <button
              key={id}
              type="button"
              className={on ? 'on' : ''}
              aria-pressed={on}
              onClick={() => changePref(k, on ? values.filter((x) => x !== id) : [...values, id])}
            >
              {on && <Check size={14} />}
              {label}
            </button>
          );
        })}
      </div>
    );
  }
  const summary = (
    <div className="ticket">
      <small>{tr('나의 여행 요약', 'Tóm tắt chuyến đi')}</small>
      <h3>{name(current)}</h3>
      <div className="line">
        <CalendarDays size={17} />
        {dayLabel} {days && ' · ' + days + tr('일', ' ngày')}
      </div>
      <div className="line">
        <Users size={17} />
        {tr('성인', 'Người lớn')} {d.guests.adults} · {tr('아동', 'Trẻ em')} {d.guests.children}
      </div>
      {Object.entries(totals).map(([unit, n]) => (
        <div className="dash" key={unit}>
          {tr('예상 금액', 'Tạm tính')} <strong>{money(n, unit)}</strong>
        </div>
      ))}
      {quotes > 0 && (
        <small>
          {quotes} · {tr('별도 견적', 'Cần báo giá riêng')}
        </small>
      )}
      {prefs.budget && (
        <p className="dash">
          <small>
            {tr('예산', 'Ngân sách')} ≤ {money(prefs.budget.maximum, prefs.budget.currency)}
          </small>
        </p>
      )}
    </div>
  );
  return (
    <main className="consultV2">
      <aside>
        <img
          src={photos[current?.id] || current?.image || island}
          alt=""
          onError={(e) => {
            e.currentTarget.src = island;
          }}
        />
        <div>
          <div className="tag">SUPER EZ · VIETNAM</div>
          <h1>{tr('여행지 · ', 'Hẹn bạn ở ')}{name(current)}</h1>
          <p>
            {tr(
              '원하는 여행을 알려 주시면 맞춤 일정을 제안해 드립니다.',
              'Chia sẻ vài điều bạn thích, chúng tôi sẽ gợi ý hành trình phù hợp.',
            )}
          </p>
        </div>
        {summary}
      </aside>
      <article>

        <h2 ref={panel} tabIndex={-1} data-initial-focus>
          {tr('나의 여행', 'Chuyến đi của bạn')}
        </h2>
        {!policy && (
          <div className="sub" role="status">
            {tr('현재 온라인 신청을 받지 않습니다.', 'Hiện chưa tiếp nhận yêu cầu trực tuyến.')}
          </div>
        )}
        <form onSubmit={next} onChange={() => warn('')}>
          <fieldset disabled={locked}>
            {!product && <>
              <button type="button" aria-expanded={gallery} onClick={()=>showGallery(!gallery)}>{gallery?tr('추천 여행지','Điểm đến nổi bật'):tr('모든 여행지','Tất cả điểm đến')}</button>
              {gallery && <input type="search" aria-label={tr('여행지 검색','Tìm điểm đến')} placeholder={tr('여행지 검색','Tìm điểm đến')} value={query} onChange={e=>search(e.target.value)}/>}
              <div className="places">
                {options.map(p=><button type="button" key={p.id} aria-pressed={p===current} className={'place '+(p===current?'on':'')} onClick={()=>{set('destinationId',p.id);showGallery(false);search('')}}>
                  <img src={photos[p.id]||p.image} alt=""/><span>{name(p)}</span>{p===current&&<Check size={16}/>}
                </button>)}
              </div>
              {!options.length&&<p>{tr('검색 결과 없음','Không tìm thấy điểm đến')}</p>}
            </>}
            {product && (
              <>
                <p>
                  {d.catalogSummary || d.tourDisplay?.name?.[lang]} {d.tourDisplay?.options?.[lang]}
                </p>
                {d.honeymoonDisplay?.join(' · ')}
                {(trip ? base.current.items : items).map((x) => (
                  <div className="item line" key={x.itemId}>
                    {trip && (
                      <input
                        type="checkbox"
                        aria-label={d.tripNames?.[x.itemId]}
                        checked={selected.includes(x.itemId)}
                        onChange={() => toggle(x)}
                      />
                    )}
                    <div className="grow">
                      <b>
                        {d.tripNames?.[x.itemId] ||
                          d.productName?.[lang] ||
                          marketCategories.find((c) => c.id === x.categoryId)?.name[lang] ||
                          name(current)}
                      </b>
                      <div>
                        {x.configuration.serviceDate ||
                          x.configuration.departureDate ||
                          [x.configuration.checkIn, x.configuration.checkOut]
                            .filter(Boolean)
                            .join(' – ')}{' '}
                        · {tr('수량', 'SL')} {x.quantity}
                        {x.configuration.cabinCount && (
                          <>
                            {' '}
                            · {x.configuration.cabinCount} {tr('객실', 'cabin')}
                          </>
                        )}
                        {x.configuration.players && <> · {x.configuration.players} golfer</>}
                        {x.configuration.preferredTimeWindow && <> · {x.configuration.preferredTimeWindow}</>}
                        {x.configuration.time && <> · {x.configuration.time}</>}
                      </div>
                    </div>
                    {trip && d.editService && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          d.editService(x.itemId);
                        }}
                      >
                        {tr('수정', 'Sửa')}
                      </button>
                    )}
                    <strong>
                      {x.estimate
                        ? money(x.estimate.amount, x.estimate.currency)
                        : tr('별도 견적', 'Cần báo giá')}
                    </strong>
                  </div>
                ))}
                {product && (
                  <button type="button" onClick={onClose}>
                    {tr('선택 수정', 'Sửa lựa chọn')}
                  </button>
                )}
              </>
            )}
            {(!product || trip || stay) && (
              <div className="grid">
                <div>
                  <label htmlFor="depart">
                    {stay ? tr('체크인', 'Nhận phòng') : tr('출발일 · 선택', 'Ngày đi · tùy chọn')}
                  </label>
                  <input
                    id="depart"
                    type="date"
                    min={seoulToday()}
                    value={day || ''}
                    onChange={(e) => {
                      const date = e.target.value || null;
                      set('departure', { date, status: date ? 'exact' : 'undecided' });
                      if (stay)
                        set('catalogSnapshot', {
                          ...snapshot,
                          items: [{ ...stay, configuration: { ...stay.configuration, checkIn: date } }],
                        });
                    }}
                  />
                </div>
                {stay ? (
                  <div>
                    <label htmlFor="checkout">{tr('체크아웃', 'Trả phòng')}</label>
                    <input
                      id="checkout"
                      type="date"
                      min={day || seoulToday()}
                      value={stay.configuration.checkOut || ''}
                      onChange={(e) =>
                        set('catalogSnapshot', {
                          ...snapshot,
                          items: [
                            {
                              ...stay,
                              configuration: { ...stay.configuration, checkOut: e.target.value || null },
                            },
                          ],
                        })
                      }
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="end-date">{tr('귀국일','Ngày về')}</label>
                    <input type="date" id="end-date" disabled={!day} min={day||undefined} value={end}
                      onChange={e=>setDays(e.target.value ? 1+(Date.parse(e.target.value)-Date.parse(day))/86400000 : null)}/>
                  </div>
                )}
                {!stay && <div className="group lengths">
                  {[2,3,4,5].map(n=><button type="button" key={n} aria-pressed={days===n} className={n===days?'on':''} onClick={()=>setDays(n)}>{tr((n-1)+'박 '+n+'일',n+'N'+(n-1)+'Đ')}</button>)}
                  <label>{tr('여행 일수','Tùy chỉnh (ngày)')}<input type="number" min={1} max={999} value={days??''} onChange={e=>setDays(Number(e.target.value))}/></label>
                  {days>0&&<output>{tr((days-1)+'박 '+days+'일',days+' ngày '+(days-1)+' đêm')}</output>}
                </div>}
                {['adults', 'children'].map((k, i) => (
                  <div key={k}>
                    <div className="label">{i ? tr('아동', 'Trẻ em') : tr('성인', 'Người lớn')}</div>
                    <div className="row counter">
                      {[-1, 1].map((n) => (
                        <Fragment key={n}>
                          {n === 1 && <b>{d.guests[k]}</b>}
                          <button
                            type="button"
                            disabled={d.guests[k] + n < 1 - i || d.guests[k] + n > 999}
                            onClick={() => {
                              if (k === 'children' && n < 0) set('ages', (d.ages || []).slice(0,d.guests.children-1));
                              set('guests', { ...d.guests, [k]: d.guests[k] + n });
                            }}
                          >
                            {n < 0 ? '−' : '+'}
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {(!product || trip || stay) && <div className="grid">{Array.from({length:d.guests.children},(_,i)=><label key={i}>{tr('아동 나이','Tuổi bé')} {i+1}
              <input type="number" min="0" max="17" required value={d.ages?.[i]??''} onChange={e=>{const ages=[...(d.ages||[])];ages[i]=e.target.value;set('ages',ages)}}/></label>)}</div>}
            {!product && (<>
                <details><summary>{tr('여행 스타일 및 서비스','Sở thích và dịch vụ')}</summary>
                <div className="label">{tr('여행 스타일', 'Sở thích')}</div>
                {chips(
                  'interests',
                  Object.entries(interests).map(([k, v]) => [k, tr(...v)]),
                )}
                <div className="label">{tr('필요한 서비스', 'Dịch vụ cần tư vấn')}</div>
                {chips(
                  'services',
                  marketCategories.map((c) => [c.id, c.name[lang]]),
                )}
</details>                <label htmlFor="budget">
                  {tr('최대 예산', 'Ngân sách tối đa')} · {budgetCurrency}
                </label>
                {budgetCurrency !== currency && (
                  <p>{tr('입력한 예산의 통화를 유지합니다. 새 통화로 입력하려면 금액을 지워 주세요.', 'Ngân sách giữ nguyên đơn vị đã nhập. Xóa số tiền để nhập theo đơn vị mới.')}</p>
                )}
                <input
                  id="budget"
                  type="number"
                  min="1"
                  max="1000000000"
                  placeholder={tr('미정', 'Chưa xác định')}
                  value={prefs.budget?.currency === budgetCurrency ? prefs.budget.maximum : ''}
                  onChange={(e) =>
                    changePref(
                      'budget',
                      e.target.value ? { currency: budgetCurrency, maximum: Number(e.target.value) } : undefined,
                    )
                  }
                />
              </>
            )}

              <fieldset>
                <label htmlFor="hqc-name">{tr('이름', 'Họ tên')} *</label>
                <input
                  id="hqc-name"
                  required
                  autoComplete="name"
                  maxLength={100}
                  value={d.name}
                  onChange={(e) => set('name', e.target.value)}
                />
                <div className="label">{tr('연락 방법', 'Kênh liên hệ')}</div>
                <div className="group">
                  {Object.entries(methods).map(([k, label]) => (
                    <button
                      type="button"
                      key={k}
                      disabled={policy && !policy.verified[k]}
                      className={d.method === k ? 'on' : ''}
                      onClick={() => set('method', k)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <label htmlFor="hqc-contact">{methods[d.method]} *</label>
                <input
                  id="hqc-contact"
                  required
                  type={d.method === 'email' ? 'email' : 'text'}
                  value={d[d.method] || ''}
                  placeholder={{ kakao: 'KakaoTalk ID', whatsapp: '+84…', phone: lang==='ko'?'010…':'+84…' }[d.method]}
                  onChange={(e) => set(d.method, e.target.value)}
                />
                {d[d.method] && errors.contact && (
                  <small role="alert">{tr('연락처를 확인하세요', 'Kiểm tra liên hệ')}</small>
                )}
                {(!d.quoteChannel || stay) && (
                  <>
                    <label htmlFor="notes">{tr('추가 요청사항', 'Yêu cầu thêm')}</label>
                    <textarea
                      id="notes"
                      rows={3}
                      maxLength={stay ? 500 : 1000}
                      value={d.notes}
                      onChange={(e) => set('notes', e.target.value)}
                    />
                  </>
                )}
              </fieldset>

                <small>
                  {tr(
                    '예상 금액은 확정 견적이 아닙니다.',
                    'Giá tạm tính có thể thay đổi khi xác nhận báo giá.',
                  )}
                </small>
                <label className="line">
                  <input
                    required
                    type="checkbox"
                    checked={policy ? !!policy.policyVersion && d.acceptedPolicy === policy.policyVersion : !!d.draftConsent}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      set('draftConsent', !policy && checked);
                      set('acceptedPolicy', checked && policy ? policy.policyVersion : null);
                    }}
                  />
                  {tr(
                    '상담을 위한 개인정보 수집 및 이용에 동의합니다.',
                    'Tôi đồng ý cho sử dụng thông tin cá nhân để tư vấn.',
                  )}
                </label>
            {d.pending && (
              <div className="group">
                {[true, false].map((x) => (
                  <button key={String(x)} type="button" onClick={() => resolveQuickConflict(x)}>
                    {x ? tr('변경 적용', 'Áp dụng thay đổi') : tr('기존 선택 유지', 'Giữ lựa chọn')}
                  </button>
                ))}
              </div>
            )}
            {d.quoteChannel && (
              <a href="/privacy" target="_blank" rel="noreferrer">
                {tr('개인정보 처리방침', 'Chính sách bảo mật')}
              </a>
            )}
            {warning && <p role="alert">{warning}</p>}
            <div className="foot">

              <button className="cta" disabled={stale || !!d.pending || !policy}>
                {tr('상담 신청 및 채팅 시작','Gửi yêu cầu & mở Chat')}
                <ArrowRight size={16} />
              </button>
            </div>
          </fieldset>
        </form>
        {stale ? (
          <p role="alert">
            {tr(
              '가격 또는 상품이 변경되었습니다. 상품에서 다시 확인해 주세요.',
              'Giá hoặc dịch vụ đã thay đổi. Hãy quay lại sản phẩm và xác nhận lựa chọn mới.',
            )}
          </p>
        ) : (
          state && (
            <p role="status">
              {submissionCopy[lang][submission.issue || state] ||
                tr('선택과 가격을 다시 확인하세요', 'Vui lòng kiểm tra lại lựa chọn và giá')}
            </p>
          )
        )}
        {retryable.has(state) && <button onClick={retryQuick}>{tr('재시도', 'Thử lại')}</button>}
        {state !== 'submitting' && (
          <button
            className="plain"
            onClick={() => {
              if (confirm(tr('작성 내용을 삭제할까요?', 'Bỏ bản nháp?'))) {
                try {
                  sessionStorage.removeItem(cacheKey());
                } catch {
                  /* storage disabled */
                }
                discardQuick();
              }
            }}
          >
            {tr('초기화', 'Bỏ bản nháp')}
          </button>
        )}
      </article>
    </main>
  );
}
