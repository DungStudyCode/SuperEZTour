import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check, Users, X } from 'lucide-react';
import { useCustomerAccount } from '../../../features/customer-account/CustomerAccount';
import { getVerifiedCustomerContact } from '../../../features/customer-account/customerApi';
import { selectCurrency } from '../../../features/commerce/displayCurrency';
import { marketCategories } from '@superez/contracts/marketplace';
import { useConsultation } from '../../../context/ConsultationContext';
import { useLanguage } from '../../../context/LanguageContext';
import { VIETNAM_DESTINATIONS as places } from '../../../data/vietnamDestinations';
import { seoulToday, validateConsultation } from './consultationModel';
import { locksDraft, retryable } from '../../../services/consultationAttempts';
import QuickConsultationReceipt from './QuickConsultationReceipt';
import { submissionCopy } from './quickSubmissionCopy';
import island from './P3.jpg';
import coast from './D1.jpg';
import hue from './D6.jpg';
import './QuickConsultationForm.css';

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
const cacheKey = () => 'sez.consult:' + location.pathname;

export default function QuickConsultationForm({ onClose, page = false }) {
  const { quickDraft: d, submission, quickPolicy: policy, newQuickInquiry } = useConsultation();
  const { language, setLanguage, currency } = useLanguage();
  const overlay = useRef(null);
  useEffect(() => {
    if (submission?.state === 'success') {
      try {
        sessionStorage.removeItem(cacheKey());
      } catch {
        /* storage disabled */
      }
    }
  }, [submission?.state]);
  return (
    <div
      className={page ? 'sez-consult sez-consult-page' : 'sez-consult'}
      ref={overlay}
      {...(!page && { 'data-lenis-prevent': true, role: 'dialog', 'aria-modal': true })}
      aria-label={language === 'ko' ? '여행 상담' : 'Tư vấn du lịch'}
      lang={language}
    >
      {!page && <header>
        <nav>
          <div className="brand">
            Super <i>EZ</i> Tour
          </div>
          <div className="line">
            {d &&
              !d?.tripRequest &&
              !d?.catalogSnapshot &&
              !d?.golfSnapshot &&
              !d?.honeymoonSnapshot &&
              !d?.dailyTourSnapshot &&
              !d?.privateTour && (
                <select
                  aria-label={language === 'ko' ? '통화' : 'Tiền tệ'}
                  value={currency}
                  onChange={(e) => selectCurrency(e.target.value)}
                >
                  <option>KRW</option>
                  <option>VND</option>
                </select>
              )}
            <select
              aria-label={language === 'ko' ? '언어' : 'Ngôn ngữ'}
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="ko">KO</option>
              <option value="vi">VI</option>
            </select>
            <button type="button" onClick={onClose} aria-label={language === 'ko' ? '닫기' : 'Đóng'}>
              <X size={20} />
            </button>
          </div>
        </nav>
      </header>}
      {submission?.state === 'success' ? (
        <article className="receipt">
          <QuickConsultationReceipt
            receipt={submission.receipt}
            language={language}
            close={onClose}
            embedded={!page}
            newInquiry={newQuickInquiry}
          />
        </article>
      ) : (
        d && <Editor key={d.requestId} {...{ d, policy, submission, overlay, onClose, page }} />
      )}
    </div>
  );
}

