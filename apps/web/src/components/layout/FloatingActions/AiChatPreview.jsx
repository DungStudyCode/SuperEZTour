import React, { useEffect, useRef } from 'react';
import { ArrowLeft, Minus, X, Send, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import { OFFICIAL_MASCOT_ASSET, SUGGESTED_QUESTION_INDICES } from './travelAssistantContract';

/**
 * Super EZ AI Assistant — Chatbot-Ready UI View
 *
 * Prepared for future AI Backend drop-in:
 * - Header with official mascot + Super EZ AI Assistant title + Back to Support Menu
 * - Scrollable message history (customer + AI messages with mascot avatar)
 * - Typing indicator, Loading state, Empty state, Error + Retry state
 * - 6 localized Suggested Questions (KO/VI)
 * - Auto-scroll to latest message
 * - When AI Backend is unavailable: displays "Sắp ra mắt" / "출시 예정" & disables send
 */
const AiChatPreview = ({
  adapter,
  messages,
  chatStatus, // 'idle' | 'loading' | 'typing' | 'error'
  draftText,
  onDraftChange,
  onSendMessage,
  onRetry,
  onSelectSuggested,
  onBackToMenu,
  onMinimize,
  onClose,
  onConnectConsultant,
  backButtonRef,
}) => {
  const { t } = useLanguage();
  const messagesEndRef = useRef(null);
  const aiAvailable = Boolean(adapter && adapter.isAvailable);

  // Auto-scroll to latest message or typing/error state
  useEffect(() => {
    if (messagesEndRef.current && typeof messagesEndRef.current.scrollIntoView === 'function') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, chatStatus]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!aiAvailable) return;
    const trimmed = draftText.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
  };

  return (
    <div className="seza-chat-view" role="region" aria-label={t('travelAssistant.chat.title')}>
      {/* Chat Header */}
      <header className="seza-panel-header seza-chat-header">
        <div className="seza-header-left">
          <button
            ref={backButtonRef}
            type="button"
            className="seza-icon-btn"
            onClick={onBackToMenu}
            aria-label={t('travelAssistant.backToMenu')}
            title={t('travelAssistant.backToMenu')}
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </button>

          <img
            src={OFFICIAL_MASCOT_ASSET}
            alt={t('travelAssistant.mascotAlt')}
            className="seza-header-avatar"
            width={34}
            height={34}
          />

          <div className="seza-header-titles">
            <h2 className="seza-panel-title">{t('travelAssistant.chat.title')}</h2>
            <span className="seza-status-pill">
              <Sparkles size={11} aria-hidden="true" />
              <span>{t('travelAssistant.chat.statusComingSoon')}</span>
            </span>
          </div>
        </div>

        <div className="seza-header-controls">
          <button
            type="button"
            className="seza-icon-btn"
            onClick={onMinimize}
            aria-label={t('travelAssistant.minimizePanel')}
            title={t('travelAssistant.minimizePanel')}
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="seza-icon-btn"
            onClick={onClose}
            aria-label={t('travelAssistant.closePanel')}
            title={t('travelAssistant.closePanel')}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Scrollable Message History */}
      <div className="seza-chat-body" role="log" aria-live="polite">
        {/* Loading State */}
        {chatStatus === 'loading' && (
          <div className="seza-chat-state-box" role="status">
            <span className="seza-spinner" aria-hidden="true" />
            <p>{t('travelAssistant.chat.loadingLabel')}</p>
          </div>
        )}

        {/* Empty State + Suggested Questions */}
        {chatStatus !== 'loading' && messages.length === 0 && (
          <div className="seza-chat-empty">
            <img
              src={OFFICIAL_MASCOT_ASSET}
              alt={t('travelAssistant.mascotAlt')}
              className="seza-empty-mascot"
              width={64}
              height={64}
            />
            <span className="seza-coming-soon-badge">{t('travelAssistant.comingSoon')}</span>
            <h3 className="seza-empty-title">{t('travelAssistant.chat.emptyTitle')}</h3>
            <p className="seza-empty-desc">{t('travelAssistant.chat.emptyDesc')}</p>

            <div className="seza-suggested-wrap">
              <span className="seza-suggested-label">{t('travelAssistant.chat.suggestedLabel')}</span>
              <div className="seza-suggested-list">
                {SUGGESTED_QUESTION_INDICES.map((idx) => {
                  const question = t(`travelAssistant.chat.suggestedQuestions.${idx}`);
                  return (
                    <button
                      key={idx}
                      type="button"
                      className="seza-suggested-chip"
                      disabled={!aiAvailable}
                      onClick={() => aiAvailable && onSelectSuggested(question)}
                    >
                      {question}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Message List (Customer & AI Assistant Bubbles) */}
        {messages.length > 0 && (
          <div className="seza-message-list">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`seza-message-row ${isUser ? 'is-user' : 'is-assistant'}`}
                >
                  {!isUser && (
                    <img
                      src={OFFICIAL_MASCOT_ASSET}
                      alt={t('travelAssistant.mascotAlt')}
                      className="seza-msg-avatar"
                      width={28}
                      height={28}
                    />
                  )}
                  <div className={`seza-message-bubble ${isUser ? 'is-user' : 'is-assistant'}`}>
                    <p>{msg.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Typing Indicator */}
        {chatStatus === 'typing' && (
          <div className="seza-message-row is-assistant" role="status" aria-label={t('travelAssistant.chat.typingLabel')}>
            <img
              src={OFFICIAL_MASCOT_ASSET}
              alt={t('travelAssistant.mascotAlt')}
              className="seza-msg-avatar"
              width={28}
              height={28}
            />
            <div className="seza-message-bubble is-assistant seza-typing-bubble">
              <span className="seza-typing-dot" />
              <span className="seza-typing-dot" />
              <span className="seza-typing-dot" />
            </div>
          </div>
        )}

        {/* Error & Retry State */}
        {chatStatus === 'error' && (
          <div className="seza-chat-error-box" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{t('travelAssistant.chat.errorLabel')}</span>
            <button type="button" className="seza-retry-btn" onClick={onRetry}>
              <RotateCcw size={13} aria-hidden="true" />
              <span>{t('travelAssistant.chat.retryLabel')}</span>
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Coming-Soon Notice + Handoff to Consultation */}
      {!aiAvailable && (
        <div className="seza-chat-notice">
          <p>{t('travelAssistant.chat.comingSoonNotice')}</p>
          <button
            type="button"
            className="seza-handoff-btn"
            onClick={onConnectConsultant}
          >
            {t('travelAssistant.chat.consultFallbackCta')}
          </button>
        </div>
      )}

      {/* Input Bar */}
      <form className="seza-chat-input-bar" onSubmit={handleSubmit}>
        <input
          type="text"
          className="seza-chat-input"
          value={draftText}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder={t('travelAssistant.chat.inputPlaceholder')}
          disabled={!aiAvailable}
          aria-label={t('travelAssistant.chat.inputPlaceholder')}
        />
        <button
          type="submit"
          className="seza-chat-send-btn"
          disabled={!aiAvailable || !draftText.trim()}
          aria-label={t('travelAssistant.chat.sendLabel')}
          title={t('travelAssistant.chat.sendLabel')}
        >
          <Send size={15} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
};

export default AiChatPreview;
