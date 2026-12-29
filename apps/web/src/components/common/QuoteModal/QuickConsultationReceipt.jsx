import { useEffect, useRef, useState } from 'react';
import { useChatWindow } from '../../../features/customer-account/ChatPage';
import { ArrowRight, Check, Copy, MessageCircle } from 'lucide-react';

const messages = {
  ko: {
    flag: 'SUPER EZ TOUR', title: '상담 요청이 접수되었습니다',
    detail: '상담 시 접수 번호를 알려 주세요.',
    reference: '접수 번호', copy: '접수 번호 복사', copied: '접수 번호를 복사했습니다.',
    select: '복사할 수 없습니다. 아래 번호를 선택해 복사해 주세요.',
    close: '여행 계속 둘러보기', fresh: '새 요청',
  },
  vi: {
    flag: 'SUPER EZ TOUR', title: 'Yêu cầu tư vấn đã được tiếp nhận',
    detail: 'Giữ mã yêu cầu để trao đổi với tư vấn viên.',
    reference: 'Mã yêu cầu', copy: 'Sao chép mã yêu cầu', copied: 'Đã sao chép mã yêu cầu.',
    select: 'Không thể tự sao chép. Hãy chọn và sao chép mã bên dưới.',
    close: 'Tiếp tục khám phá', fresh: 'Yêu cầu mới',
  },
};

export default function QuickConsultationReceipt({ receipt, language, close, newInquiry, embedded = true }) {
  const l = messages[language];
  const chat = useChatWindow();
  const opened = useRef(null);
  useEffect(() => {
    if (!receipt.reference || opened.current === receipt.reference) return;
    opened.current = receipt.reference;
    chat.open(receipt.reference);
    if (embedded) close();
  }, [chat, receipt.reference, embedded, close]);
  const heading = useRef(null);
  const reference = useRef(null);
  const [copyState, setCopyState] = useState(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(receipt.reference);
      setCopyState('copied');
    } catch {
      if (!reference.current) return;
      const range = document.createRange();
      range.selectNodeContents(reference.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setCopyState('select');
    }
  }
  return <div className="hqc-scroll hqc-receipt" data-lenis-prevent>
    <p className="hqc-brand">{l.flag}</p>
    <span className="hqc-receipt-icon" aria-hidden="true"><Check size={23} /></span>
    <h2 id="hqc-title" ref={heading} tabIndex={-1} data-initial-focus>{l.title}</h2>
    <p id="hqc-intro" className="hqc-intro">{l.detail}</p>
    <div className="hqc-receipt-reference">
      <span>{l.reference}</span>
      <code ref={reference}>{receipt.reference}</code>
      <button type="button" onClick={copy}><Copy size={16} aria-hidden="true" />{l.copy}</button>
      <span className="hqc-copy-status" role="status">{copyState ? l[copyState] : ''}</span>
    </div>
    <button type="button" className="cta receipt-chat" onClick={() => { chat.open(receipt.reference); if (embedded) close(); }}>
      <MessageCircle size={19} aria-hidden="true" />{language==='ko'?'상담사와 채팅하기':'Chat với tư vấn viên'}
    </button>
    <button className="hqc-submit" type="button" onClick={close}>{l.close}<ArrowRight size={18} aria-hidden="true" /></button>
    <button className="hqc-discard" type="button" onClick={newInquiry}>{l.fresh}</button>
  </div>;
}
