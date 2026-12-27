import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MessageCircle, Minus, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations';
import { useLanguage } from '../../context/LanguageContext';
import { useConsultation } from '../../context/ConsultationContext';
import { useCustomerAccount } from './CustomerAccount';
import { Chat, Inbox, customerChat } from '../../../../../packages/ui/Chat';
import './customerChat.css';

const ChatContext = createContext(null);
export const useChatWindow = () => useContext(ChatContext);
const destination = (id, ko) => VIETNAM_DESTINATIONS.find(x => x.id === id)?.[ko ? 'nameKr' : 'nameVi'] || id;

export function ChatHistory() {
  const { isKorean } = useLanguage();
  const { open } = useChatWindow();
  return <Inbox call={customerChat} ko={isKorean} open={open} destination={id => destination(id, isKorean)} />;
}

export function ChatTrigger() {
  const chat = useChatWindow();
  const { isKorean } = useLanguage();
  if (!chat) return null;
  return <button className="header-utility-trigger header-messages" type="button" onClick={() => chat.open()}
    aria-label={(isKorean ? '상담 메시지' : 'Tin nhắn tư vấn') + (chat.unread ? ' · '+chat.unread : '')}
    aria-expanded={chat.visible} aria-haspopup="dialog">
    <MessageCircle size={19} aria-hidden="true" />
    {chat.unread > 0 && <span>{chat.unread > 99 ? '99+' : chat.unread}</span>}
  </button>;
}

export function ChatProvider({ children }) {
  const { isKorean } = useLanguage();
  const { modalOpen, drawerOpen } = useConsultation();
  const account = useCustomerAccount();
  const identity = account?.profile?.id || account?.profile?.email || '';
  const [thread, select] = useState(null);
  const [expanded, expand] = useState(false);
  const [unread, badge] = useState(0);
  const dialog = useRef(null);
  const previous = useRef(identity);
  const visible = expanded && !modalOpen && !drawerOpen;
  const open = useCallback(ref => {
    if (typeof ref === 'string') select(ref);
    else select(value => value ?? '');
    expand(true);
  }, []);
  useEffect(() => {
    if (previous.current && previous.current !== identity) {
      select(null);
      expand(false);
      badge(0);
    }
    previous.current = identity;
    let active = true, timer;
    async function refresh() {
      if (!document.hidden && (thread !== null || document.querySelector('.header-messages'))) {
        try {
          const { items } = await customerChat({ action: 'list' });
          if (active) badge(items.reduce((total, item) => total + item.unread, 0));
        } catch (error) {
          if (active && [401, 403, 404].includes(error.status)) badge(0);
          if (error.status === 404) return;
        }
      }
      if (active) timer = window.setTimeout(refresh, thread === null ? 6500 : 1800);
    }
    void refresh();
    return () => { active = false; clearTimeout(timer); };
  }, [identity, thread, visible]);
  useEffect(() => {
    const el = dialog.current;
    if (!el || !visible) return;
    const mobile = window.matchMedia('(max-width: 640px)');
    function display() {
      if (el.open) el.close();
      if (mobile.matches) el.showModal();
      else el.show();
    }
    display();
    mobile.addEventListener('change', display);
    return () => { mobile.removeEventListener('change', display); el.close(); };
  }, [visible]);
  const label = isKorean ? '상담 메시지' : 'Tin nhắn tư vấn';
  const minimize = () => expand(false);
  const dismiss = () => { expand(false); select(null); };
  return <ChatContext.Provider value={{ open, unread, visible }}>
    {children}
    {thread !== null && createPortal(<>
      {!expanded && !modalOpen && !drawerOpen && <button className="customer-chat-resume" onClick={() => open()} aria-label={label}>
        <MessageCircle size={21} />{unread > 0 && <span>{unread}</span>}
      </button>}
      <dialog className="customer-chat-window" ref={dialog} aria-label={label} data-lenis-prevent
        onCancel={event => { event.preventDefault(); minimize(); }}
        onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); minimize(); } }}>
        <div className="customer-chat-tools">
          <MessageCircle size={18} /><strong>{label}</strong>
          <button onClick={minimize} aria-label={isKorean ? '최소화' : 'Thu gọn'}><Minus size={18} /></button>
          <button onClick={dismiss} aria-label={isKorean ? '닫기' : 'Đóng'}><X size={18} /></button>
        </div>
        {thread ? <Chat key={thread} reference={thread} call={customerChat} ko={isKorean}
          destination={id => destination(id, isKorean)} back={() => select('')} active={visible} /> : <ChatHistory />}
      </dialog>
    </>, document.body)}
  </ChatContext.Provider>;
}

// Preserve links from earlier receipts without a second application shell.
export default function ChatPage() {
  const { open } = useChatWindow();
  const { hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    open(hash.slice(1));
    navigate('/', { replace: true });
  }, [open, hash, navigate]);
  return null;
}
