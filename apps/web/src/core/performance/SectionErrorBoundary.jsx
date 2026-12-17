import React from 'react';

function readLocale() {
  if (typeof document !== 'undefined' && document.documentElement?.lang === 'vi') {
    return 'vi';
  }
  try {
    return localStorage.getItem('superez_language') === 'vi' ? 'vi' : 'ko';
  } catch {
    return 'ko';
  }
}

/**
 * Customer-friendly isolated section error boundary with retry action.
 * Never exposes technical stack traces, chunk hashes, or internal errors.
 */
export default class SectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, retryKey: 0 };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env?.DEV) {
      console.warn('[SectionErrorBoundary]', error, info);
    }
    this.props.onError?.(error);
  }

  handleRetry = () => {
    this.setState((prev) => ({ hasError: false, retryKey: prev.retryKey + 1 }));
    this.props.onRetry?.();
  };

  render() {
    if (!this.state.hasError) {
      return <React.Fragment key={this.state.retryKey}>{this.props.children}</React.Fragment>;
    }

    if (typeof this.props.fallback === 'function') {
      return this.props.fallback({ onRetry: this.handleRetry });
    }
    if (this.props.fallback) {
      return this.props.fallback;
    }

    const locale = this.props.locale || readLocale();
    const isVi = locale === 'vi';
    const minHeight = this.props.minHeight || '240px';
    const tone = this.props.tone === 'dark' ? 'dark' : 'light';

    return (
      <section
        id={this.props.id}
        role="status"
        aria-live="polite"
        style={{
          minHeight,
          display: 'grid',
          placeItems: 'center',
          padding: '40px 24px',
          textAlign: 'center',
          background: tone === 'dark' ? '#061426' : '#FAF8F3',
          color: tone === 'dark' ? '#F7F5EF' : '#122D4C',
          fontFamily: 'var(--font-primary, "Times New Roman", "Noto Serif KR", serif)',
        }}
      >
        <div style={{ maxWidth: '460px', display: 'grid', gap: '14px', justifyItems: 'center' }}>
          <p style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.6 }}>
            {isVi
              ? 'Nội dung phần này đang gặp gián đoạn khi tải. Quý khách vui lòng thử tải lại.'
              : '이 섹션을 불러오는 중 일시적인 지연이 발생했습니다. 다시 시도해 주세요.'}
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              border: '1px solid #C8A86B',
              background: tone === 'dark' ? 'rgba(200, 168, 107, 0.14)' : '#122D4C',
              color: '#FFFDF9',
              font: 'inherit',
              fontSize: '0.92rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isVi ? 'Tải lại phần này' : '다시 불러오기'}
          </button>
        </div>
      </section>
    );
  }
}
