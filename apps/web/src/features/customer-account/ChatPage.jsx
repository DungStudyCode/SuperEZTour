import { TripCenterProvider, tripUrl } from '../trip-center/TripCenterContext';
import {subscribeChat} from '../../../../../packages/ui/chatStream';
import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { MessageCircle, MessageCircleMore, Minus, X } from 'lucide-react';
import { useLocation, useMatch, useNavigate } from 'react-router-dom';
import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations';
import { useLanguage } from '../../context/LanguageContext';
import { useConsultation } from '../../context/ConsultationContext';
import { useCustomerAccount } from './CustomerAccount';
import { Chat, Inbox, customerChat } from '../../../../../packages/ui/Chat';
import './customerChat.css';

const ChatContext = createContext(null);
export const useChatWindow = () => useContext(ChatContext);
const cover = id => VIETNAM_DESTINATIONS.find(x => x.id === id)?.image;
const destination = (id, ko) => VIETNAM_DESTINATIONS.find(x => x.id === id)?.[ko ? 'nameKr' : 'nameVi'] || id;

export function ChatHistory() {
  const { isKorean } = useLanguage();
  const { open } = useChatWindow();
  return <Inbox call={customerChat} ko={isKorean} open={open} destination={id => destination(id, isKorean)} />;
}

export function ChatTrigger() {
  const chat = useChatWindow();
  const standalone = useMatch('/consultation/chat');
  const navigate = useNavigate();
  const { isKorean } = useLanguage();
  if (!chat) return null;
  return <button className="header-utility-trigger header-messages" type="button" onClick={() => standalone ? navigate('/consultation/chat') : chat.open()}
    aria-label={(isKorean ? '상담 메시지' : 'Tin nhắn tư vấn') + (chat.unread ? ' · '+chat.unread : '')}
    aria-current={standalone ? 'page' : undefined}
    aria-expanded={standalone ? undefined : chat.visible} aria-haspopup={standalone ? undefined : 'dialog'}>
    <MessageCircle size={19} aria-hidden="true" />
    {chat.unread > 0 && <span>{chat.unread > 99 ? '99+' : chat.unread}</span>}
  </button>;
}

export function FloatingChatButton({ below = false, anchorPosition }) {
  const chat = useChatWindow();
  const { isKorean } = useLanguage();
  const button = useRef(null);
  const unread = chat?.unread ?? 0;
  const previous = useRef(unread);
  const route = useLocation();
  useEffect(() => {
    const el = button.current;
    if (!el || anchorPosition === null) return;
    if (below) {
      el.style.removeProperty('--chat-clearance');
      return;
    }
    // Account for fixed checkout bars without moving the assistant or the page.
    function avoidFooter() {
      const anchor = el.closest('.seza-floating-root');
      const box = (anchor || el).getBoundingClientRect();
      const x = box.left + box.width / 2;
      let clearance = 0;
      for (const node of document.elementsFromPoint(x, innerHeight - 8)) {
        if (node.contains(el) || node.closest('.seza-floating-root')) continue;
        if (!['fixed', 'sticky'].includes(getComputedStyle(node).position)) continue;
        const rect = node.getBoundingClientRect();
        if (rect.height < innerHeight / 2) clearance = Math.max(clearance, innerHeight - rect.top + 10);
      }
      const space = anchor ? innerHeight - box.top : 0;
      el.style.setProperty('--chat-clearance', Math.max(0, clearance - space) + 'px');
    }
    avoidFooter();
    window.addEventListener('resize', avoidFooter);
    document.addEventListener('scrollend', avoidFooter);
    return () => {
      window.removeEventListener('resize', avoidFooter);
      document.removeEventListener('scrollend', avoidFooter);
    };
  }, [below, anchorPosition, route.pathname]);
  useEffect(() => {
    if (unread > previous.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      button.current?.animate?.([{ scale: '1' }, { scale: '1.09' }, { scale: '1' }], 420);
    }
    previous.current = unread;
  }, [unread]);
  if (!chat || chat.visible) return null;
  const label = isKorean ? '상담 채팅' : 'Chat với tư vấn viên';
  const count = isKorean ? '읽지 않은 메시지 ' + unread + '개' : unread + ' tin chưa đọc';
  return <button ref={button} className="customer-chat-resume" data-below={below || undefined}
    type="button" aria-label={unread ? label + ' · ' + count : label} aria-haspopup="dialog"
    onClick={() => chat.open()}>
    <MessageCircleMore size={24} strokeWidth={1.85} aria-hidden="true" />
    {unread > 0 && <span className="chat-count" aria-hidden="true">{unread > 99 ? '99+' : unread}</span>}
    <span className="chat-tip" aria-hidden="true">{label}</span>
  </button>;
}

