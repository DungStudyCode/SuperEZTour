import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { priceFallback } from '@superez/contracts/marketplace';
import './StayQuote.css';

export default function StayQuote({ product, room, locale, golf, daily, onDismiss, className = 'sig-s04-btn-select' }) {
  const dialog = useRef(null);
  const attempt = useRef(null);
  const sending = useRef(false);
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState('');
  const [error, setError] = useState('');
  const tr = (ko, vi) => locale === 'ko' ? ko : vi;
  const service = daily || golf;
  const label = daily ? tr('데일리 투어 상담 신청','Yêu cầu tư vấn Daily Tour') : golf ? tr('골프 상담 신청','Yêu cầu tư vấn golf') : priceFallback(product, locale);
  React.useEffect(() => {
    if (service) dialog.current.showModal();
  }, [service]);

  async function submit(event) {
    event.preventDefault();
    if (sending.current || receipt) return;
    const form = new FormData(event.currentTarget);
    const payload = service ? {
      name: form.get('name').trim(), email: form.get('email').trim(), trip:service.trip,
      locale, consent:form.has('consent'), version:daily?'daily-tour-quote-v1':'golf-quote-v1',
    } : {
      name: form.get('name').trim(), email: form.get('email').trim(), notes: form.get('notes').trim(),
      adults: Number(form.get('adults')), children: Number(form.get('children')),
      roomId: room?.id ?? null, locale, consent: form.has('consent'), version: 'stay-quote-v1',
    };
    if (!payload.consent || !payload.name) return;
    if (!attempt.current) attempt.current = crypto.randomUUID();
    sending.current = true;
    setPending(true);
    setError('');
    try {
      const res = await fetch('/api/v1/catalog/products/' + encodeURIComponent(product.slug) + (daily ? '/daily-quote' : golf ? '/golf-quote' : '/stay-quote'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, attempt: attempt.current }), signal: AbortSignal.timeout(20000),
      });
      const data = await res.json();
      if(daily && !res.ok && data.error?.fields?.some(f=>f.code==='ESTIMATE_CHANGED'||f.code==='PRODUCT_CHANGED')){setError(tr('요금이 변경되었습니다. 창을 닫고 요금을 다시 확인해 주세요.','Giá đã thay đổi. Vui lòng đóng cửa sổ và kiểm tra lại giá.'));return;}
      if (!res.ok || !/^SEZ-[A-F0-9]{32}$/.test(data.reference)) throw new Error();
      setReceipt(data.reference);
    } catch {
      setError(tr('접수 여부를 확인하지 못했습니다. 다시 시도해 주세요.', 'Chưa xác nhận được yêu cầu. Vui lòng thử lại.'));
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return <>
    {!service && <button className={className} type="button" onClick={() => dialog.current.showModal()}>{label}</button>}
    {createPortal(<dialog className="stay-quote" ref={dialog} aria-label={label} data-lenis-prevent
      onClose={onDismiss} onCancel={event => { if (pending) event.preventDefault(); }}>
      <button type="button" className="stay-close" disabled={pending} aria-label={tr('닫기','Đóng')} onClick={() => dialog.current.close()}><X /></button>
      <h2>{label}</h2>
      {service ? <p style={{whiteSpace:"pre-line"}}>{service.summary}</p> : <p>{product.name[locale]} {room && ' · ' + room.name[locale]}</p>}
      {receipt ? <p role="status">{tr('견적 문의가 접수되었습니다. 접수 번호', 'Đã nhận yêu cầu báo giá. Mã tiếp nhận')} <strong>{receipt}</strong></p> :
        <form onSubmit={submit} onChange={() => { attempt.current = null; setError(''); }}>
          <fieldset disabled={pending}>
            <label>{tr('성함','Họ tên')}<input autoComplete="name" name="name" required pattern=".*\S.*" maxLength={100} /></label>
            <label>{tr('이메일','Email')}<input autoComplete="email" type="email" name="email" pattern=".+@.+[.].+" required maxLength={254} /></label>
            {!service && <><div>
              <label>{tr('성인','Người lớn')}<input type="number" name="adults" min={1} max={99} defaultValue={2} required /></label>
              <label>{tr('어린이','Trẻ em')}<input type="number" name="children" min={0} max={99} defaultValue={0} required /></label>
            </div>
            <label>{tr('투숙 일정 및 요청 사항 (선택)','Ngày lưu trú và yêu cầu khác (tùy chọn)')}<textarea name="notes" rows={3} maxLength={500} /></label></>}
            <label className="stay-consent"><input type="checkbox" required name="consent" />
              <span>{daily ? tr('투어 상담을 위해 이름, 이메일 및 요청 정보를 수집하고 이용하는 데 동의합니다. ','Tôi đồng ý cho Super EZ Tour sử dụng tên, email và thông tin yêu cầu để tư vấn Daily Tour. ') : golf ? tr('골프 상담을 위해 이름, 이메일 및 요청 정보를 수집하고 이용하는 데 동의합니다. ', 'Tôi đồng ý cho Super EZ Tour thu thập và sử dụng tên, email và thông tin yêu cầu để tư vấn golf. ') : tr('숙박 견적 상담을 위해 이름, 이메일 및 요청 정보를 수집하고 이용하는 데 동의합니다. ','Tôi đồng ý cho Super EZ Tour thu thập và sử dụng tên, email và thông tin yêu cầu để tư vấn lưu trú. ')}
                <a href={import.meta.env.DEV ? 'https://superez.site/privacy' : '/privacy'} target="_blank" rel="noreferrer">{tr('개인정보 처리방침','Chính sách bảo mật')}</a></span>
            </label>
            {error && <p role="alert">{error}</p>}
            <button type="submit">{pending ? tr('전송 중…','Đang gửi…') : tr('견적 문의 보내기','Gửi yêu cầu báo giá')}</button>
          </fieldset>
        </form>}
    </dialog>, document.body)}
  </>;
}