function Editor({ d, policy, submission, overlay, onClose, page }) {
  const { language: lang, currency } = useLanguage();
  const profile = useCustomerAccount()?.profile;
  const tr = (ko, vi) => (lang === 'ko' ? ko : vi);
  const { editQuick: set, submitQuick, retryQuick, resolveQuickConflict, discardQuick } = useConsultation();
  const [modalStep, setModalStep] = useState(0);
  const [warning, warn] = useState('');
  const step = page ? (d.pageStep ?? 0) : modalStep;
  const go = page ? value => set('pageStep', value) : setModalStep;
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
  const budgetCurrency = page && prefs.budget ? prefs.budget.currency : currency;
  const changePref = (k, v) => set('preferences', { ...prefs, [k]: v });
  const day = d.departure.date,
    days = d.duration.days;
  const dayLabel = day || tr('날짜 미정', 'Chưa chốt ngày');
  const titles = product
    ? [tr('선택한 서비스', 'Dịch vụ đã chọn')]
    : [
        tr('어디로 떠나고 싶으세요?', 'Bạn muốn đi đâu?'),
        tr('어떤 여행을 원하세요?', 'Bạn thích chuyến đi thế nào?'),
      ];
  titles.push(
    tr('연락처를 알려 주세요', 'Thông tin liên hệ'),
    tr('신청 내용을 확인해 주세요', 'Kiểm tra yêu cầu'),
  );
  const labels = [
    tr('여행', 'Chuyến đi'),
    ...(product ? [] : [tr('취향', 'Sở thích')]),
    tr('연락처', 'Liên hệ'),
    tr('확인', 'Xác nhận'),
  ];
  const review = step === titles.length - 1,
    contact = step === titles.length - 2;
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
  const owner = useRef(d.accountId || null);
  useEffect(() => {
    const account = getVerifiedCustomerContact();
    if (owner.current && account?.id !== owner.current) {
      onClose();
      return;
    }
    if (!profile?.id || account?.id !== profile.id || owner.current) return;
    owner.current = account.id;
    if (!d.edited.name && account.name) set('name', account.name);
    if (!d.edited.email && account.email) set('email', account.email);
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
  }, [profile, d.edited, onClose, policy, set]);
  useEffect(() => {
    if (page) window.scrollTo(0, 0);
    else overlay.current.scrollTop = 0;
    panel.current?.focus({ preventScroll: true });
  }, [step, overlay, page]);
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
      go(0);
      return;
    }
    if (errors.date || errors.duration || errors.guests) {
      warn(tr('여행 정보를 확인해 주세요', 'Kiểm tra ngày và số khách'));
      go(0);
      return;
    }
    if (trip && base.current.items.length && !selected.length) {
      warn(tr('서비스를 선택하세요', 'Chọn dịch vụ'));
      return;
    }
    if (contact && (errors.name || errors.contact || errors.notes)) {
      warn(tr('이름과 연락처를 확인하세요', 'Kiểm tra tên và liên hệ'));
      return;
    }
    warn('');
    if (!review) {
      go(step + 1);
      return;
    }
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
    <main>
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
          <h1 style={{ color: 'white' }}>
            {trip
              ? tr('한 번에 상담하는 내 여행', 'Một chuyến đi, một yêu cầu')
              : product
                ? tr('내가 고른 여행 상품', 'Tư vấn dịch vụ bạn chọn')
                : tr('나만의 베트남 여행', 'Chuyến đi theo cách của bạn')}
          </h1>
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
        <div className="line">
          {labels.map((l, i) => (
            <Fragment key={l}>
              {i > 0 && <span className="bar" />}
              <div
                className={'step ' + (step === i ? 'active' : step > i ? 'done' : '')}
                aria-current={step === i ? 'step' : undefined}
              >
                <i>{step > i ? '✓' : i + 1}</i>
                {l}
              </div>
            </Fragment>
          ))}
        </div>
        <h2 ref={panel} tabIndex={-1} data-initial-focus>
          {titles[step]}
        </h2>
        {!policy && (
          <div className="sub" role="status">
            {tr('현재 온라인 신청을 받지 않습니다.', 'Hiện chưa tiếp nhận yêu cầu trực tuyến.')}
          </div>
        )}
        <form onSubmit={next} onChange={() => warn('')}>
          <fieldset disabled={locked}>
            {step === 0 && !product && (
              <>
                <div className="places">
                  {Object.entries(photos).map(([id, img]) => (
                    <button
                      type="button"
                      className={'place ' + (d.destinationId === id ? 'on' : '')}
                      key={id}
                      onClick={() => set('destinationId', id)}
                    >
                      <img src={img} alt="" />
                      {name(places.find((p) => p.id === id))}
                      {d.destinationId === id && (
                        <span>
                          <Check size={15} />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <select
                  aria-label={tr('여행지', 'Điểm đến')}
                  value={d.destinationId}
                  onChange={(e) => set('destinationId', e.target.value)}
                >
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>
                      {name(p)}
                    </option>
                  ))}
                </select>
              </>
            )}
            {product && (step === 0 || review) && (
              <>
                <p>
                  {d.catalogSummary || d.tourDisplay?.name?.[lang]} {d.tourDisplay?.options?.[lang]}
                </p>
                {d.honeymoonDisplay?.join(' · ')}
                {(trip && !review ? base.current.items : items).map((x) => (
                  <div className="item line" key={x.itemId}>
                    {trip && !review && (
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
                    {trip && !review && d.editService && (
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
                {!review && (
                  <button type="button" onClick={onClose}>
                    {tr('선택 수정', 'Sửa lựa chọn')}
                  </button>
                )}
              </>
            )}
            {step === 0 && (!product || trip || stay) && (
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
                    <label htmlFor="days">{tr('여행 기간', 'Thời lượng')}</label>
                    <input
                      id="days"
                      type="number"
                      placeholder={tr('기간 미정', 'Chưa rõ số ngày')}
                      min={1}
                      max={999}
                      value={days ?? ''}
                      onChange={(e) =>
                        set('duration', {
                          days: Number(e.target.value) || null,
                          status: e.target.value ? 'fixed' : 'undecided',
                        })
                      }
                    />
                  </div>
                )}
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
                            onClick={() => set('guests', { ...d.guests, [k]: d.guests[k] + n })}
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
            {!product && step === 1 && (
              <>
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
                <label htmlFor="budget">
                  {tr('최대 예산', 'Ngân sách tối đa')} · {budgetCurrency}
                </label>
                {page && budgetCurrency !== currency && (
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
            {contact && (
              <fieldset disabled={!policy}>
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
            )}
            {review && (
              <>
                {summary}
                <p>
                  {[
                    ...(prefs.interests || []).map((k) => tr(...interests[k])),
                    ...marketCategories
                      .filter((c) => prefs.services?.includes(c.id))
                      .map((c) => c.name[lang]),
                  ].join(' · ')}
                </p>
                <p>
                  {d.name} · {methods[d.method]} · {d[d.method]}
                </p>
                <p>{d.notes}</p>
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
                    checked={!!d.acceptedPolicy}
                    onChange={(e) => set('acceptedPolicy', e.target.checked ? policy?.policyVersion : null)}
                  />
                  {tr(
                    '상담을 위한 개인정보 수집 및 이용에 동의합니다.',
                    'Tôi đồng ý cho sử dụng thông tin cá nhân để tư vấn.',
                  )}
                </label>
              </>
            )}
            {d.pending && (
              <div className="group">
                {[true, false].map((x) => (
                  <button key={String(x)} type="button" onClick={() => resolveQuickConflict(x)}>
                    {x ? tr('변경 적용', 'Áp dụng thay đổi') : tr('기존 선택 유지', 'Giữ lựa chọn')}
                  </button>
                ))}
              </div>
            )}
            {review && d.quoteChannel && (
              <a href="/privacy" target="_blank" rel="noreferrer">
                {tr('개인정보 처리방침', 'Chính sách bảo mật')}
              </a>
            )}
            {warning && <p role="alert">{warning}</p>}
            <div className="foot">
              <button type="button" onClick={() => (step ? go(step - 1) : onClose())}>
                {step ? tr('이전', 'Quay lại') : tr('닫기', 'Đóng')}
              </button>
              <button className="cta" disabled={stale || !!d.pending || (!policy && (contact || review))}>
                {review ? tr('상담 신청', 'Gửi yêu cầu') : tr('다음', 'Tiếp tục')}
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
              {submissionCopy[lang][state] ||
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