export function ChatProvider({ children }) {
  const navigate = useNavigate();
  const { isKorean } = useLanguage();
  const { modalOpen, drawerOpen } = useConsultation();
  const account = useCustomerAccount();
  const identity = account?.profile?.id || account?.profile?.email || '';
  const [thread, select] = useState(null);
  const [expanded, expand] = useState(false);
  const [unread, badge] = useState(0);
  const dialog = useRef(null);
  const previous = useRef(identity);
  const standalone = useMatch('/consultation/chat');
  const { hash } = useLocation();
  const watchedThread = standalone ? hash.slice(1) : thread || '';
  const consultation = useMatch('/consultation');
  const visible = !standalone && expanded && !modalOpen && !drawerOpen;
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
    let active = true;
    let pending = false, queued = false;
    async function refresh() {
      if (pending) { queued = true; return; }
      pending = true;
      try {
        do {
          queued = false;
          await refreshBadge();
        } while (active && queued);
      } finally { pending = false; }
    }
    async function refreshBadge() {
      if (!document.hidden && (thread !== null || document.querySelector('.header-messages, .customer-chat-resume'))) {
        try {
          const { items } = await customerChat({ action: 'list' });
          if (active) badge(items.reduce((total, item) => total + item.unread, 0));
        } catch (error) {
          if (active && [401, 403, 404].includes(error.status)) badge(0);
          if (error.status === 404) return;
        }
      }

    }
    // One badge read per burst, independent of the active conversation's live feed.
    let timer, lastRead = 0;
    const off = subscribeChat(false, () => {
      if (timer) return;
      const delay = Math.max(0, lastRead + 650 - Date.now());
      timer = window.setTimeout(() => {
        timer = undefined;
        lastRead = Date.now();
        void refresh();
      }, delay);
    }, watchedThread);
    return () => { active = false; clearTimeout(timer); off(); };
  }, [identity, thread, visible, watchedThread]);
  useEffect(() => {
    const el = dialog.current;
    if (!el || !visible) return;
    const mobile = window.matchMedia('(max-width: 640px)');
    // Reopening Chat as a modal would put it above an active quotation.
    const resume = new MutationObserver(display);
    function display() {
      resume.disconnect();
      if (el.open && el.matches(':modal') === mobile.matches) return;
      const top = document.querySelector('body > dialog:modal:not(.customer-chat-window)');
      if (top) {
        resume.observe(document.body, { childList: true });
        resume.observe(top, { attributes: true, attributeFilter: ['open'] });
        return;
      }
      if (el.open) el.close();
      if (mobile.matches) el.showModal();
      else el.show();
    }
    display();
    mobile.addEventListener('change', display);
    return () => { resume.disconnect(); mobile.removeEventListener('change', display); el.close(); };
  }, [visible]);
  const label = isKorean ? '상담 메시지' : 'Tin nhắn tư vấn';
  const minimize = () => expand(false);
  const dismiss = () => { expand(false); select(null); };
  return <ChatContext.Provider value={{ open, unread, visible }}>
    <TripCenterProvider thread={watchedThread}>{children}</TripCenterProvider>
    {consultation && !expanded && !modalOpen && !drawerOpen && createPortal(<FloatingChatButton />, document.body)}
    {!standalone && thread !== null && createPortal(<>
      <dialog className="customer-chat-window" ref={dialog} aria-label={label} data-lenis-prevent
        onCancel={event => { event.preventDefault(); minimize(); }}
        onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); minimize(); } }}>
        <div className="customer-chat-tools">
          <span className="customer-chat-badge" aria-hidden="true">
            <MessageCircleMore size={18} strokeWidth={1.9} />
          </span>
          <div className="customer-chat-heading">
            <strong>{label}</strong>
            <small>{isKorean ? '프라이빗 여행 상담' : 'Hỗ trợ hành trình riêng'}</small>
          </div>
          <button type="button" onClick={minimize} aria-label={isKorean ? '최소화' : 'Thu gọn'}><Minus size={17} /></button>
          <button type="button" onClick={dismiss} aria-label={isKorean ? '닫기' : 'Đóng'}><X size={17} /></button>
        </div>
        {thread ? <Chat cover={cover} key={thread} reference={thread} call={customerChat} ko={isKorean}
          onTrip={(v,b)=>{minimize();navigate(tripUrl(thread,v,b))}} destination={id => destination(id, isKorean)} back={() => select('')} active={visible} /> : <ChatHistory />}
      </dialog>
    </>, document.body)}
  </ChatContext.Provider>;
}

// Direct links and older receipt links stay inside CustomerLayout.
export default function ChatPage() {
  const { hash } = useLocation();
  const { isKorean } = useLanguage();
  const navigate = useNavigate();
  const thread = hash.slice(1);
  const label = isKorean ? '상담 메시지' : 'Tin nhắn tư vấn';
  const name = id => destination(id, isKorean);
  return (
    <main className="customer-chat-page container" aria-label={label}>
      {thread ? (
        <Chat cover={cover} key={thread} reference={thread} call={customerChat} ko={isKorean}
          onTrip={(v,b)=>navigate(tripUrl(thread,v,b))} destination={name} back={() => navigate('/consultation/chat')} />
      ) : (
        <Inbox call={customerChat} ko={isKorean} destination={name}
          open={ref => navigate({ hash: ref })} />
      )}
    </main>
  );
}
