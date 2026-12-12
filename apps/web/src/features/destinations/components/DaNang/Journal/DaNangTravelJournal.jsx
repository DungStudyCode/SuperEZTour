import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Clock, Sparkles, X } from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { useConsultation } from '../../../../../context/ConsultationContext';
import { getLenis } from '../../../../../utils/lenisManager';
import { resolveVisibilityContext } from '../../../../commerce/catalog/publicationPolicy.js';
import { DA_NANG_JOURNAL_ARTICLES } from './daNangJournal.data';
import './DaNangTravelJournal.css';

function resolveJournalVisibilityContext(overrideContext) {
  return overrideContext !== undefined ? overrideContext : undefined;
}

const COPY = Object.freeze({
  ko: {
    eyebrow: 'DA NANG EDITORIAL · VOL. 01',
    previewBadge: '에디토리얼 프리뷰 · 예시 원고',
    title: '다낭 트래블 저널',
    subtitle:
      '계절의 빛, 3대 가족의 여유로운 보폭, 그리고 중부 해안의 미식까지 — 프라이빗 여정을 한층 깊이 있게 만드는 에디터 노트.',
    featureLabel: 'COVER ESSAY',
    indexHeading: 'CURATED DISPATCHES',
    readMinutesSuffix: '분 읽기',
    readStoryCta: '에디토리얼 전문 읽기',
    readDispatchLabel: '노트 읽기',
    curatorNotesHeading: '에디터 체크포인트',
    closeReaderAria: '에디토리얼 읽기 창 닫기',
    consultFromArticleCta: '이 테마로 다낭 일정 상담하기',
    editorialFootnote:
      '본 저널은 다낭 프라이빗 여정 설계를 돕기 위한 에디토리얼 프리뷰 원고이며, 검증되지 않은 후기나 과장된 평점을 포함하지 않습니다.',
  },
  vi: {
    eyebrow: 'DA NANG EDITORIAL · VOL. 01',
    previewBadge: 'Bản xem trước biên tập',
    title: 'Tạp Chí Hành Trình Đà Nẵng',
    subtitle:
      'Ánh sáng theo mùa, nhịp di chuyển êm ái cho gia đình nhiều thế hệ và chiều sâu ẩm thực miền Trung — những ghi chép biên tập dành cho chuyến đi riêng.',
    featureLabel: 'BÀI TIÊU ĐIỂM',
    indexHeading: 'GHI CHÉP CHỌN LỌC',
    readMinutesSuffix: 'phút đọc',
    readStoryCta: 'Đọc trọn bài biên tập',
    readDispatchLabel: 'Đọc bài',
    curatorNotesHeading: 'Gợi ý từ biên tập viên',
    closeReaderAria: 'Đóng cửa sổ đọc bài viết',
    consultFromArticleCta: 'Tư vấn lịch trình theo chủ đề này',
    editorialFootnote:
      'Chuyên mục tạp chí hiển thị ở chế độ xem trước biên tập nội bộ, không sử dụng đánh giá giả hoặc đường dẫn ảo.',
  },
});

