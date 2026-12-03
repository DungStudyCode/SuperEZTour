import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUp, Minus, X, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import { useConsultation } from '../../../context/ConsultationContext';
import {
  OFFICIAL_MASCOT_ASSET,
  createDefaultAiAdapter,
  readTripSelectionCount,
} from './travelAssistantContract';
import {
  AiAssistantIcon,
  ConsultantHeadsetIcon,
  TravelLuggageIcon,
} from './AssistantIcons';
import AiChatPreview from './AiChatPreview';
import './FloatingActions.css';

/**
 * Super EZ Travel Assistant — Unified Global Floating Support Center
 *
 * Mounted once at Customer App root for all Customer pages:
 * Homepage, Marketplace, Product Detail, Destination Pages, and Travel Journal.
 *
 * Reuses existing Quick Consultation (ConsultationContext) and Trip Builder (#trip-builder)
 * and provides an AI-Chatbot-ready view (Super EZ AI Assistant) for future Backend integration.
 */
const FloatingActions = ({ onOpenQuoteModal, aiAdapter }) => {
  const { t } = useLanguage();
  const { openNewConsultation, modalOpen, drawerOpen } = useConsultation();
  const navigate = useNavigate();
  const location = useLocation();

  const adapter = useMemo(() => aiAdapter || createDefaultAiAdapter(), [aiAdapter]);

  // Panel & bubble state (preserved across KO/VI language switches)
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeView, setActiveView] = useState('menu'); // 'menu' | 'ai-chat'
  const [showBubble, setShowBubble] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [tripCount, setTripCount] = useState(() => readTripSelectionCount());
  const [viewportMaxHeight, setViewportMaxHeight] = useState(null);

  // AI chat state (ready for future backend adapter; no fake messages)
  const [messages, setMessages] = useState([]);
  const [chatStatus, setChatStatus] = useState('idle'); // 'idle' | 'loading' | 'typing' | 'error'
  const [draftText, setDraftText] = useState('');
  const [lastFailedPrompt, setLastFailedPrompt] = useState('');

  const rootRef = useRef(null);
  const mascotBtnRef = useRef(null);
  const panelCloseBtnRef = useRef(null);
  const chatBackBtnRef = useRef(null);

  // Scroll listener for Back to Top visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Show speech bubble gently after 3.5s and auto-collapse cleanly after 9s
  useEffect(() => {
    if (bubbleDismissed || panelOpen) return undefined;
    const showTimer = window.setTimeout(() => {
      setShowBubble(true);
    }, 3500);
    const hideTimer = window.setTimeout(() => {
      setShowBubble(false);
    }, 12500);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [bubbleDismissed, panelOpen]);

  // Sync persisted Trip Builder selection count on focus/storage/route changes
  useEffect(() => {
    const syncTripCount = () => setTripCount(readTripSelectionCount());
    syncTripCount();
    window.addEventListener('storage', syncTripCount);
    window.addEventListener('focus', syncTripCount);
    return () => {
      window.removeEventListener('storage', syncTripCount);
      window.removeEventListener('focus', syncTripCount);
    };
  }, [location.pathname, panelOpen]);

  // Adapt mobile panel height when virtual keyboard opens (visualViewport)
  useEffect(() => {
    if (!panelOpen || typeof window === 'undefined' || !window.visualViewport) {
      setViewportMaxHeight(null);
      return undefined;
    }
    const updateHeight = () => {
      const vv = window.visualViewport;
      if (vv && window.innerWidth <= 640) {
        setViewportMaxHeight(Math.max(320, Math.floor(vv.height - 24)));
      } else {
        setViewportMaxHeight(null);
      }
    };
    updateHeight();
    window.visualViewport.addEventListener('resize', updateHeight);
    return () => window.visualViewport?.removeEventListener('resize', updateHeight);
  }, [panelOpen]);

  // Close panel cleanly when Escape is pressed or clicking outside
  const closePanel = useCallback((restoreFocus = false) => {
    setPanelOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        mascotBtnRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!panelOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closePanel(true);
      }
    };

    const handlePointerDown = (event) => {
      if (event.target instanceof Element) {
        // Preserve panel state when user toggles KO/VI language controls
        if (event.target.closest('.navbar-lang-switcher, .nav-lang-btn, [class*="lang-switch"], [class*="lang-btn"]')) {
          return;
        }
      }
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        closePanel(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [panelOpen, closePanel]);

  // Focus management when opening panel or switching views
  useEffect(() => {
    if (!panelOpen) return;
    window.requestAnimationFrame(() => {
      if (activeView === 'ai-chat') {
        chatBackBtnRef.current?.focus();
      } else {
        panelCloseBtnRef.current?.focus();
      }
    });
  }, [panelOpen, activeView]);

  // Hide floating panel if QuoteModal or ExperienceDrawer opens on top
  useEffect(() => {
    if ((modalOpen || drawerOpen) && panelOpen) {
      setPanelOpen(false);
    }
  }, [modalOpen, drawerOpen, panelOpen]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleTogglePanel = () => {
    setShowBubble(false);
    setBubbleDismissed(true);
    setPanelOpen((prev) => !prev);
  };

  const handleOpenConsultation = () => {
    setPanelOpen(false);
    if (onOpenQuoteModal) {
      onOpenQuoteModal({ source: 'floating' });
    } else {
      openNewConsultation({ source: 'floating' });
    }
  };

  const handleOpenMyTrip = () => {
    setPanelOpen(false);
    const localTripEl = document.getElementById('trip-builder');
    if (localTripEl) {
      localTripEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate('/destinations/da-nang#trip-builder');
  };

  // Future AI backend message sender (never generates fake replies when adapter.isAvailable === false)
  const handleSendMessage = async (text) => {
    if (!adapter.isAvailable) return;
    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMessage]);
    setDraftText('');
    setLastFailedPrompt(text);
    setChatStatus('typing');

    try {
      const response = await adapter.sendMessage({
        message: text,
        route: location.pathname,
      });
      if (response && response.status === 'ok' && response.message) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: response.message,
          },
        ]);
        setChatStatus('idle');
      } else {
        setChatStatus('error');
      }
    } catch {
      setChatStatus('error');
    }
  };

  const handleRetry = () => {
    if (!adapter.isAvailable || !lastFailedPrompt) return;
    handleSendMessage(lastFailedPrompt);
  };

  const tripCountBadge =
    tripCount > 0
      ? t('travelAssistant.menu.trip.countLabel').replace('{{count}}', String(tripCount))
      : null;

  return (
    <aside
      ref={rootRef}
      className={`seza-floating-root ${panelOpen ? 'is-panel-open' : ''}`}
      aria-label={t('travelAssistant.panelTitle')}
    >
      {/* Mobile Backdrop when Bottom Sheet is open */}
      {panelOpen && (
        <div
          className="seza-mobile-backdrop"
          aria-hidden="true"
          onClick={() => closePanel(false)}
        />
      )}

      {/* Super EZ Support Panel */}
      {panelOpen && (
        <section
          className="seza-support-panel"
          role="dialog"
          aria-modal="false"
          aria-label={t('travelAssistant.panelTitle')}
          style={viewportMaxHeight ? { maxHeight: `${viewportMaxHeight}px` } : undefined}
        >
          {activeView === 'ai-chat' ? (
            <AiChatPreview
              adapter={adapter}
              messages={messages}
              chatStatus={chatStatus}
              draftText={draftText}
              onDraftChange={setDraftText}
              onSendMessage={handleSendMessage}
              onRetry={handleRetry}
              onSelectSuggested={handleSendMessage}
              onBackToMenu={() => setActiveView('menu')}
              onMinimize={() => closePanel(true)}
              onClose={() => {
                setActiveView('menu');
                closePanel(true);
              }}
              onConnectConsultant={handleOpenConsultation}
              backButtonRef={chatBackBtnRef}
            />
          ) : (
            <div className="seza-menu-view">
              {/* Panel Header — Signature Navy #173C62 */}
              <header className="seza-panel-header">
                <div className="seza-header-left">
                  <img
                    src={OFFICIAL_MASCOT_ASSET}
                    alt={t('travelAssistant.mascotAlt')}
                    className="seza-header-avatar"
                    width={40}
                    height={40}
                  />
                  <div className="seza-header-titles">
                    <h2 className="seza-panel-title">{t('travelAssistant.panelTitle')}</h2>
                    <p className="seza-panel-subtitle">{t('travelAssistant.panelSubtitle')}</p>
                  </div>
                </div>

                <div className="seza-header-controls">
                  <button
                    type="button"
                    className="seza-icon-btn"
                    onClick={() => closePanel(true)}
                    aria-label={t('travelAssistant.minimizePanel')}
                    title={t('travelAssistant.minimizePanel')}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <button
                    ref={panelCloseBtnRef}
                    type="button"
                    className="seza-icon-btn"
                    onClick={() => closePanel(true)}
                    aria-label={t('travelAssistant.closePanel')}
                    title={t('travelAssistant.closePanel')}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </header>

              {/* Welcome Content */}
              <div className="seza-welcome-block">
                <h3 className="seza-welcome-title">{t('travelAssistant.welcomeTitle')}</h3>
                <p className="seza-welcome-desc">{t('travelAssistant.welcomeDesc')}</p>
              </div>

              {/* Support Menu (3 Core Actions) */}
              <nav className="seza-menu-list" aria-label={t('travelAssistant.panelTitle')}>
                {/* 01 — Trò chuyện cùng Super EZ AI */}
                <button
                  type="button"
                  className="seza-menu-item"
                  onClick={() => setActiveView('ai-chat')}
                >
                  <span className="seza-menu-icon">
                    <AiAssistantIcon size={28} />
                  </span>
                  <span className="seza-menu-copy">
                    <span className="seza-menu-title-row">
                      <span className="seza-menu-title">{t('travelAssistant.menu.ai.title')}</span>
                      {!adapter.isAvailable && (
                        <span className="seza-coming-soon-pill">
                          {t('travelAssistant.comingSoon')}
                        </span>
                      )}
                    </span>
                    <span className="seza-menu-desc">{t('travelAssistant.menu.ai.desc')}</span>
                  </span>
                  <ChevronRight size={16} className="seza-menu-chevron" aria-hidden="true" />
                </button>

                {/* 02 — Tư vấn hành trình */}
                <button
                  type="button"
                  className="seza-menu-item"
                  onClick={handleOpenConsultation}
                >
                  <span className="seza-menu-icon">
                    <ConsultantHeadsetIcon size={28} />
                  </span>
                  <span className="seza-menu-copy">
                    <span className="seza-menu-title-row">
                      <span className="seza-menu-title">{t('travelAssistant.menu.consult.title')}</span>
                    </span>
                    <span className="seza-menu-desc">{t('travelAssistant.menu.consult.desc')}</span>
                  </span>
                  <ChevronRight size={16} className="seza-menu-chevron" aria-hidden="true" />
                </button>

                {/* 03 — Chuyến đi của tôi */}
                <button
                  type="button"
                  className="seza-menu-item"
                  onClick={handleOpenMyTrip}
                >
                  <span className="seza-menu-icon">
                    <TravelLuggageIcon size={28} />
                  </span>
                  <span className="seza-menu-copy">
                    <span className="seza-menu-title-row">
                      <span className="seza-menu-title">{t('travelAssistant.menu.trip.title')}</span>
                      {tripCountBadge && (
                        <span className="seza-trip-count-pill">{tripCountBadge}</span>
                      )}
                    </span>
                    <span className="seza-menu-desc">{t('travelAssistant.menu.trip.desc')}</span>
                  </span>
                  <ChevronRight size={16} className="seza-menu-chevron" aria-hidden="true" />
                </button>
              </nav>

              {/* Panel Footer */}
              <footer className="seza-panel-footer">
                <span className="seza-footer-brand">{t('travelAssistant.footerBrand')}</span>
                <span className="seza-footer-slogan">{t('travelAssistant.footerSlogan')}</span>
              </footer>
            </div>
          )}
        </section>
      )}

      {/* Back to Top Button (Positioned cleanly above the Mascot) */}
      {showBackToTop && !panelOpen && (
        <button
          type="button"
          className="seza-back-to-top"
          onClick={scrollToTop}
          aria-label={t('travelAssistant.backToTop')}
          title={t('travelAssistant.backToTop')}
        >
          <ArrowUp size={17} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}

      {/* Floating Mascot + Speech Bubble Row */}
      <div className="seza-trigger-row">
        {showBubble && !panelOpen && (
          <div className="seza-speech-bubble" role="status">
            <button
              type="button"
              className="seza-speech-text-btn"
              onClick={handleTogglePanel}
            >
              {t('travelAssistant.speechBubble')}
            </button>
            <button
              type="button"
              className="seza-speech-dismiss"
              onClick={() => {
                setShowBubble(false);
                setBubbleDismissed(true);
              }}
              aria-label={t('travelAssistant.dismissBubble')}
              title={t('travelAssistant.dismissBubble')}
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          ref={mascotBtnRef}
          type="button"
          className={`seza-mascot-trigger ${panelOpen ? 'is-open' : ''}`}
          onClick={handleTogglePanel}
          aria-expanded={panelOpen}
          aria-haspopup="dialog"
          aria-label={t('travelAssistant.openAssistant')}
        >
          <img
            src={OFFICIAL_MASCOT_ASSET}
            alt={t('travelAssistant.mascotAlt')}
            className="seza-mascot-image"
            draggable="false"
          />
        </button>
      </div>
    </aside>
  );
};

export default FloatingActions;
