import React, { useEffect, useRef, lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import { useConsultation } from '../../../context/ConsultationContext';
import { getLenis } from '../../../utils/lenisManager';
import './QuoteModal.css';

const QuickConsultationForm = lazy(() => import('./QuickConsultationForm'));

export default function QuoteModal({ isOpen, onClose }) {
  const { modalOpen, closeConsultation, triggerRef } = useConsultation();
  const { isKorean } = useLanguage();
  const host = useRef(null);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const open = isOpen ?? modalOpen;
  const close = onClose || closeConsultation;

  useEffect(() => {
    if (previousPath.current !== pathname && open) close();
    previousPath.current = pathname;
  }, [pathname, open, close]);

  useEffect(() => {
    if (!open) return;
    const node = host.current;
    const trigger = triggerRef.current || document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const siblings = [...node.parentElement.children].filter((el) => el !== node && !el.inert);
    siblings.forEach((el) => { el.inert = true; });
    document.body.style.overflow = 'hidden';
    const lenis = getLenis();
    const wasRunning = lenis && !lenis.isStopped;
    if (wasRunning) lenis.stop();
    node.querySelector('[data-initial-focus], .quote-modal-close')?.focus({ preventScroll: true });

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key !== 'Tab') return;
      const focusable = [...node.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')]
        .filter((el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const index = focusable.indexOf(document.activeElement);
      if (index === -1 || (event.shiftKey ? index === 0 : index === focusable.length - 1)) {
        event.preventDefault();
        (event.shiftKey ? focusable.at(-1) : focusable[0]).focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      siblings.forEach((el) => { el.inert = false; });
      document.body.style.overflow = previousOverflow;
      if (wasRunning && getLenis() === lenis) lenis.start();
      const hiddenDrawer = trigger?.closest('.dest-mobile-drawer, .home-commerce-mobile, .exp-drawer-portal');
      const usable = trigger?.isConnected && !hiddenDrawer && trigger.getClientRects().length && getComputedStyle(trigger).visibility !== 'hidden';
      const visible = (el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
      const fallback = [...document.querySelectorAll('.dest-mobile-toggle, .mobile-hamburger-btn')].find(visible)
        || [...document.querySelectorAll('.dest-header-btn-quote, header a, header button')].find(visible);
      (usable ? trigger : fallback)?.focus({ preventScroll: true });
    };
  }, [open, close, triggerRef]);

  if (!open) return null;
  return (
    <div ref={host} className="consultation-host" data-lenis-prevent>
        <Suspense fallback={<div className="quote-modal-overlay">
          <div className="quote-modal-content" role="dialog" aria-modal="true" aria-label={isKorean ? '프라이빗 투어 상담' : 'Tư vấn tour riêng'}>
            <button type="button" className="quote-modal-close" onClick={close} aria-label={isKorean ? '닫기' : 'Đóng'}><X /></button>
          </div>
        </div>}>
          <QuickConsultationForm onClose={close} />
        </Suspense>
    </div>
  );
}