function localize(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

function localizeList(field, lang) {
  if (!field || typeof field !== 'object') return [];
  const list = lang === 'vi' ? field.vi : field.ko;
  return Array.isArray(list) ? list : [];
}

/**
 * Filters Travel Journal dispatches using the same fail-closed publication policy:
 * - In unflagged `PUBLIC` production builds, sample/preview articles (`publicationStatus !== 'PUBLISHED'`
 *   or `isSampleEditorial === true`) are strictly excluded (`[]` -> section renders `null`).
 * - In `INTERNAL_PREVIEW` (`DEV` or `VITE_ENABLE_COMMERCE_PREVIEW === 'true'`), `PREVIEW` articles
 *   render with an unmistakable preview label.
 */
export function getVisibleJournalArticles(articles, visibilityContext) {
  if (!Array.isArray(articles) || articles.length === 0) return [];
  const resolved = resolveVisibilityContext(visibilityContext);
  const isPreviewAuthorized =
    resolved.isAuthorizedPreview === true && resolved.allowIllustrative === true;

  return articles.filter((article) => {
    if (!article || typeof article !== 'object') return false;
    if (article.publicationStatus === 'PUBLISHED' && !article.isSampleEditorial) {
      return true;
    }
    if (article.publicationStatus === 'PREVIEW' && isPreviewAuthorized) {
      return true;
    }
    return false;
  });
}

const DaNangTravelJournal = ({
  id = 'journal',
  articles = DA_NANG_JOURNAL_ARTICLES,
  visibilityContext: visibilityContextOverride,
  onOpenConsultModal,
}) => {
  const { language } = useLanguage();
  const { openNewConsultation } = useConsultation();
  const lang = language === 'vi' ? 'vi' : 'ko';
  const copy = COPY[lang];

  const [activeArticleId, setActiveArticleId] = useState(null);

  const sectionRef = useRef(null);
  const spreadContainerRef = useRef(null);
  const readerRef = useRef(null);
  const snapshotRef = useRef({ scrollY: 0, triggerElement: null });

  const effectiveVisibilityContext = useMemo(
    () => resolveJournalVisibilityContext(visibilityContextOverride),
    [visibilityContextOverride]
  );

  const visibleArticles = useMemo(
    () => getVisibleJournalArticles(articles, effectiveVisibilityContext),
    [articles, effectiveVisibilityContext]
  );

  const activeArticle = useMemo(
    () => visibleArticles.find((a) => a.id === activeArticleId) || null,
    [visibleArticles, activeArticleId]
  );

  // In-place Editorial Reader overlay lifecycle (Lenis pause/resume, sibling inert, ESC & focus trap)
  useEffect(() => {
    if (!activeArticle) return undefined;

    const readerNode = readerRef.current;
    const sectionNode = sectionRef.current;
    const spreadNode = spreadContainerRef.current;
    if (!readerNode || !sectionNode) return undefined;

    const savedScrollY = snapshotRef.current.scrollY;
    const savedTrigger = snapshotRef.current.triggerElement;

    const engineParent = sectionNode.parentElement;
    const pageSiblings = engineParent
      ? [...engineParent.children].filter((el) => el !== sectionNode && !el.inert)
      : [];

    pageSiblings.forEach((el) => {
      el.inert = true;
    });
    if (spreadNode) {
      spreadNode.inert = true;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const lenis = getLenis();
    const wasLenisRunning = Boolean(lenis && !lenis.isStopped);
    if (wasLenisRunning) {
      lenis.stop();
    }

    const closeBtn = readerNode.querySelector('[data-journal-initial-focus]');
    closeBtn?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActiveArticleId(null);
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = [
        ...readerNode.querySelectorAll(
          'button, a[href], input, select, textarea, [tabindex]'
        ),
      ].filter(
        (el) =>
          el.tabIndex >= 0 &&
          !el.disabled &&
          el.getClientRects().length > 0 &&
          getComputedStyle(el).visibility !== 'hidden'
      );

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const idx = focusable.indexOf(document.activeElement);
      if (
        idx === -1 ||
        (event.shiftKey ? idx === 0 : idx === focusable.length - 1)
      ) {
        event.preventDefault();
        const nextEl = event.shiftKey ? focusable[focusable.length - 1] : focusable[0];
        nextEl?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      pageSiblings.forEach((el) => {
        el.inert = false;
      });
      if (spreadNode) {
        spreadNode.inert = false;
      }
      document.body.style.overflow = previousOverflow;

      if (wasLenisRunning && getLenis() === lenis) {
        lenis.start();
      }

      if (Math.abs(window.scrollY - savedScrollY) > 2) {
        window.scrollTo(0, savedScrollY);
      }

      if (
        savedTrigger &&
        savedTrigger.isConnected &&
        typeof savedTrigger.focus === 'function' &&
        savedTrigger.getClientRects().length > 0
      ) {
        savedTrigger.focus({ preventScroll: true });
      }
    };
  }, [activeArticle]);

  if (visibleArticles.length === 0) {
    return null;
  }

  const featuredArticle =
    visibleArticles.find((a) => a.isFeatured) || visibleArticles[0];
  const secondaryArticles = visibleArticles.filter(
    (a) => a.id !== featuredArticle.id
  );
  const hasSampleEditorial = visibleArticles.some((a) => a.isSampleEditorial);

  const openArticleReader = (article, event) => {
    snapshotRef.current = {
      scrollY: typeof window !== 'undefined' ? window.scrollY : 0,
      triggerElement: event?.currentTarget || document.activeElement,
    };
    setActiveArticleId(article.id);
  };

  const closeArticleReader = () => {
    setActiveArticleId(null);
  };

  const handleConsultFromArticle = (article) => {
    const savedTrigger = snapshotRef.current.triggerElement;
    const topicNote = localize(article.consultationTopic, lang);
    setActiveArticleId(null);

    const consultFn =
      typeof onOpenConsultModal === 'function'
        ? onOpenConsultModal
        : openNewConsultation;

    window.setTimeout(() => {
      if (
        savedTrigger &&
        savedTrigger.isConnected &&
        typeof savedTrigger.focus === 'function'
      ) {
        savedTrigger.focus({ preventScroll: true });
      }
      consultFn?.({
        destinationId: 'da-nang',
        source: 'destination-page',
        specialRequests: topicNote,
      });
    }, 0);
  };

  return (
    <section
      id={id}
      ref={sectionRef}
      className="dn-journal"
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div ref={spreadContainerRef} className="dn-journal__container">
        {/* Magazine Masthead */}
        <header className="dn-journal__masthead">
          <div className="dn-journal__masthead-rule" aria-hidden="true" />
          <div className="dn-journal__masthead-meta">
            <span className="dn-journal__eyebrow">
              <BookOpen size={13} aria-hidden="true" />
              <span>{copy.eyebrow}</span>
            </span>
            {hasSampleEditorial && (
              <span className="dn-journal__preview-pill">
                <Sparkles size={12} aria-hidden="true" />
                <span>{copy.previewBadge}</span>
              </span>
            )}
          </div>

          <div className="dn-journal__masthead-titles">
            <h2 id={`${id}-heading`} className="dn-journal__title">
              {copy.title}
            </h2>
            <p className="dn-journal__subtitle">{copy.subtitle}</p>
          </div>
        </header>

        {/* Asymmetric Magazine Spread (Cover Feature + Editorial Dispatch Index) */}
        <div className="dn-journal__spread">
          {/* Left Column: Cover Essay */}
          <article className="dn-journal__feature">
            <figure className="dn-journal__feature-figure">
              <div className="dn-journal__feature-media">
                <img
                  src={featuredArticle.image.src}
                  alt={localize(featuredArticle.image.alt, lang)}
                  loading="lazy"
                  decoding="async"
                />
                <span className="dn-journal__feature-badge">
                  {copy.featureLabel} · {featuredArticle.issueNumber}
                </span>
              </div>
              <figcaption className="dn-journal__feature-caption">
                {localize(featuredArticle.image.caption, lang)}
              </figcaption>
            </figure>

            <div className="dn-journal__feature-body">
              <div className="dn-journal__meta-line">
                <span className="dn-journal__rubric">
                  {localize(featuredArticle.category, lang)}
                </span>
                <span className="dn-journal__dot" aria-hidden="true">
                  ·
                </span>
                <span className="dn-journal__readtime">
                  <Clock size={12} aria-hidden="true" />
                  <span>
                    {featuredArticle.readingMinutes}
                    {copy.readMinutesSuffix}
                  </span>
                </span>
              </div>

              <h3 className="dn-journal__feature-headline">
                {localize(featuredArticle.title, lang)}
              </h3>

              <p className="dn-journal__feature-deck">
                {localize(featuredArticle.deck, lang)}
              </p>

              <blockquote className="dn-journal__pullquote">
                “{localize(featuredArticle.pullQuote, lang)}”
              </blockquote>

              <button
                type="button"
                className="dn-journal__read-btn"
                onClick={(e) => openArticleReader(featuredArticle, e)}
              >
                <span>{copy.readStoryCta}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Right Column: Numbered Editorial Dispatches (Hairline-separated Magazine Index) */}
          {secondaryArticles.length > 0 && (
            <div className="dn-journal__index-col">
              <div className="dn-journal__index-header">
                <span>{copy.indexHeading}</span>
              </div>

              <div className="dn-journal__dispatch-list">
                {secondaryArticles.map((article) => (
                  <article key={article.id} className="dn-journal__dispatch">
                    <button
                      type="button"
                      className="dn-journal__dispatch-trigger"
                      onClick={(e) => openArticleReader(article, e)}
                    >
                      <div className="dn-journal__dispatch-top">
                        <span className="dn-journal__dispatch-num">
                          {article.issueNumber}
                        </span>
                        <span className="dn-journal__rubric">
                          {localize(article.category, lang)}
                        </span>
                        <span className="dn-journal__readtime">
                          {article.readingMinutes}
                          {copy.readMinutesSuffix}
                        </span>
                      </div>

                      <div className="dn-journal__dispatch-main">
                        <div className="dn-journal__dispatch-copy">
                          <h3 className="dn-journal__dispatch-title">
                            {localize(article.title, lang)}
                          </h3>
                          <p className="dn-journal__dispatch-deck">
                            {localize(article.deck, lang)}
                          </p>
                          <span className="dn-journal__dispatch-link">
                            <span>{copy.readDispatchLabel}</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </span>
                        </div>

                        <div className="dn-journal__dispatch-thumb">
                          <img
                            src={article.image.src}
                            alt={localize(article.image.alt, lang)}
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        {hasSampleEditorial && (
          <p className="dn-journal__colophon">{copy.editorialFootnote}</p>
        )}
      </div>

      {/* In-Place Editorial Article Reader Sheet (Zero Fake Routes) */}
      {activeArticle && (
        <div
          ref={readerRef}
          className="dn-journal-reader"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeArticleReader();
          }}
        >
          <div
            className="dn-journal-reader__sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dn-journal-reader-title"
          >
            <header className="dn-journal-reader__topbar">
              <div className="dn-journal-reader__topbar-meta">
                <span className="dn-journal-reader__issue">
                  DISPATCH {activeArticle.issueNumber}
                </span>
                {activeArticle.isSampleEditorial && (
                  <span className="dn-journal-reader__preview-tag">
                    {copy.previewBadge}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="dn-journal-reader__close"
                data-journal-initial-focus
                aria-label={copy.closeReaderAria}
                onClick={closeArticleReader}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </header>

            <div className="dn-journal-reader__body" data-lenis-prevent>
              <div className="dn-journal-reader__hero">
                <img
                  src={activeArticle.image.src}
                  alt={localize(activeArticle.image.alt, lang)}
                  decoding="async"
                />
              </div>

              <div className="dn-journal-reader__article">
                <div className="dn-journal__meta-line">
                  <span className="dn-journal__rubric">
                    {localize(activeArticle.category, lang)}
                  </span>
                  <span className="dn-journal__dot" aria-hidden="true">
                    ·
                  </span>
                  <span className="dn-journal__readtime">
                    <Clock size={12} aria-hidden="true" />
                    <span>
                      {activeArticle.readingMinutes}
                      {copy.readMinutesSuffix}
                    </span>
                  </span>
                </div>

                <h2
                  id="dn-journal-reader-title"
                  className="dn-journal-reader__headline"
                >
                  {localize(activeArticle.title, lang)}
                </h2>

                <blockquote className="dn-journal-reader__quote">
                  “{localize(activeArticle.pullQuote, lang)}”
                </blockquote>

                <div className="dn-journal-reader__paragraphs">
                  {localizeList(activeArticle.body, lang).map((para, idx) => (
                    <p key={`${activeArticle.id}-p-${idx}`}>{para}</p>
                  ))}
                </div>

                {localizeList(activeArticle.curatorNotes, lang).length > 0 && (
                  <aside className="dn-journal-reader__notes">
                    <h3>{copy.curatorNotesHeading}</h3>
                    <ul>
                      {localizeList(activeArticle.curatorNotes, lang).map(
                        (note, idx) => (
                          <li key={`${activeArticle.id}-n-${idx}`}>{note}</li>
                        )
                      )}
                    </ul>
                  </aside>
                )}
              </div>
            </div>

            <footer className="dn-journal-reader__footer">
              <button
                type="button"
                className="dn-journal-reader__consult-btn"
                onClick={() => handleConsultFromArticle(activeArticle)}
              >
                <span>{copy.consultFromArticleCta}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
};

export default DaNangTravelJournal;
